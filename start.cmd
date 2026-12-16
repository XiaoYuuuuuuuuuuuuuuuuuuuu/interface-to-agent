@echo off
cd /d "%~dp0"
set "TMP=D:\codex\temp"
set "TEMP=D:\codex\temp"
start "Learning" /b node server.mjs
timeout /t 1 /nobreak >nul
start "" "http://127.0.0.1:4317/"
echo Local website is ready. Keep this window open while studying.
pause
