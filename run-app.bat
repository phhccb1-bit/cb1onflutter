@echo off
REM CBOneV5APK - Start Backend and Frontend
REM This batch file launches both the backend and frontend servers

echo.
echo ========================================
echo   CBOneV5APK - Starting Application
echo ========================================
echo.

REM Get the directory where this script is located
set SCRIPT_DIR=%~dp0

REM Start Backend (FastAPI + Uvicorn)
echo Starting Backend Server...
start "CBOneV5 Backend" cmd /k "cd /d %SCRIPT_DIR%backend && Z:/CBOneV5APK/.venv/Scripts/python.exe -m uvicorn main:app --reload"

REM Wait a moment for backend to start
timeout /t 2 /nobreak

REM Start Frontend (Vite Dev Server)
echo Starting Frontend Server...
start "CBOneV5 Frontend" cmd /k "cd /d %SCRIPT_DIR%frontend && npm run dev"

REM Wait for frontend to start
timeout /t 3 /nobreak

REM Open the browser
echo Opening application in browser...
timeout /t 1 /nobreak
start http://localhost:5173

echo.
echo ========================================
echo   Application Started!
echo ========================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:5173
echo API Docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C in either window to stop servers
echo.
