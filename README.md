# 🤖 SmartDoc AI — Office File Chatbot

A smart, beautiful AI chatbot that lets you **upload unlimited files** and chat about them using **100% free AI APIs**.

---

## ✨ Features

| Feature | Details |
|---------|---------|
| 📄 **Word (.docx)** | Summarize, edit, extract info, improve writing |
| 📊 **Excel (.xlsx)** | Analyze data, explain formulas, find patterns |
| 📑 **PowerPoint (.pptx)** | Summarize slides, extract content, suggest improvements |
| 📑 **PDF** | Extract text, answer questions, summarize |
| 🖼️ **Images** | Describe and analyze visual content |
| 💻 **Code Files** | Explain, debug, refactor Python/JS/TS etc. |
| 📝 **Text/CSV/JSON** | Any plain-text file |
| 🔄 **Unlimited uploads** | No file count limit, stored locally |
| 💬 **Streaming chat** | Real-time streaming responses |
| 🌗 **Dark/Light mode** | Toggle anytime |

---

## 🆓 Free AI Services Used

### Primary — Google Gemini 1.5 Flash
- **15 requests/minute**
- **1,500 requests/day**  
- **1,000,000 tokens/day**
- Get key → https://aistudio.google.com/app/apikey

### Fallback — Groq (Llama 3.3 70B)
- **14,400 requests/day**
- Extremely fast inference
- Get key → https://console.groq.com/keys

---

## 🚀 Quick Start

### Option A: Double-click (Windows)
```
Double-click start.bat
```
It will install everything, open your browser, and start the server!

### Option B: Manual
```bash
# 1. Install Python packages
cd backend
pip install -r requirements.txt

# 2. Configure API keys
copy .env.example .env
# Edit .env and add your API keys

# 3. Start the server
python -m uvicorn main:app --reload --port 8000

# 4. Open browser
# Go to: http://localhost:8000
```

---

## 📁 Project Structure

```
Chatbot/
├── backend/
│   ├── main.py              ← FastAPI server
│   ├── file_processor.py    ← Extracts text from Office files
│   ├── ai_handler.py        ← Gemini + Groq AI integration
│   └── requirements.txt     ← Python dependencies
├── frontend/
│   ├── index.html           ← Main UI
│   ├── style.css            ← Styles (dark/light theme)
│   └── app.js               ← Frontend logic
├── uploads/                 ← Uploaded files (auto-created)
├── .env                     ← Your API keys (you create this)
├── .env.example             ← Template
├── start.bat                ← Windows launcher
└── README.md                ← This file
```

---

## 🔧 Requirements

- **Python 3.9+** — https://python.org/downloads
- **Internet connection** (for AI APIs)
- A free API key from Gemini or Groq (or both)

---

## 💡 Tips

- Upload multiple files at once — the AI can work across all of them
- Ask for comparisons: *"Compare the data in both Excel files"*
- Ask for specific formatting: *"Give me a bullet-point summary"*
- For Excel: *"What formula would calculate the total?"*
- For PowerPoint: *"What's the main message of this presentation?"*
- For Word: *"Improve the executive summary section"*

---

## 🔑 Getting Free API Keys

### Gemini (Recommended — most capable)
1. Go to https://aistudio.google.com/app/apikey
2. Sign in with Google account
3. Click **Create API key**
4. Copy and paste into `.env` as `GEMINI_API_KEY=...`

### Groq (Fast alternative)
1. Go to https://console.groq.com/keys  
2. Create account (free)
3. Click **Create API key**
4. Copy and paste into `.env` as `GROQ_API_KEY=...`

You only need **one** key to get started!
