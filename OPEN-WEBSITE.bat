@echo off
title PromptForge — Opening website
cd /d "%~dp0"
echo Opening PromptForge in your default browser...
start "" "%~dp0index.html"
echo.
echo If the 3D scenes look blank, you need internet (for Three.js CDN).
echo Close this window anytime.
pause
