@echo off
setlocal
set "VITRINE_VBS=%~dp0iniciar-vitrine.vbs"
set "VITRINE_LINK=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Vitrine.lnk"

powershell -NoProfile -ExecutionPolicy Bypass -Command "$s = (New-Object -ComObject WScript.Shell).CreateShortcut($env:VITRINE_LINK); $s.TargetPath = 'wscript.exe'; $s.Arguments = [char]34 + $env:VITRINE_VBS + [char]34; $s.WorkingDirectory = Split-Path $env:VITRINE_VBS; $s.Save()"

if not exist "%VITRINE_LINK%" (
  echo Nao foi possivel criar o atalho de inicializacao.
  pause
  exit /b 1
)

call "%~dp0parar-vitrine.cmd" silencioso
wscript.exe "%VITRINE_VBS%"

echo.
echo Pronto! A Vitrine vai iniciar sozinha sempre que voce entrar no Windows.
echo Ela ja esta iniciando agora. Em cerca de 30 segundos, abra:
echo.
echo     http://localhost:5173
echo.
pause
