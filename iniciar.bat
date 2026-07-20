@echo off
title Annylink - sua IA pessoal
cd /d "%~dp0"
echo.
echo   Ligando a Annylink...
echo   Chat: http://localhost:3777
echo.
start "" http://localhost:3777
node servidor.js
pause
