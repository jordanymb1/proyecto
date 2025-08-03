@echo off
echo ===================================================
echo    Iniciando Frontend (React) en localhost:3000
echo ===================================================
echo.

cd /d "%~dp0frontend"

echo Iniciando servidor React en http://localhost:3000
echo Presiona Ctrl+C para detener el servidor
echo.
echo Se abrira automaticamente en tu navegador...
echo.

set PORT=3000
npm start
