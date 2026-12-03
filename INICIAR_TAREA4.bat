@echo off
REM ViajesSeguros - Tarea 4 (AP4) | AnderSoftware - 829-852-6654
cd /d "%~dp0"
echo === 1) Descargando el proyecto desde GitHub ===
if not exist viajesseguros-ionic git clone https://github.com/isaiasfiguereo00-ship-it/viajesseguros-ionic.git
cd viajesseguros-ionic
git fetch --all
echo === 2) Cambiando a la rama de la Tarea 4 ===
git checkout ap4-conectividad 2>nul
if errorlevel 1 (
  echo La rama no existe en GitHub, aplicando el patch local...
  git apply "..\AP4_ViajesSeguros\documentacion\cambios_ap4.patch"
)
echo === 3) Instalando dependencias (tarda unos minutos la primera vez) ===
call npm install
echo === 4) Abriendo la app en el navegador ===
call npx ionic serve
pause
