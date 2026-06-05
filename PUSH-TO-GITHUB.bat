@echo off
title PromptForge — Push to GitHub
cd /d "%~dp0"

set GH="C:\Program Files\GitHub CLI\gh.exe"

echo Checking GitHub login...
%GH% auth status >nul 2>&1
if errorlevel 1 (
  echo.
  echo You need to log in to GitHub first.
  echo A browser window will open — follow the steps there.
  echo.
  %GH% auth login -h github.com -p https -w
)

echo.
echo Creating GitHub repo and pushing...
%GH% repo create promptforge --public --source=. --remote=origin --push
if errorlevel 1 (
  echo.
  echo If the repo already exists, trying push only...
  git branch -M main
  git push -u origin main
)

echo.
echo Done! Check your repo at:
%GH% repo view --web 2>nul
pause
