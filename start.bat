@echo off
title SmartDoc AI — Starting...
color 0A

echo.
echo  ╔══════════════════════════════════════════════════╗
echo  ║          SmartDoc AI — Office Chatbot           ║
echo  ║          Powered by Gemini + Groq (Free)        ║
echo  ╚══════════════════════════════════════════════════╝
echo.

:: Check Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH.
    echo Download from: https://www.python.org/downloads/
    pause
    exit /b 1
)

:: Go to backend
cd /d "%~dp0backend"

:: Check .env
if not exist "..\\.env" (
    echo [SETUP] Creating .env from template...
    copy "..\\.env.example" "..\\.env" >nul
    echo.
    echo  ┌──────────────────────────────────────────────────┐
    echo  │  ACTION REQUIRED: Add your free API keys to:    │
    echo  │  %~dp0.env
    echo  │                                                  │
    echo  │  Get Gemini key (recommended):                  │
    echo  │  https://aistudio.google.com/app/apikey         │
    echo  │                                                  │
    echo  │  Get Groq key (backup):                         │
    echo  │  https://console.groq.com/keys                  │
    echo  └──────────────────────────────────────────────────┘
    echo.
    notepad "..\\.env"
    echo Press any key after saving your API keys...
    pause >nul
)

:: Install dependencies
echo [1/3] Checking Python dependencies...
pip install -r requirements.txt -q --disable-pip-version-check
if errorlevel 1 (
    echo [ERROR] Failed to install dependencies. Check your internet connection.
    pause
    exit /b 1
)
echo       OK

:: Create uploads dir
if not exist "uploads" mkdir uploads

:: Open browser after 2 seconds
echo [2/3] Opening browser...
start "" cmd /c "timeout /t 2 >nul && start http://localhost:8000"

:: Start server
echo [3/3] Starting server at http://localhost:8000
echo.
echo  Press Ctrl+C to stop the server.
echo.
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

pause
