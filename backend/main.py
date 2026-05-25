"""
SmartDoc AI — FastAPI backend  v4
Run: uvicorn main:app --reload --port 8000
"""
import os
import re
import uuid
import json
from pathlib import Path
from typing import Optional, List, Dict

import aiofiles
from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, Response
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv

from file_processor import FileProcessor
from ai_handler import AIHandler, get_all_models, DEFAULT_MODEL, smart_select_model
import ai_handler as _ai_handler

load_dotenv()

# ─── App setup ────────────────────────────────────────────────────────────────
app = FastAPI(title="SmartDoc AI", version="4.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Allow large video/audio uploads — up to 500 MB
from starlette.middleware.base import BaseHTTPMiddleware
class LargeUploadMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        request.scope["max_body_size"] = 500 * 1024 * 1024  # 500 MB
        return await call_next(request)
app.add_middleware(LargeUploadMiddleware)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
ENV_FILE   = Path(__file__).parent.parent / ".env"

files_db:      dict = {}
chat_sessions: dict = {}

file_processor = FileProcessor()
ai_handler_obj = AIHandler()

MAX_FILE_CHARS = 12_000

# ─── Provider meta ────────────────────────────────────────────────────────────
PROVIDERS_META = [
    {
        "id": "anthropic", "label": "Anthropic Claude", "env_key": "ANTHROPIC_API_KEY",
        "color": "#c96442", "icon": "AI",
        "models": ["Claude Sonnet 4.5 ⭐", "Claude Haiku 4.5", "Claude 3.5 Sonnet", "Claude 3.5 Haiku", "Claude 3 Opus"],
        "limits": "Pay-per-use · $5 free trial credits on signup · No credit card needed initially",
        "get_key_url": "https://console.anthropic.com/keys",
        "description": "The most capable AI available. Claude excels at reasoning, writing, analysis & coding. Get $5 free credits at signup.",
        "recommended": True,
    },
    {
        "id": "gemini", "label": "Google Gemini", "env_key": "GEMINI_API_KEY",
        "color": "#4285f4", "icon": "G",
        "models": ["Gemini 2.0 Flash", "Gemini 1.5 Flash"],
        "limits": "15 req/min · 1,500 req/day · 1M tokens/day",
        "get_key_url": "https://aistudio.google.com/app/apikey",
        "description": "Google's fastest free model. If quota exceeded: create a new project for fresh limits.",
        "recommended": True,
    },
    {
        "id": "groq", "label": "Groq", "env_key": "GROQ_API_KEY",
        "color": "#f55036", "icon": "Q",
        "models": ["Llama 3.3 70B", "DeepSeek R1 Distill", "Compound Beta", "Mixtral 8x7B"],
        "limits": "14,400 req/day — ultra fast inference",
        "get_key_url": "https://console.groq.com/keys",
        "description": "Fastest AI inference. Unlocks 4 powerful models.",
        "recommended": False,
    },
    {
        "id": "openrouter", "label": "OpenRouter", "env_key": "OPENROUTER_API_KEY",
        "color": "#6c63ff", "icon": "OR",
        "models": ["Gemini 2.0 Flash", "DeepSeek R1/V3", "Kimi K2", "Qwen3 235B", "Llama 3.3 70B", "+ more"],
        "limits": "50+ free models — includes Gemini with higher quota!",
        "get_key_url": "https://openrouter.ai/keys",
        "description": "One key → 12+ free models. Includes Gemini 2.0 Flash with no daily quota issues!",
        "recommended": True,
    },
    {
        "id": "zhipu", "label": "Zhipu AI  (GLM / Z.ai)", "env_key": "ZHIPU_API_KEY",
        "color": "#00b4d8", "icon": "ZH",
        "models": ["GLM-4 Flash", "GLM-4 Flash X", "GLM-Z1 Flash (Reasoning)"],
        "limits": "UNLIMITED free — no rate limits on Flash models",
        "get_key_url": "https://open.bigmodel.cn/",
        "description": "Truly unlimited free tier. GLM reasoning model included.",
        "recommended": False,
    },
    {
        "id": "minimax", "label": "Minimax", "env_key": "MINIMAX_API_KEY",
        "color": "#e91e8c", "icon": "MM",
        "models": ["MiniMax Text-01 (4M ctx)", "abab6.5s-chat"],
        "limits": "Free tier — 4 million token context window",
        "get_key_url": "https://platform.minimaxi.com/",
        "description": "Massive 4M context window — perfect for huge documents.",
        "recommended": False,
    },
]


# ─── Schemas ──────────────────────────────────────────────────────────────────
class ChatMessage(BaseModel):
    session_id: str
    message:    str
    file_ids:   Optional[List[str]] = []
    model_id:   Optional[str]       = DEFAULT_MODEL

class SaveKeysPayload(BaseModel):
    keys: Dict[str, str]

class GenerateFileRequest(BaseModel):
    content:  str
    title:    Optional[str] = "SmartDoc AI Document"
    file_ids: Optional[List[str]] = []

class GenerateVideoRequest(BaseModel):
    content:  str
    title:    Optional[str] = "SmartDoc AI Video"
    voice:    Optional[str] = "en-US-AriaNeural"
    file_ids: Optional[List[str]] = []

class SmartModelRequest(BaseModel):
    message:  str
    file_ids: Optional[List[str]] = []


# ─── Helpers ──────────────────────────────────────────────────────────────────
def _mask(val: str) -> str:
    if not val or len(val) < 8:
        return ""
    return val[:6] + "•" * min(len(val) - 10, 20) + val[-4:]

def _reload_ai_keys():
    _ai_handler.GEMINI_API_KEY     = os.environ.get("GEMINI_API_KEY",     "")
    _ai_handler.GROQ_API_KEY       = os.environ.get("GROQ_API_KEY",       "")
    _ai_handler.OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
    _ai_handler.ZHIPU_API_KEY      = os.environ.get("ZHIPU_API_KEY",      "")
    _ai_handler.MINIMAX_API_KEY    = os.environ.get("MINIMAX_API_KEY",    "")
    _ai_handler.ANTHROPIC_API_KEY  = os.environ.get("ANTHROPIC_API_KEY",  "")
    _ai_handler.ENV_KEYS["gemini"]     = _ai_handler.GEMINI_API_KEY
    _ai_handler.ENV_KEYS["groq"]       = _ai_handler.GROQ_API_KEY
    _ai_handler.ENV_KEYS["openrouter"] = _ai_handler.OPENROUTER_API_KEY
    _ai_handler.ENV_KEYS["zhipu"]      = _ai_handler.ZHIPU_API_KEY
    _ai_handler.ENV_KEYS["minimax"]    = _ai_handler.MINIMAX_API_KEY
    _ai_handler.ENV_KEYS["anthropic"]  = _ai_handler.ANTHROPIC_API_KEY


# ─── Settings endpoints ───────────────────────────────────────────────────────
@app.get("/api/settings")
async def get_settings():
    result = []
    for p in PROVIDERS_META:
        raw = os.environ.get(p["env_key"], "")
        configured = bool(raw and "your_" not in raw)
        result.append({**p, "configured": configured, "masked": _mask(raw) if configured else ""})
    return result

@app.post("/api/settings")
async def save_settings(payload: SaveKeysPayload):
    if ENV_FILE.exists():
        content = ENV_FILE.read_text(encoding="utf-8")
    else:
        content = "# SmartDoc AI — API Keys\n"

    allowed = {"GEMINI_API_KEY","GROQ_API_KEY","OPENROUTER_API_KEY","ZHIPU_API_KEY","MINIMAX_API_KEY","ANTHROPIC_API_KEY"}
    saved = []
    for env_key, value in payload.keys.items():
        value = value.strip()
        if not value or env_key not in allowed:
            continue
        os.environ[env_key] = value
        pattern  = rf"^{re.escape(env_key)}\s*=.*$"
        new_line = f"{env_key}={value}"
        if re.search(pattern, content, re.MULTILINE):
            content = re.sub(pattern, new_line, content, flags=re.MULTILINE)
        else:
            content = content.rstrip("\n") + f"\n{new_line}\n"
        saved.append(env_key)

    ENV_FILE.write_text(content, encoding="utf-8")
    _reload_ai_keys()
    return {"success": True, "saved": saved,
            "message": f"Saved {len(saved)} key(s). Models are now active!"}

@app.delete("/api/settings/{env_key}")
async def delete_key(env_key: str):
    allowed = {"GEMINI_API_KEY","GROQ_API_KEY","OPENROUTER_API_KEY","ZHIPU_API_KEY","MINIMAX_API_KEY","ANTHROPIC_API_KEY"}
    if env_key not in allowed:
        raise HTTPException(400, "Unknown key")
    os.environ.pop(env_key, None)
    if ENV_FILE.exists():
        content = ENV_FILE.read_text(encoding="utf-8")
        content = re.sub(rf"^{re.escape(env_key)}\s*=.*\n?", "", content, flags=re.MULTILINE)
        ENV_FILE.write_text(content, encoding="utf-8")
    _reload_ai_keys()
    return {"success": True}


# ─── Health & Models ─────────────────────────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok", "files": len(files_db), "sessions": len(chat_sessions)}

@app.get("/api/models")
async def list_models():
    return get_all_models()

@app.post("/api/smart-model")
async def get_smart_model(req: SmartModelRequest):
    sizes = [files_db[fid]["size"] for fid in (req.file_ids or []) if fid in files_db]
    chosen = smart_select_model(req.message, "", sizes)
    model_info = next((m for m in get_all_models() if m["id"] == chosen), {})
    return {"model_id": chosen, "model_name": model_info.get("name", chosen)}


# ─── File upload/manage ────────────────────────────────────────────────────────
@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    file_id   = str(uuid.uuid4())
    ext       = Path(file.filename).suffix.lower()
    save_path = UPLOAD_DIR / f"{file_id}{ext}"
    content   = await file.read()
    async with aiofiles.open(save_path, "wb") as f:
        await f.write(content)
    try:
        extracted    = file_processor.extract(str(save_path), file.filename)
        text_content = extracted.get("text", "")
        files_db[file_id] = {
            "id": file_id, "name": file.filename, "path": str(save_path),
            "ext": ext, "size": len(content), "content": text_content,
            "metadata": extracted.get("metadata", {}),
        }
        return {"success": True, "file_id": file_id, "name": file.filename,
                "size": len(content), "type": ext,
                "preview": text_content[:300] or "(binary/image)",
                "metadata": extracted.get("metadata", {})}
    except Exception as exc:
        save_path.unlink(missing_ok=True)
        return {"success": False, "error": str(exc), "name": file.filename}

@app.get("/api/files")
async def list_files():
    return [{"id": v["id"], "name": v["name"], "ext": v["ext"],
             "size": v["size"], "metadata": v["metadata"]} for v in files_db.values()]

@app.delete("/api/files/{file_id}")
async def delete_file(file_id: str):
    if file_id not in files_db:
        raise HTTPException(404, "Not found")
    info = files_db.pop(file_id)
    Path(info["path"]).unlink(missing_ok=True)
    return {"success": True}


# ─── Chat ──────────────────────────────────────────────────────────────────────
@app.post("/api/chat")
async def chat(msg: ChatMessage):
    if msg.session_id not in chat_sessions:
        chat_sessions[msg.session_id] = []
    history = chat_sessions[msg.session_id]

    file_context = ""
    file_sizes   = []
    for fid in (msg.file_ids or list(files_db.keys()))[:8]:
        if fid not in files_db:
            continue
        fi      = files_db[fid]
        excerpt = fi["content"][:MAX_FILE_CHARS]
        file_context += f"\n\n--- FILE: {fi['name']} ---\n{excerpt}"
        if len(fi["content"]) > MAX_FILE_CHARS:
            file_context += f"\n[truncated — {len(fi['content'])} chars total]"
        file_sizes.append(fi["size"])

    model_id = msg.model_id or DEFAULT_MODEL

    async def generate():
        full = ""
        try:
            async for chunk in ai_handler_obj.stream_chat(
                message=msg.message, history=history,
                file_context=file_context, model_id=model_id,
                file_sizes=file_sizes,
            ):
                full += chunk
                yield f"data: {json.dumps({'chunk': chunk})}\n\n"
        except Exception as exc:
            err = f"\n\n⚠️ Error: {exc}"
            full += err
            yield f"data: {json.dumps({'chunk': err})}\n\n"

        history.append({"role": "user",      "content": msg.message})
        history.append({"role": "assistant", "content": full})
        if len(history) > 40:
            chat_sessions[msg.session_id] = history[-40:]
        yield f"data: {json.dumps({'done': True})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


# ─── Session management ────────────────────────────────────────────────────────
@app.post("/api/sessions")
async def new_session():
    sid = str(uuid.uuid4())
    chat_sessions[sid] = []
    return {"session_id": sid}

@app.delete("/api/sessions/{session_id}")
async def clear_session(session_id: str):
    chat_sessions[session_id] = []
    return {"success": True}


# ─── File Generation ──────────────────────────────────────────────────────────
FILE_MIME = {
    "docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
}

@app.post("/api/generate/video")
async def generate_video_endpoint_early(req: GenerateVideoRequest):
    """Alias — ensures /api/generate/video is never swallowed by the {file_type} route."""
    return await _do_generate_video(req)

@app.post("/api/generate/{file_type}")
async def generate_file(file_type: str, req: GenerateFileRequest):
    if file_type == "video":
        raise HTTPException(400, "Use POST /api/generate/video for video generation.")
    if file_type not in FILE_MIME:
        raise HTTPException(400, f"Unsupported: {file_type}. Use docx, xlsx, pptx.")

    try:
        from file_generator import generate_docx, generate_xlsx, generate_pptx
    except ImportError as e:
        raise HTTPException(500, f"Dependencies missing: {e}")

    title   = (req.title or "SmartDoc AI Document")[:80]
    content = req.content

    for fid in (req.file_ids or [])[:3]:
        if fid in files_db:
            fi = files_db[fid]
            content = f"Source: {fi['name']}\n\n{fi['content'][:4000]}\n\n---\n\n" + content

    try:
        if file_type == "docx":
            data = generate_docx(content, title)
        elif file_type == "xlsx":
            data = generate_xlsx(content, title)
        else:
            data = generate_pptx(content, title)
    except Exception as e:
        raise HTTPException(500, f"Generation failed: {e}")

    safe = re.sub(r"[^\w\s-]", "", title).strip().replace(" ", "_") or "SmartDoc_AI"
    return Response(
        content=data,
        media_type=FILE_MIME[file_type],
        headers={"Content-Disposition": f'attachment; filename="{safe}.{file_type}"'},
    )


# ─── Video Generation ─────────────────────────────────────────────────────────
@app.get("/api/video/voices")
async def list_voices():
    try:
        from video_generator import AVAILABLE_VOICES
        return AVAILABLE_VOICES
    except Exception:
        return [{"id": "en-US-AriaNeural", "label": "Aria (US Female)"}]

async def _do_generate_video(req: GenerateVideoRequest):
    try:
        from video_generator import generate_video
    except ImportError as e:
        raise HTTPException(503,
            "Video generation needs extra packages.\n"
            "Run: pip install edge-tts moviepy imageio[ffmpeg]\n"
            f"Error: {e}"
        )

    title   = (req.title or "SmartDoc AI Video")[:80]
    content = req.content
    for fid in (req.file_ids or [])[:3]:
        if fid in files_db:
            fi = files_db[fid]
            content = f"Source: {fi['name']}\n\n{fi['content'][:3000]}\n\n---\n\n" + content

    try:
        video_bytes = await generate_video(content, title, req.voice or "en-US-AriaNeural")
    except Exception as e:
        raise HTTPException(500, f"Video generation failed: {e}")

    safe = re.sub(r"[^\w\s-]", "", title).strip().replace(" ", "_") or "SmartDoc_AI"
    return Response(
        content=video_bytes,
        media_type="video/mp4",
        headers={"Content-Disposition": f'attachment; filename="{safe}.mp4"'},
    )


# ─── Frontend static files ─────────────────────────────────────────────────────
FRONTEND_DIR = Path(__file__).parent.parent / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
