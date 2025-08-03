@echo off
echo ===================================================
echo    Iniciando Backend (Laravel) en localhost:8000
echo ===================================================
echo.

cd /d "%~dp0backend"

echo Limpiando cache...
php artisan cache:clear >nul 2>&1
php artisan config:clear >nul 2>&1

echo Verificando base de datos...
php artisan migrate:status >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ADVERTENCIA: No se puede conectar a la base de datos
    echo Asegurate de que PostgreSQL este ejecutandose
    echo.
    pause
)

echo.
echo Iniciando servidor Laravel en http://localhost:8000
echo Presiona Ctrl+C para detener el servidor
echo.

php artisan serve --host=127.0.0.1 --port=8000
