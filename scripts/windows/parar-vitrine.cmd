@echo off
setlocal
for /f "tokens=5" %%p in ('netstat -ano ^| findstr /r /c:":5173 .*LISTENING"') do (
  taskkill /PID %%p /T /F >nul 2>&1
)
if /i "%~1"=="silencioso" exit /b 0
echo A Vitrine foi parada.
pause
