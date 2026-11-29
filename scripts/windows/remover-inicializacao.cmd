@echo off
setlocal
set "VITRINE_LINK=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Vitrine.lnk"
if exist "%VITRINE_LINK%" del "%VITRINE_LINK%"
call "%~dp0parar-vitrine.cmd" silencioso
echo A Vitrine nao vai mais iniciar sozinha com o Windows e foi parada.
pause
