"""
File Processor — extracts text/content from Word, Excel, PowerPoint, PDF,
text files, images, and now VIDEO / AUDIO files via OpenAI Whisper.

Install for transcription:
    pip install openai-whisper
    # Also requires ffmpeg on PATH:
    # Windows: winget install ffmpeg   OR  choco install ffmpeg
"""
import os
from pathlib import Path
from typing import Dict, Any

# ── Cached Whisper model (loaded once, reused) ────────────────────────────────
_whisper_model = None
_whisper_model_size = "base"   # tiny | base | small | medium | large


def _ensure_ffmpeg_on_path():
    """
    Whisper calls ffmpeg via subprocess. If it's not on PATH, try to use the
    bundled binary from imageio_ffmpeg (installed alongside moviepy).
    """
    import shutil, os
    if shutil.which("ffmpeg"):
        return  # already on PATH — nothing to do
    try:
        import imageio_ffmpeg
        ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
        ffmpeg_dir = os.path.dirname(ffmpeg_exe)
        os.environ["PATH"] = ffmpeg_dir + os.pathsep + os.environ.get("PATH", "")
        # Also tell whisper explicitly (it checks this env var)
        os.environ["FFMPEG_PATH"] = ffmpeg_exe
    except Exception:
        pass  # will surface as a readable error later


def _get_whisper():
    """Lazy-load and cache the Whisper model."""
    global _whisper_model
    _ensure_ffmpeg_on_path()
    if _whisper_model is None:
        try:
            import whisper
            _whisper_model = whisper.load_model(_whisper_model_size)
        except ImportError:
            raise RuntimeError(
                "openai-whisper not installed.\n"
                "Run:  pip install openai-whisper"
            )
    return _whisper_model


class FileProcessor:
    """Extract readable text from any supported file type."""

    # ── Document / text / image types ────────────────────────────────────────
    SUPPORTED = {
        ".docx": "word",
        ".doc":  "word",
        ".xlsx": "excel",
        ".xls":  "excel",
        ".xlsm": "excel",
        ".pptx": "powerpoint",
        ".ppt":  "powerpoint",
        ".pdf":  "pdf",
        ".txt":  "text",
        ".md":   "text",
        ".csv":  "text",
        ".json": "text",
        ".xml":  "text",
        ".html": "text",
        ".htm":  "text",
        ".py":   "text",
        ".js":   "text",
        ".ts":   "text",
        ".css":  "text",
        ".png":  "image",
        ".jpg":  "image",
        ".jpeg": "image",
        ".gif":  "image",
        ".bmp":  "image",
        ".webp": "image",
        # ── Video ──────────────────────────────────────────────────────────
        ".mp4":  "video",
        ".mkv":  "video",
        ".avi":  "video",
        ".mov":  "video",
        ".wmv":  "video",
        ".webm": "video",
        ".flv":  "video",
        ".m4v":  "video",
        # ── Audio ──────────────────────────────────────────────────────────
        ".mp3":  "audio",
        ".wav":  "audio",
        ".m4a":  "audio",
        ".ogg":  "audio",
        ".flac": "audio",
        ".aac":  "audio",
        ".wma":  "audio",
        ".opus": "audio",
    }

    def extract(self, file_path: str, filename: str) -> Dict[str, Any]:
        ext  = Path(filename).suffix.lower()
        kind = self.SUPPORTED.get(ext, "unknown")

        try:
            if kind == "word":
                return self._extract_docx(file_path)
            elif kind == "excel":
                return self._extract_xlsx(file_path)
            elif kind == "powerpoint":
                return self._extract_pptx(file_path)
            elif kind == "pdf":
                return self._extract_pdf(file_path)
            elif kind == "text":
                return self._extract_text(file_path)
            elif kind == "image":
                return {"text": f"[Image file — {filename}]",
                        "metadata": {"type": "image"}, "file_path": file_path}
            elif kind in ("video", "audio"):
                return self._extract_media(file_path, filename, kind)
            else:
                return {"text": f"[Unsupported file type: {ext}]", "metadata": {}}
        except Exception as e:
            return {"text": f"[Error extracting {filename}: {e}]", "metadata": {}}

    # ------------------------------------------------------------------ Word --
    def _extract_docx(self, file_path: str) -> Dict:
        from docx import Document
        doc = Document(file_path)
        parts = []

        for para in doc.paragraphs:
            if not para.text.strip():
                continue
            if "Heading" in para.style.name:
                parts.append(f"\n### {para.text}")
            else:
                parts.append(para.text)

        for i, table in enumerate(doc.tables):
            parts.append(f"\n[Table {i + 1}]")
            for row in table.rows:
                cells = [c.text.strip() for c in row.cells]
                parts.append(" | ".join(cells))

        text = "\n".join(parts)
        props = doc.core_properties
        metadata = {
            "author":     props.author or "",
            "title":      props.title  or "",
            "created":    str(props.created) if props.created else "",
            "word_count": len(text.split()),
            "paragraphs": len(doc.paragraphs),
            "tables":     len(doc.tables),
        }
        return {"text": text, "metadata": metadata}

    # ----------------------------------------------------------------- Excel --
    def _extract_xlsx(self, file_path: str) -> Dict:
        import openpyxl
        wb = openpyxl.load_workbook(file_path, data_only=True)
        all_parts = []
        sheets_info = []

        for sheet_name in wb.sheetnames:
            ws = wb[sheet_name]
            rows = []
            for row in ws.iter_rows(values_only=True):
                cells = [str(c) if c is not None else "" for c in row]
                if any(c.strip() for c in cells):
                    rows.append(" | ".join(cells))
            sheet_text = f"\n[Sheet: {sheet_name}]\n" + "\n".join(rows[:300])
            all_parts.append(sheet_text)
            sheets_info.append({"name": sheet_name, "rows": len(rows)})

        return {
            "text": "\n".join(all_parts),
            "metadata": {"sheets": len(wb.sheetnames)},
            "sheets": sheets_info,
        }

    # ------------------------------------------------------------ PowerPoint --
    def _extract_pptx(self, file_path: str) -> Dict:
        from pptx import Presentation
        prs = Presentation(file_path)
        slides_text = []

        for i, slide in enumerate(prs.slides):
            parts = [f"\n[Slide {i + 1}]"]
            for shape in slide.shapes:
                if hasattr(shape, "text") and shape.text.strip():
                    parts.append(shape.text)
                if shape.has_table:
                    for row in shape.table.rows:
                        cells = [c.text_frame.text.strip() for c in row.cells]
                        parts.append(" | ".join(cells))
            if slide.has_notes_slide:
                notes = slide.notes_slide.notes_text_frame.text.strip()
                if notes:
                    parts.append(f"[Speaker Notes: {notes}]")
            slides_text.append("\n".join(parts))

        return {
            "text": "\n".join(slides_text),
            "metadata": {"slides": len(prs.slides)},
        }

    # ------------------------------------------------------------------- PDF --
    def _extract_pdf(self, file_path: str) -> Dict:
        try:
            import fitz  # PyMuPDF
            doc = fitz.open(file_path)
            pages = []
            for i, page in enumerate(doc):
                text = page.get_text()
                if text.strip():
                    pages.append(f"\n[Page {i + 1}]\n{text}")
            return {"text": "\n".join(pages), "metadata": {"pages": len(doc)}}
        except Exception as e:
            return {"text": f"[PDF error: {e}]", "metadata": {}}

    # ------------------------------------------------------------------ Text --
    def _extract_text(self, file_path: str) -> Dict:
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                content = f.read()
            return {"text": content, "metadata": {"chars": len(content)}}
        except Exception as e:
            return {"text": f"[Read error: {e}]", "metadata": {}}

    # ─────────────────────────────────────── Video / Audio  (Whisper) ─────────
    def _extract_media(self, file_path: str, filename: str, kind: str) -> Dict:
        """
        Transcribe a video or audio file using OpenAI Whisper (runs locally, free).
        Returns the full transcript plus timestamped segments.
        """
        try:
            model = _get_whisper()
        except RuntimeError as e:
            return {
                "text": f"[Transcription unavailable: {e}]",
                "metadata": {"type": kind, "error": str(e)},
            }

        try:
            # Whisper accepts video files directly via ffmpeg
            result = model.transcribe(file_path, verbose=False)
        except Exception as e:
            err = str(e)
            # Friendly hint for missing ffmpeg
            if "ffmpeg" in err.lower() or "No such file" in err.lower():
                err = (
                    "ffmpeg not found. Install it:\n"
                    "  Windows: winget install ffmpeg\n"
                    "  Then restart the backend server."
                )
            return {
                "text": f"[Transcription failed: {err}]",
                "metadata": {"type": kind, "error": err},
            }

        plain_text = (result.get("text") or "").strip()
        language   = result.get("language", "unknown")
        segments   = result.get("segments", [])
        duration   = round(segments[-1]["end"], 1) if segments else 0

        # Build timestamped transcript
        timestamped_lines = []
        for seg in segments:
            start = int(seg["start"])
            m, s  = divmod(start, 60)
            h, m  = divmod(m, 60)
            ts    = f"{h:02d}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"
            timestamped_lines.append(f"[{ts}] {seg['text'].strip()}")

        # Format output for AI context
        full_text = (
            f"=== {kind.upper()} TRANSCRIPTION: {filename} ===\n"
            f"Language: {language}  |  Duration: {_fmt_duration(duration)}  "
            f"|  Segments: {len(segments)}\n\n"
            f"--- FULL TRANSCRIPT ---\n{plain_text}\n\n"
            f"--- WITH TIMESTAMPS ---\n" + "\n".join(timestamped_lines)
        )

        metadata = {
            "type":             kind,
            "language":         language,
            "duration_seconds": duration,
            "duration_fmt":     _fmt_duration(duration),
            "segments":         len(segments),
            "word_count":       len(plain_text.split()),
        }
        return {"text": full_text, "metadata": metadata}


# ── Helpers ───────────────────────────────────────────────────────────────────
def _fmt_duration(seconds: float) -> str:
    """Format seconds as HH:MM:SS or MM:SS."""
    s = int(seconds)
    m, s = divmod(s, 60)
    h, m = divmod(m, 60)
    return f"{h:02d}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"
