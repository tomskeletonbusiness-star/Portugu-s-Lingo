@echo off
chcp 65001 >nul
title Portugues Autodidata - Inicio Local
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] No se encontro Node.js instalado en este equipo.
  echo Descarga Node.js LTS desde https://nodejs.org/ para ejecutar la aplicacion local.
  pause
  exit /b 1
)

if not exist "dist\index.html" (
  echo Compilando aplicacion local por primera vez...
  call npm install
  call npm run build
)

echo Iniciando servidor local de Portugues Autodidata en http://localhost:3000 ...
start /b "" node scripts\local-server.mjs
timeout /t 2 /nobreak >nul

:: Abrir en ventana independiente de aplicacion (Edge o Chrome) si estan disponibles
where msedge >nul 2>nul
if not errorlevel 1 (
  start "" msedge --app=http://localhost:3000
  exit /b 0
)

where chrome >nul 2>nul
if not errorlevel 1 (
  start "" chrome --app=http://localhost:3000
  exit /b 0
)

:: Respaldo: navegador predeterminado
start "" http://localhost:3000
exit /b 0
