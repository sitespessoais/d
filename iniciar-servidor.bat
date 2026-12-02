@echo off
chcp 65001 >nul
title Carta da Dayanne - servidor local
cd /d "%~dp0"

echo.
echo  Procurando Python...

where py >nul 2>nul
if %errorlevel%==0 (
    set PY=py
    goto :run
)

where python >nul 2>nul
if %errorlevel%==0 (
    set PY=python
    goto :run
)

echo.
echo  [ERRO] Python nao encontrado neste computador.
echo.
echo  Instale em https://python.org/downloads
echo  (na instalacao, marque "Add Python to PATH")
echo.
pause
exit /b 1

:run
echo  Iniciando servidor...
echo.
%PY% server.py %*

echo.
echo  Servidor encerrado.
pause
