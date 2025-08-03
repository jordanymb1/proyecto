@echo off
echo ===================================================
echo    Verificacion de Conexion a Base de Datos
echo ===================================================
echo.

cd /d "%~dp0backend"

echo [1] Verificando configuracion de base de datos...
echo.

echo Configuracion actual en .env:
findstr /C:"DB_" .env

echo.
echo [2] Probando conexion a PostgreSQL...

php artisan migrate:status 2>nul
if %errorlevel% equ 0 (
    echo ✓ Conexion exitosa a la base de datos
    echo.
    echo [3] Estado de las migraciones:
    php artisan migrate:status
) else (
    echo ✗ Error de conexion a la base de datos
    echo.
    echo Posibles causas:
    echo - PostgreSQL no esta ejecutandose
    echo - Credenciales incorrectas en .env
    echo - Base de datos 'residencias' no existe
    echo.
    echo [3] Intentando crear la base de datos...
    
    php -r "
    try {
        \$pdo = new PDO('pgsql:host=localhost;port=5432', 'postgres', '');
        \$pdo->exec('CREATE DATABASE residencias');
        echo 'Base de datos residencias creada exitosamente\n';
    } catch (Exception \$e) {
        echo 'Error: ' . \$e->getMessage() . '\n';
        echo 'Por favor, crea la base de datos manualmente:\n';
        echo 'psql -U postgres -c \"CREATE DATABASE residencias;\"\n';
    }
    "
    
    echo.
    echo Probando conexion nuevamente...
    php artisan migrate:status
)

echo.
echo ===================================================
echo Para configurar manualmente:
echo 1. Asegurate de que PostgreSQL este ejecutandose
echo 2. Crea la base de datos: CREATE DATABASE residencias;
echo 3. Verifica las credenciales en backend/.env
echo ===================================================
echo.
pause
