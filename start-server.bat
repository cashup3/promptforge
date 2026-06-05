@echo off
title PromptForge — Local server
cd /d "%~dp0"
echo.
echo Starting local server on http://localhost:5173
echo Keep this window open while you browse.
echo Press Ctrl+C to stop the server.
echo.

where py >nul 2>&1
if %errorlevel%==0 (
  start http://localhost:5173
  py -m http.server 5173
  goto :end
)

where python >nul 2>&1
if %errorlevel%==0 (
  start http://localhost:5173
  python -m http.server 5173
  goto :end
)

echo Python not found. Opening the site directly instead...
start "" "%~dp0index.html"
echo Install Python from https://www.python.org/downloads/ for a local server.
pause

:end
