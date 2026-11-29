@echo off
setlocal
call "%~dp0parar-vitrine.cmd" silencioso
wscript.exe "%~dp0iniciar-vitrine.vbs"
echo A Vitrine esta reiniciando. Em cerca de 30 segundos, abra http://localhost:5173
pause
