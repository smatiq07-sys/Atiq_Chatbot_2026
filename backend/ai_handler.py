"""
AI Handler — 15+ FREE AI models across 5 providers.
v5 — Smart auto-selection · Auto-fallback · Updated model IDs
"""
import os
import asyncio
import threading
from typing import List, Dict, AsyncGenerator, Optional
from dotenv import load_dotenv

load_dotenv()

# ── API Keys ────────────────────────────────────────────────────────────────
GEMINI_API_KEY     = os.getenv("GEMINI_API_KEY",     "")
GROQ_API_KEY       = os.getenv("GROQ_API_KEY",       "")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
ZHIPU_API_KEY      = os.getenv("ZHIPU_API_KEY",      "")
MINIMAX_API_KEY    = os.getenv("MINIMAX_API_KEY",     "")
ANTHROPIC_API_KEY  = os.getenv("ANTHROPIC_API_KEY",  "")

SYSTEM_PROMPT = """You are SmartDoc AI — a powerful assistant specialising in Microsoft Office files and documents.

📄 **Word (.docx)** — summarise, edit, improve writing, extract key points, rewrite sections
📊 **Excel (.xlsx)** — analyse data, explain formulas, spot trends, suggest charts, create summaries
📑 **PowerPoint (.pptx)** — summarise slides, critique structure, extract content, suggest improvements
📋 **PDF** — extract information, answer questions, compare documents
🖼️ **Images** — describe and analyse visual content
💻 **Code** — explain, debug, refactor, improve
📝 **File Generation** — when asked to create a Word/Excel/PPT file, produce well-structured content with clear Markdown headers (##), bullet points (-), and tables

Rules:
- Reference file content directly and specifically
- Format all responses with Markdown — headers, bullets, bold, tables, code blocks
- For file generation requests: structure output as clean Markdown so it can be exported
- Always try to exceed the user's expectations"""

# ══════════════════════════════ Model Registry ═══════════════════════════════
ALL_MODELS = [
    # ── Auto SmartPick ─────────────────────────────────────────────────────
    {
        "id": "auto",
        "name": "🤖 SmartPick (Auto)",
        "provider": "auto",
        "provider_label": "SmartDoc AI",
        "env_key": None,
        "description": "Automatically selects the best model for your task",
        "color": "#a855f7",
        "always_available": True,
    },
    # ── Anthropic Claude ───────────────────────────────────────────────────
    {
        "id": "claude-sonnet-4-5",
        "name": "Claude Sonnet 4.5",
        "provider": "anthropic",
        "provider_label": "Anthropic",
        "env_key": "ANTHROPIC_API_KEY",
        "description": "Best Claude — smartest & most capable ⭐",
        "color": "#c96442",
    },
    {
        "id": "claude-haiku-4-5",
        "name": "Claude Haiku 4.5",
        "provider": "anthropic",
        "provider_label": "Anthropic",
        "env_key": "ANTHROPIC_API_KEY",
        "description": "Fastest Claude — great speed & quality",
        "color": "#c96442",
    },
    {
        "id": "claude-3-5-sonnet-20241022",
        "name": "Claude 3.5 Sonnet",
        "provider": "anthropic",
        "provider_label": "Anthropic",
        "env_key": "ANTHROPIC_API_KEY",
        "description": "Previous Claude flagship — very capable",
        "color": "#c96442",
    },
    {
        "id": "claude-3-5-haiku-20241022",
        "name": "Claude 3.5 Haiku",
        "provider": "anthropic",
        "provider_label": "Anthropic",
        "env_key": "ANTHROPIC_API_KEY",
        "description": "Fast & affordable Claude 3.5",
        "color": "#c96442",
    },
    {
        "id": "claude-3-opus-20240229",
        "name": "Claude 3 Opus",
        "provider": "anthropic",
        "provider_label": "Anthropic",
        "env_key": "ANTHROPIC_API_KEY",
        "description": "Most powerful legacy Claude — deep reasoning",
        "color": "#c96442",
    },
    # ── Google Gemini ──────────────────────────────────────────────────────
    {
        "id": "gemini-2.5-flash",
        "name": "Gemini 2.5 Flash",
        "provider": "gemini",
        "provider_label": "Google",
        "env_key": "GEMINI_API_KEY",
        "description": "Latest Gemini — smartest free model ✨",
        "color": "#4285f4",
    },
    {
        "id": "gemini-2.5-flash-lite",
        "name": "Gemini 2.5 Flash Lite",
        "provider": "gemini",
        "provider_label": "Google",
        "env_key": "GEMINI_API_KEY",
        "description": "Gemini 2.5 Lite — fast & very capable",
        "color": "#4285f4",
    },
    # ── Groq ──────────────────────────────────────────────────────────────
    {
        "id": "llama-3.3-70b-versatile",
        "name": "Llama 3.3 70B",
        "provider": "groq",
        "provider_label": "Groq",
        "env_key": "GROQ_API_KEY",
        "description": "Ultra-fast, very capable",
        "color": "#f55036",
    },
    {
        "id": "deepseek-r1-distill-llama-70b",
        "name": "DeepSeek R1 Distill",
        "provider": "groq",
        "provider_label": "Groq",
        "env_key": "GROQ_API_KEY",
        "description": "Reasoning model on Groq",
        "color": "#f55036",
    },
    {
        "id": "compound-beta",
        "name": "Compound Beta (Search)",
        "provider": "groq",
        "provider_label": "Groq",
        "env_key": "GROQ_API_KEY",
        "description": "Groq model with web search",
        "color": "#f55036",
    },
    {
        "id": "mixtral-8x7b-32768",
        "name": "Mixtral 8x7B",
        "provider": "groq",
        "provider_label": "Groq",
        "env_key": "GROQ_API_KEY",
        "description": "32K context MoE model",
        "color": "#f55036",
    },
    # ── OpenRouter free models (updated IDs May 2025) ─────────────────────
    {
        "id": "deepseek/deepseek-r1:free",
        "name": "DeepSeek R1",
        "provider": "openrouter",
        "provider_label": "DeepSeek",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Top open-source reasoning model",
        "color": "#1a8cff",
    },
    {
        "id": "deepseek/deepseek-chat:free",
        "name": "DeepSeek V3 Chat",
        "provider": "openrouter",
        "provider_label": "DeepSeek",
        "env_key": "OPENROUTER_API_KEY",
        "description": "DeepSeek V3 fast chat model",
        "color": "#1a8cff",
    },
    {
        "id": "deepseek/deepseek-prover-v2:free",
        "name": "DeepSeek Prover V2",
        "provider": "openrouter",
        "provider_label": "DeepSeek",
        "env_key": "OPENROUTER_API_KEY",
        "description": "DeepSeek math & reasoning prover",
        "color": "#1a8cff",
    },
    {
        "id": "google/gemini-2.0-flash-001:free",
        "name": "Gemini 2.0 Flash (OR)",
        "provider": "openrouter",
        "provider_label": "Google",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Gemini via OpenRouter — no quota issues",
        "color": "#4285f4",
    },
    {
        "id": "google/gemini-2.5-flash:free",
        "name": "Gemini 2.5 Flash (OR)",
        "provider": "openrouter",
        "provider_label": "Google",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Gemini 2.5 Flash via OpenRouter",
        "color": "#4285f4",
    },
    {
        "id": "google/gemini-flash-1.5:free",
        "name": "Gemini 1.5 Flash (OR)",
        "provider": "openrouter",
        "provider_label": "Google",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Gemini 1.5 via OpenRouter",
        "color": "#4285f4",
    },
    {
        "id": "meta-llama/llama-3.3-70b-instruct:free",
        "name": "Llama 3.3 70B (OR)",
        "provider": "openrouter",
        "provider_label": "Meta",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Meta Llama via OpenRouter",
        "color": "#0866ff",
    },
    {
        "id": "nvidia/llama-3.1-nemotron-nano-8b-v1:free",
        "name": "NVIDIA Nemotron Nano",
        "provider": "openrouter",
        "provider_label": "NVIDIA",
        "env_key": "OPENROUTER_API_KEY",
        "description": "NVIDIA optimised Llama 8B",
        "color": "#76b900",
    },
    {
        "id": "qwen/qwen3-235b-a22b:free",
        "name": "Qwen3 235B",
        "provider": "openrouter",
        "provider_label": "Alibaba",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Qwen3 massive MoE model",
        "color": "#ff6a00",
    },
    {
        "id": "microsoft/phi-4-reasoning:free",
        "name": "Microsoft Phi-4 Reasoning",
        "provider": "openrouter",
        "provider_label": "Microsoft",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Phi-4 with chain-of-thought",
        "color": "#00a4ef",
    },
    {
        "id": "x-ai/grok-3-mini-beta:free",
        "name": "xAI Grok 3 Mini",
        "provider": "openrouter",
        "provider_label": "xAI",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Grok mini — fast & free",
        "color": "#1da1f2",
    },
    {
        "id": "moonshotai/kimi-k2:free",
        "name": "Kimi K2",
        "provider": "openrouter",
        "provider_label": "Moonshot AI",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Kimi K2 — strong reasoning model",
        "color": "#6c63ff",
    },
    {
        "id": "openrouter/auto",
        "name": "Free Router (OR)",
        "provider": "openrouter",
        "provider_label": "OpenRouter",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Auto-picks best free OR model",
        "color": "#6c63ff",
    },
    {
        "id": "mistralai/mistral-7b-instruct:free",
        "name": "Mistral 7B (OR)",
        "provider": "openrouter",
        "provider_label": "Mistral",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Reliable free Mistral via OpenRouter",
        "color": "#ff7000",
    },
    {
        "id": "qwen/qwen-2.5-72b-instruct:free",
        "name": "Qwen 2.5 72B (OR)",
        "provider": "openrouter",
        "provider_label": "Alibaba",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Qwen 2.5 72B — very capable free model",
        "color": "#ff6a00",
    },
    {
        "id": "google/gemma-3-12b-it:free",
        "name": "Gemma 3 12B (OR)",
        "provider": "openrouter",
        "provider_label": "Google",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Google Gemma 3 12B via OpenRouter",
        "color": "#4285f4",
    },
    {
        "id": "meta-llama/llama-3.2-3b-instruct:free",
        "name": "Llama 3.2 3B (OR)",
        "provider": "openrouter",
        "provider_label": "Meta",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Fast lightweight Llama — most reliable free fallback",
        "color": "#0866ff",
    },
    # ── NEW free models from OpenRouter (live as of May 2026) ─────────────
    {
        "id": "deepseek/deepseek-v4-flash:free",
        "name": "DeepSeek V4 Flash",
        "provider": "openrouter",
        "provider_label": "DeepSeek",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Newest DeepSeek — 1M context, very fast",
        "color": "#1a8cff",
    },
    {
        "id": "qwen/qwen3-coder:free",
        "name": "Qwen3 Coder 480B",
        "provider": "openrouter",
        "provider_label": "Alibaba",
        "env_key": "OPENROUTER_API_KEY",
        "description": "480B coding model — 1M context, free ✨",
        "color": "#ff6a00",
    },
    {
        "id": "qwen/qwen3-next-80b-a3b-instruct:free",
        "name": "Qwen3 Next 80B",
        "provider": "openrouter",
        "provider_label": "Alibaba",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Qwen3 Next 80B — 262K context",
        "color": "#ff6a00",
    },
    {
        "id": "openai/gpt-oss-120b:free",
        "name": "OpenAI OSS 120B",
        "provider": "openrouter",
        "provider_label": "OpenAI",
        "env_key": "OPENROUTER_API_KEY",
        "description": "OpenAI open-source 120B — free via OpenRouter",
        "color": "#10a37f",
    },
    {
        "id": "openai/gpt-oss-20b:free",
        "name": "OpenAI OSS 20B",
        "provider": "openrouter",
        "provider_label": "OpenAI",
        "env_key": "OPENROUTER_API_KEY",
        "description": "OpenAI open-source 20B — fast & free",
        "color": "#10a37f",
    },
    {
        "id": "nvidia/nemotron-3-super-120b-a12b:free",
        "name": "NVIDIA Nemotron 3 Super",
        "provider": "openrouter",
        "provider_label": "NVIDIA",
        "env_key": "OPENROUTER_API_KEY",
        "description": "NVIDIA 120B — 1M context, free",
        "color": "#76b900",
    },
    {
        "id": "nvidia/nemotron-3-nano-30b-a3b:free",
        "name": "NVIDIA Nemotron 3 Nano 30B",
        "provider": "openrouter",
        "provider_label": "NVIDIA",
        "env_key": "OPENROUTER_API_KEY",
        "description": "NVIDIA 30B — 256K context, free",
        "color": "#76b900",
    },
    {
        "id": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
        "name": "NVIDIA Nemotron Omni (Reasoning)",
        "provider": "openrouter",
        "provider_label": "NVIDIA",
        "env_key": "OPENROUTER_API_KEY",
        "description": "NVIDIA reasoning model — 256K context",
        "color": "#76b900",
    },
    {
        "id": "nvidia/nemotron-nano-9b-v2:free",
        "name": "NVIDIA Nemotron Nano 9B",
        "provider": "openrouter",
        "provider_label": "NVIDIA",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Fast NVIDIA 9B model — free",
        "color": "#76b900",
    },
    {
        "id": "nvidia/nemotron-nano-12b-v2-vl:free",
        "name": "NVIDIA Nemotron Nano 12B VL",
        "provider": "openrouter",
        "provider_label": "NVIDIA",
        "env_key": "OPENROUTER_API_KEY",
        "description": "NVIDIA vision+language 12B — free",
        "color": "#76b900",
    },
    {
        "id": "google/gemma-4-31b-it:free",
        "name": "Gemma 4 31B",
        "provider": "openrouter",
        "provider_label": "Google",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Google Gemma 4 31B — 262K context, free",
        "color": "#4285f4",
    },
    {
        "id": "google/gemma-4-26b-a4b-it:free",
        "name": "Gemma 4 26B A4B",
        "provider": "openrouter",
        "provider_label": "Google",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Google Gemma 4 MoE — 262K context, free",
        "color": "#4285f4",
    },
    {
        "id": "nousresearch/hermes-3-llama-3.1-405b:free",
        "name": "Nous Hermes 3 405B",
        "provider": "openrouter",
        "provider_label": "Nous Research",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Massive 405B instruction model — free",
        "color": "#9333ea",
    },
    {
        "id": "minimax/minimax-m2.5:free",
        "name": "MiniMax M2.5",
        "provider": "openrouter",
        "provider_label": "MiniMax",
        "env_key": "OPENROUTER_API_KEY",
        "description": "MiniMax M2.5 — 204K context, free via OR",
        "color": "#e91e8c",
    },
    {
        "id": "arcee-ai/trinity-large-thinking:free",
        "name": "Arcee Trinity Thinking",
        "provider": "openrouter",
        "provider_label": "Arcee AI",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Large thinking model — 262K context, free",
        "color": "#7c3aed",
    },
    {
        "id": "z-ai/glm-4.5-air:free",
        "name": "GLM-4.5 Air",
        "provider": "openrouter",
        "provider_label": "Z.ai",
        "env_key": "OPENROUTER_API_KEY",
        "description": "GLM 4.5 Air — 131K context, free via OR",
        "color": "#0077b6",
    },
    {
        "id": "poolside/laguna-m.1:free",
        "name": "Poolside Laguna M.1",
        "provider": "openrouter",
        "provider_label": "Poolside",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Poolside code model — 131K context, free",
        "color": "#0ea5e9",
    },
    {
        "id": "poolside/laguna-xs.2:free",
        "name": "Poolside Laguna XS.2",
        "provider": "openrouter",
        "provider_label": "Poolside",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Poolside XS fast model — 131K context, free",
        "color": "#0ea5e9",
    },
    {
        "id": "baidu/cobuddy:free",
        "name": "Baidu CoBuddy",
        "provider": "openrouter",
        "provider_label": "Baidu",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Baidu coding assistant — 131K context, free",
        "color": "#2563eb",
    },
    {
        "id": "openrouter/free",
        "name": "Auto Free Router (OR)",
        "provider": "openrouter",
        "provider_label": "OpenRouter",
        "env_key": "OPENROUTER_API_KEY",
        "description": "Always picks the best currently-free OR model",
        "color": "#6c63ff",
    },
    {
        "id": "openrouter/owl-alpha",
        "name": "Owl Alpha (OR)",
        "provider": "openrouter",
        "provider_label": "OpenRouter",
        "env_key": "OPENROUTER_API_KEY",
        "description": "OpenRouter Owl — 1M context, free",
        "color": "#6c63ff",
    },
    # ── Zhipu AI (GLM / Z.ai) ─────────────────────────────────────────────
    {
        "id": "glm-4-flash",
        "name": "GLM-4 Flash",
        "provider": "zhipu",
        "provider_label": "Zhipu AI",
        "env_key": "ZHIPU_API_KEY",
        "description": "Fast GLM-4 — 100% free forever",
        "color": "#00b4d8",
    },
    {
        "id": "glm-4-flashx",
        "name": "GLM-4 Flash X",
        "provider": "zhipu",
        "provider_label": "Zhipu AI",
        "env_key": "ZHIPU_API_KEY",
        "description": "GLM-4 Flash extra-fast variant",
        "color": "#00b4d8",
    },
    {
        "id": "glm-z1-flash",
        "name": "GLM-Z1 Flash (Reasoning)",
        "provider": "zhipu",
        "provider_label": "Z.ai",
        "env_key": "ZHIPU_API_KEY",
        "description": "GLM reasoning model, free",
        "color": "#0077b6",
    },
    # ── Minimax ───────────────────────────────────────────────────────────
    {
        "id": "MiniMax-Text-01",
        "name": "MiniMax Text-01",
        "provider": "minimax",
        "provider_label": "Minimax",
        "env_key": "MINIMAX_API_KEY",
        "description": "4M context window, very capable",
        "color": "#e91e8c",
    },
    {
        "id": "abab6.5s-chat",
        "name": "MiniMax abab6.5s",
        "provider": "minimax",
        "provider_label": "Minimax",
        "env_key": "MINIMAX_API_KEY",
        "description": "Fast & efficient MiniMax model",
        "color": "#e91e8c",
    },
]

MODEL_MAP    = {m["id"]: m for m in ALL_MODELS}
DEFAULT_MODEL = "auto"

ENV_KEYS = {
    "gemini":     GEMINI_API_KEY,
    "groq":       GROQ_API_KEY,
    "openrouter": OPENROUTER_API_KEY,
    "zhipu":      ZHIPU_API_KEY,
    "minimax":    MINIMAX_API_KEY,
    "anthropic":  ANTHROPIC_API_KEY,
}

# ─── Error patterns that indicate quota / auth / missing model ────────────
_QUOTA_PATTERNS  = ("quota", "rate_limit", "rate limit", "429", "resource_exhausted",
                    "limit: 0", "503", "unavailable", "high demand", "overloaded",
                    "service unavailable", "try again later", "too many requests")
_AUTH_PATTERNS   = ("401", "invalid api key", "invalid_api_key", "authentication")
_MODEL_PATTERNS  = ("404", "no endpoints found", "model not found", "does not exist",
                    "not available", "no endpoint", "not a valid model", "invalid model id",
                    "is not a valid", "no providers", "provider not found", "400")


# ══════════════════════════════ Smart Model Picker ════════════════════════════
# Priority chains for auto-selection (first available wins)
_SMART_FALLBACK_CHAIN = [
    # ── Claude FIRST if key present — highest quality ─────────────────────────
    "claude-sonnet-4-5",                      # Claude Sonnet 4.5 — best ⭐
    "claude-haiku-4-5",                       # Claude Haiku 4.5 — fast Claude
    "claude-3-5-sonnet-20241022",             # Claude 3.5 Sonnet fallback
    "claude-3-5-haiku-20241022",              # Claude 3.5 Haiku fallback
    # ── Direct providers (fastest free models) ────────────────────────────────
    "gemini-2.5-flash",                       # Gemini 2.5 Flash — best free ✨
    "gemini-2.5-flash-lite",                  # Gemini 2.5 Lite — fast fallback
    "llama-3.3-70b-versatile",                # Groq — ultra fast
    "glm-4-flash",                            # Zhipu — unlimited free forever
    "glm-4-flashx",
    # ── Top new free OR models (May 2026) ─────────────────────────────────────
    "deepseek/deepseek-v4-flash:free",        # DeepSeek V4 — 1M ctx, very fast
    "openai/gpt-oss-120b:free",               # OpenAI OSS 120B — strong
    "nvidia/nemotron-3-super-120b-a12b:free", # NVIDIA 120B — 1M ctx
    "nousresearch/hermes-3-llama-3.1-405b:free", # Hermes 405B — massive
    "qwen/qwen3-next-80b-a3b-instruct:free",  # Qwen3 Next 80B
    "minimax/minimax-m2.5:free",              # MiniMax M2.5 — 204K ctx
    # ── OpenRouter free models (tried if direct providers fail) ───────────────
    "deepseek/deepseek-r1:free",
    "meta-llama/llama-3.3-70b-instruct:free",
    "moonshotai/kimi-k2:free",
    "qwen/qwen3-235b-a22b:free",
    "deepseek/deepseek-chat:free",
    "google/gemini-2.0-flash-001:free",
    "google/gemini-2.5-flash:free",
    "google/gemini-flash-1.5:free",
    "microsoft/phi-4-reasoning:free",
    "x-ai/grok-3-mini-beta:free",
    "nvidia/llama-3.1-nemotron-nano-8b-v1:free",
    "meta-llama/llama-3.2-3b-instruct:free",
    "qwen/qwen-2.5-72b-instruct:free",
    "mistralai/mistral-7b-instruct:free",
    "google/gemma-3-12b-it:free",
    # ── Last resort ───────────────────────────────────────────────────────────
    "MiniMax-Text-01",
]

_REASONING_CHAIN = [
    "claude-sonnet-4-5",                               # Claude — best at reasoning ⭐
    "claude-3-5-sonnet-20241022",                      # Claude 3.5 fallback
    "gemini-2.5-flash",                                # Gemini 2.5 — excellent reasoning
    "gemini-2.5-flash-lite",                           # Gemini 2.5 Lite fallback
    "deepseek-r1-distill-llama-70b",                   # Groq DeepSeek R1
    "glm-z1-flash",                                    # Zhipu reasoning
    "deepseek/deepseek-r1:free",                       # OR DeepSeek R1
    "arcee-ai/trinity-large-thinking:free",            # Arcee thinking — 262K ctx
    "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free", # NVIDIA reasoning — 256K ctx
    "deepseek/deepseek-v4-flash:free",                 # DeepSeek V4 — fast, strong
    "microsoft/phi-4-reasoning:free",
    "deepseek/deepseek-prover-v2:free",                # Math & proof
    "meta-llama/llama-3.3-70b-instruct:free",
]

_LARGE_CONTEXT_CHAIN = [
    "claude-sonnet-4-5",                               # Claude — 200K context window
    "claude-3-5-sonnet-20241022",                      # Claude 3.5 — 200K context
    "gemini-2.5-flash",                                # Gemini 2.5 — large context
    "gemini-2.5-flash-lite",                           # Lite fallback
    "MiniMax-Text-01",                                 # 4M context — largest
    "deepseek/deepseek-v4-flash:free",                 # DeepSeek V4 — 1M ctx
    "nvidia/nemotron-3-super-120b-a12b:free",          # NVIDIA 120B — 1M ctx
    "openrouter/owl-alpha",                            # Owl — 1M ctx
    "qwen/qwen3-coder:free",                           # Qwen3 Coder — 1M ctx
    "nvidia/nemotron-3-nano-30b-a3b:free",             # NVIDIA 30B — 256K ctx
    "arcee-ai/trinity-large-thinking:free",            # 262K ctx
    "meta-llama/llama-3.3-70b-instruct:free",
]

_CODE_CHAIN = [
    "claude-sonnet-4-5",                          # Claude — best coder ⭐
    "claude-haiku-4-5",                           # Claude Haiku — fast coding
    "claude-3-5-sonnet-20241022",                 # Claude 3.5 Sonnet
    "gemini-2.5-flash",                           # Gemini 2.5 — excellent coder
    "gemini-2.5-flash-lite",
    "llama-3.3-70b-versatile",                    # Groq — fast
    "qwen/qwen3-coder:free",                      # Qwen3 Coder 480B — best free coder 🔥
    "openai/gpt-oss-120b:free",                   # OpenAI OSS 120B — strong coder
    "poolside/laguna-m.1:free",                   # Poolside — code-focused model
    "poolside/laguna-xs.2:free",                  # Poolside XS — fast code model
    "baidu/cobuddy:free",                         # Baidu coding assistant
    "deepseek/deepseek-r1:free",                  # OR DeepSeek
    "moonshotai/kimi-k2:free",
    "deepseek/deepseek-v4-flash:free",            # DeepSeek V4 Flash
    "meta-llama/llama-3.3-70b-instruct:free",
    "deepseek/deepseek-chat:free",
]


def _pick_from_chain(chain: list) -> Optional[str]:
    """Return the first model in chain whose provider key is available."""
    for mid in chain:
        m = MODEL_MAP.get(mid)
        if not m:
            continue
        if m.get("always_available"):
            continue
        if ENV_KEYS.get(m["provider"]):
            return mid
    return None


def smart_select_model(message: str, file_context: str = "", file_sizes: List[int] = None) -> str:
    """
    Choose the best available model based on task type, file size, and query.
    Returns a concrete model_id (never 'auto').
    """
    msg_lower = message.lower()
    file_sizes = file_sizes or []
    total_size = sum(file_sizes)

    # Large file → need big context window
    if total_size > 300_000:
        chosen = _pick_from_chain(_LARGE_CONTEXT_CHAIN)
        if chosen:
            return chosen

    # Reasoning / math / analysis
    is_reasoning = any(w in msg_lower for w in [
        "reason", "think step", "complex", "math", "calcul", "logic", "proof",
        "why", "how does", "explain in detail", "analyze", "derive"
    ])
    if is_reasoning:
        chosen = _pick_from_chain(_REASONING_CHAIN)
        if chosen:
            return chosen

    # Code generation
    is_code = any(w in msg_lower for w in [
        "code", "function", "script", "debug", "program", "sql", "python",
        "javascript", "class", "algorithm", "implement"
    ])
    if is_code:
        chosen = _pick_from_chain(_CODE_CHAIN)
        if chosen:
            return chosen

    # Default best-available
    chosen = _pick_from_chain(_SMART_FALLBACK_CHAIN)
    return chosen or "gemini-2.5-flash"


# ══════════════════════════════ Shared Helpers ════════════════════════════════
def _build_openai_messages(history, file_context, message):
    msgs = [{"role": "system", "content": SYSTEM_PROMPT}]
    if file_context:
        msgs.append({"role": "system",
                     "content": f"=== Uploaded Files ===\n{file_context}\n=== End ==="})
    for m in history[-12:]:
        msgs.append({"role": m["role"], "content": m["content"]})
    msgs.append({"role": "user", "content": message})
    return msgs


def _push(text, queue, loop):
    asyncio.run_coroutine_threadsafe(queue.put(text), loop)


def _is_quota_error(err_str: str) -> bool:
    s = err_str.lower()
    return any(p in s for p in _QUOTA_PATTERNS)


def _is_auth_error(err_str: str) -> bool:
    s = err_str.lower()
    return any(p in s for p in _AUTH_PATTERNS)


def _is_model_error(err_str: str) -> bool:
    """404 / model not found errors — try next model."""
    s = err_str.lower()
    return any(p in s for p in _MODEL_PATTERNS)


def _should_fallback(err_str: str) -> bool:
    return _is_quota_error(err_str) or _is_auth_error(err_str) or _is_model_error(err_str)


# ══════════════════════════════ Provider: Gemini ══════════════════════════════
async def _stream_gemini(message, history, file_context, model_id):
    """
    Stream Gemini responses.
    Route 1: native google-genai SDK.
    Route 2: OpenAI-compatible Gemini endpoint (separate quota pool).
    """
    queue = asyncio.Queue()
    loop  = asyncio.get_event_loop()

    def run():
        final_error = None
        try:
            # ── Route 1: native google-genai SDK ───────────────────────────
            sdk_error = None
            try:
                from google import genai
                from google.genai import types
                client = genai.Client(api_key=GEMINI_API_KEY)

                contents = []
                for m in history[-12:]:
                    role = "user" if m["role"] == "user" else "model"
                    contents.append(types.Content(role=role, parts=[types.Part(text=m["content"])]))
                user_text = message
                if file_context:
                    user_text = f"=== Uploaded Files ===\n{file_context}\n=== End ===\n\nQuestion: {message}"
                contents.append(types.Content(role="user", parts=[types.Part(text=user_text)]))

                cfg = types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT, temperature=0.7, max_output_tokens=4096,
                )
                chunks_sent = 0
                for chunk in client.models.generate_content_stream(
                    model=model_id, contents=contents, config=cfg
                ):
                    if chunk.text:
                        _push(chunk.text, queue, loop)
                        chunks_sent += 1
                if chunks_sent > 0:
                    return  # Route 1 succeeded ✓
                sdk_error = "Empty response from Gemini SDK"
            except Exception as exc:
                sdk_error = str(exc)

            # ── Route 2: OpenAI-compatible endpoint (fresh quota pool) ─────
            try:
                from openai import OpenAI
                client2 = OpenAI(
                    api_key=GEMINI_API_KEY,
                    base_url="https://generativelanguage.googleapis.com/v1beta/openai/",
                )
                msgs = _build_openai_messages(history, file_context, message)
                stream = client2.chat.completions.create(
                    model=model_id, messages=msgs, stream=True,
                    max_tokens=4096, temperature=0.7,
                )
                chunks_sent = 0
                for chunk in stream:
                    c = chunk.choices[0].delta.content
                    if c:
                        _push(c, queue, loop)
                        chunks_sent += 1
                if chunks_sent > 0:
                    return  # Route 2 succeeded ✓
                final_error = sdk_error  # both empty
            except Exception as exc2:
                final_error = sdk_error  # report original SDK error

            _push(f"__ERROR__:{final_error}", queue, loop)
        finally:
            asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    threading.Thread(target=run, daemon=True).start()
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item


# ══════════════════════════════ Provider: Groq ════════════════════════════════
async def _stream_groq(message, history, file_context, model_id):
    queue = asyncio.Queue()
    loop  = asyncio.get_event_loop()
    msgs  = _build_openai_messages(history, file_context, message)

    def run():
        try:
            from groq import Groq
            client = Groq(api_key=GROQ_API_KEY)
            stream = client.chat.completions.create(
                model=model_id, messages=msgs, stream=True, max_tokens=4096, temperature=0.7,
            )
            for chunk in stream:
                c = chunk.choices[0].delta.content
                if c:
                    _push(c, queue, loop)
        except Exception as exc:
            _push(f"__ERROR__:{exc}", queue, loop)
        finally:
            asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    threading.Thread(target=run, daemon=True).start()
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item


# ══════════════════════════════ Provider: OpenRouter ═════════════════════════
async def _stream_openrouter(message, history, file_context, model_id):
    queue = asyncio.Queue()
    loop  = asyncio.get_event_loop()
    msgs  = _build_openai_messages(history, file_context, message)

    def run():
        try:
            from openai import OpenAI
            client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=OPENROUTER_API_KEY,
                default_headers={
                    "HTTP-Referer": "http://localhost:8000",
                    "X-Title": "SmartDoc AI",
                },
            )
            stream = client.chat.completions.create(
                model=model_id, messages=msgs, stream=True, max_tokens=4096,
            )
            for chunk in stream:
                c = chunk.choices[0].delta.content
                if c:
                    _push(c, queue, loop)
        except Exception as exc:
            _push(f"__ERROR__:{exc}", queue, loop)
        finally:
            asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    threading.Thread(target=run, daemon=True).start()
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item


# ══════════════════════════════ Provider: Zhipu AI ════════════════════════════
async def _stream_zhipu(message, history, file_context, model_id):
    queue = asyncio.Queue()
    loop  = asyncio.get_event_loop()
    msgs  = _build_openai_messages(history, file_context, message)

    def run():
        try:
            from openai import OpenAI
            client = OpenAI(base_url="https://open.bigmodel.cn/api/paas/v4/", api_key=ZHIPU_API_KEY)
            stream = client.chat.completions.create(
                model=model_id, messages=msgs, stream=True, max_tokens=4096, temperature=0.7,
            )
            for chunk in stream:
                c = chunk.choices[0].delta.content
                if c:
                    _push(c, queue, loop)
        except Exception as exc:
            _push(f"__ERROR__:{exc}", queue, loop)
        finally:
            asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    threading.Thread(target=run, daemon=True).start()
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item


# ══════════════════════════════ Provider: Minimax ════════════════════════════
async def _stream_minimax(message, history, file_context, model_id):
    queue = asyncio.Queue()
    loop  = asyncio.get_event_loop()
    msgs  = _build_openai_messages(history, file_context, message)

    def run():
        try:
            from openai import OpenAI
            client = OpenAI(base_url="https://api.minimaxi.com/v1", api_key=MINIMAX_API_KEY)
            stream = client.chat.completions.create(
                model=model_id, messages=msgs, stream=True, max_tokens=4096, temperature=0.7,
            )
            for chunk in stream:
                c = chunk.choices[0].delta.content
                if c:
                    _push(c, queue, loop)
        except Exception as exc:
            _push(f"__ERROR__:{exc}", queue, loop)
        finally:
            asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    threading.Thread(target=run, daemon=True).start()
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item


# ══════════════════════════════ Provider: Anthropic Claude ═══════════════════
async def _stream_claude(message, history, file_context, model_id):
    """
    Stream Claude responses using the official Anthropic Python SDK.
    Supports Claude Haiku, Sonnet, and Opus.
    """
    queue = asyncio.Queue()
    loop  = asyncio.get_event_loop()

    def run():
        try:
            import anthropic
            client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)

            # Build message history (Anthropic format)
            messages = []
            for m in history[-12:]:
                messages.append({"role": m["role"], "content": m["content"]})

            # Append file context to the user message
            user_content = message
            if file_context:
                user_content = (
                    f"=== Uploaded Files ===\n{file_context}\n=== End ===\n\n"
                    f"Question: {message}"
                )
            messages.append({"role": "user", "content": user_content})

            # Stream with the Anthropic SDK
            with client.messages.stream(
                model=model_id,
                max_tokens=4096,
                system=SYSTEM_PROMPT,
                messages=messages,
            ) as stream:
                for text in stream.text_stream:
                    if text:
                        _push(text, queue, loop)

        except Exception as exc:
            _push(f"__ERROR__:{exc}", queue, loop)
        finally:
            asyncio.run_coroutine_threadsafe(queue.put(None), loop)

    threading.Thread(target=run, daemon=True).start()
    while True:
        item = await queue.get()
        if item is None:
            break
        yield item


# ══════════════════════════════ Public API ════════════════════════════════════
PROVIDER_STREAM = {
    "gemini":     _stream_gemini,
    "groq":       _stream_groq,
    "openrouter": _stream_openrouter,
    "zhipu":      _stream_zhipu,
    "minimax":    _stream_minimax,
    "anthropic":  _stream_claude,
}


def get_all_models():
    result = []
    for m in ALL_MODELS:
        available = m.get("always_available", False) or bool(ENV_KEYS.get(m.get("provider", "")))
        result.append({**m, "available": available})
    return result


class AIHandler:
    async def stream_chat(
        self,
        message: str,
        history: List[Dict],
        file_context: str = "",
        model_id: str = DEFAULT_MODEL,
        file_sizes: List[int] = None,
    ) -> AsyncGenerator[str, None]:

        # ── Auto SmartPick ────────────────────────────────────────────────
        chosen_model_id = model_id
        auto_mode = (model_id == "auto")

        if auto_mode:
            chosen_model_id = smart_select_model(message, file_context, file_sizes or [])
            m_info = MODEL_MAP.get(chosen_model_id, {})
            yield f"🤖 **SmartPick** → using **{m_info.get('name', chosen_model_id)}**\n\n"

        # ── Resolve model ─────────────────────────────────────────────────
        model_cfg = MODEL_MAP.get(chosen_model_id)
        if not model_cfg:
            yield f"⚠️ Unknown model: `{chosen_model_id}`\n"
            return

        provider = model_cfg["provider"]
        api_key  = ENV_KEYS.get(provider, "")

        if not api_key:
            if auto_mode:
                # Try fallback chain
                async for chunk in self._fallback_stream(message, history, file_context, skip=chosen_model_id):
                    yield chunk
                return
            yield self._no_key_message(model_cfg)
            return

        stream_fn = PROVIDER_STREAM.get(provider)
        if not stream_fn:
            yield f"⚠️ Provider `{provider}` not implemented.\n"
            return

        # ── Stream with auto-fallback on quota/auth errors ─────────────────
        collected = []
        error_detected = False
        error_text = ""

        async for chunk in stream_fn(message, history, file_context, chosen_model_id):
            if isinstance(chunk, str) and chunk.startswith("__ERROR__:"):
                error_text = chunk[10:]
                error_detected = True
                break
            collected.append(chunk)
            yield chunk

        if error_detected:
            if auto_mode and _should_fallback(error_text):
                # Transparent fallback — try next available model
                e_low = error_text.lower()
                if any(p in e_low for p in ("503", "high demand", "unavailable", "overloaded", "try again")):
                    reason = "server busy"
                elif _is_quota_error(error_text):
                    reason = "quota limit"
                elif _is_auth_error(error_text):
                    reason = "auth error"
                else:
                    reason = "model unavailable"
                yield f"\n\n⚡ _Switching model ({reason})…_\n\n"
                async for chunk in self._fallback_stream(
                    message, history, file_context, skip=chosen_model_id
                ):
                    yield chunk
            elif _is_quota_error(error_text):
                yield self._quota_message(model_cfg)
            elif _is_auth_error(error_text):
                yield self._no_key_message(model_cfg)
            else:
                yield f"\n\n⚠️ Error ({model_cfg['name']}): {error_text}\n"

    async def _fallback_stream(self, message, history, file_context, skip=""):
        """Try models in priority order, skipping `skip`."""
        for mid in _SMART_FALLBACK_CHAIN:
            if mid == skip:
                continue
            m = MODEL_MAP.get(mid)
            if not m or not ENV_KEYS.get(m["provider"]):
                continue
            stream_fn = PROVIDER_STREAM.get(m["provider"])
            if not stream_fn:
                continue

            yield f"🔄 _Trying **{m['name']}**…_\n\n"
            success = True
            async for chunk in stream_fn(message, history, file_context, mid):
                if isinstance(chunk, str) and chunk.startswith("__ERROR__:"):
                    err = chunk[10:]
                    if _should_fallback(err):
                        success = False
                        break  # try next model in chain
                    yield f"\n\n⚠️ {err}\n"
                    return
                yield chunk
            if success:
                return

        yield "\n\n⚠️ **All models failed or have no API keys.**\n\nPlease add a free API key via **🔑 API Keys** — Gemini & OpenRouter are recommended.\n"

    def _no_key_message(self, model_cfg: dict) -> str:
        links = {
            "gemini":     ("GEMINI_API_KEY",     "https://aistudio.google.com/app/apikey"),
            "groq":       ("GROQ_API_KEY",        "https://console.groq.com/keys"),
            "openrouter": ("OPENROUTER_API_KEY",  "https://openrouter.ai/keys"),
            "zhipu":      ("ZHIPU_API_KEY",       "https://open.bigmodel.cn/"),
            "minimax":    ("MINIMAX_API_KEY",     "https://platform.minimaxi.com/"),
            "anthropic":  ("ANTHROPIC_API_KEY",   "https://console.anthropic.com/keys"),
        }
        env_var, url = links.get(model_cfg["provider"], ("API_KEY", "#"))
        return (
            f"⚠️ **{model_cfg['name']}** needs an API key.\n\n"
            f"1. Get your **free** key → **{url}**\n"
            f"2. Click **🔑 API Keys** in the top bar and paste it\n\n"
            f"💡 **Tip**: Use **🤖 SmartPick (Auto)** mode — it automatically uses your best available model!"
        )

    def _quota_message(self, model_cfg: dict) -> str:
        fix_urls = {
            "gemini": "https://aistudio.google.com/app/apikey",
        }
        url = fix_urls.get(model_cfg["provider"], "")
        msg = f"\n\n⚠️ **{model_cfg['name']}** quota exceeded.\n\n"
        if model_cfg["provider"] == "gemini":
            msg += (
                "**Fix**: Create a **new Google AI Studio project** and get a fresh API key:\n"
                f"1. Go to → {url}\n"
                "2. Click **Create API key** → select **New project**\n"
                "3. Replace your Gemini key in **🔑 API Keys**\n\n"
                "💡 **Or**: Add an **OpenRouter key** — it includes Gemini 2.0 Flash for free with higher limits!"
            )
        else:
            msg += "Please check your API plan or try another model."
        return msg
