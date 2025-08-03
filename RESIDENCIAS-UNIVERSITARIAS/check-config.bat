@echo off
echo ===================================================
echo    Verificacion de Configuracion para Localhost
echo ===================================================
echo.

echo [Backend] Verificando archivo .env...
if exist "backend\.env" (
    echo ✓ Archivo .env encontrado
    findstr /C:"APP_URL=http://localhost:8000" backend\.env >nul
    if %errorlevel% equ 0 (
        echo ✓ APP_URL configurado correctamente
    ) else (
        echo ✗ APP_URL no esta configurado para localhost:8000
    )
    
    findstr /C:"DB_CONNECTION=pgsql" backend\.env >nul
    if %errorlevel% equ 0 (
        echo ✓ Base de datos PostgreSQL configurada
        
        echo.
        echo [Base de Datos] Probando conexión...
        cd backend
        php artisan db:test-connection 2>nul
        if %errorlevel% equ 0 (
            echo ✓ Conexión a base de datos exitosa
        ) else (
            echo ✗ Error de conexión a base de datos
            echo   Ejecuta 'test-database.bat' para más detalles
        )
        cd ..
    ) else (
        echo ✗ Base de datos no configurada correctamente
    )
) else (
    echo ✗ Archivo .env no encontrado en backend
)

echo.
echo [Frontend] Verificando archivo .env...
if exist "frontend\.env" (
    echo ✓ Archivo .env encontrado
    findstr /C:"REACT_APP_API_URL=http://localhost:8000" frontend\.env >nul
    if %errorlevel% equ 0 (
        echo ✓ API_URL configurado correctamente
    ) else (
        echo ✗ API_URL no esta configurado para localhost:8000
    )
) else (
    echo ✗ Archivo .env no encontrado en frontend
)

echo.
echo [Dependencias] Verificando instalaciones...
if exist "backend\vendor" (
    echo ✓ Dependencias de Laravel instaladas
) else (
    echo ✗ Dependencias de Laravel no instaladas - ejecuta 'composer install'
)

if exist "frontend\node_modules" (
    echo ✓ Dependencias de React instaladas
) else (
    echo ✗ Dependencias de React no instaladas - ejecuta 'npm install'
)

echo.
echo [Herramientas] Verificando versiones...
php --version 2>nul | findstr /C:"PHP"
if %errorlevel% equ 0 (
    echo ✓ PHP disponible
) else (
    echo ✗ PHP no encontrado
)

node --version 2>nul
if %errorlevel% equ 0 (
    echo ✓ Node.js disponible
) else (
    echo ✗ Node.js no encontrado
)

composer --version 2>nul | findstr /C:"Composer"
if %errorlevel% equ 0 (
    echo ✓ Composer disponible
) else (
    echo ✗ Composer no encontrado
)

echo.
echo ===================================================
echo Para iniciar los servidores:
echo 1. Ejecuta start-backend.bat
echo 2. Ejecuta start-frontend.bat (en otra ventana)
echo ===================================================
echo.
pause
