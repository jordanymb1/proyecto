@echo off
echo ===================================================
echo    Sistema de Residencias Universitarias
echo    Configuracion para Desarrollo Local
echo ===================================================
echo.

echo [1/5] Verificando PHP y Composer...
php --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: PHP no esta instalado o no esta en PATH
    pause
    exit /b 1
)

composer --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Composer no esta instalado o no esta en PATH
    pause
    exit /b 1
)

echo [2/5] Verificando Node.js y npm...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js no esta instalado o no esta en PATH
    pause
    exit /b 1
)

npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm no esta instalado o no esta en PATH
    pause
    exit /b 1
)

echo [3/5] Instalando dependencias del backend...
cd backend
composer install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion de dependencias del backend
    pause
    exit /b 1
)

echo [4/5] Instalando dependencias del frontend...
cd ..\frontend
npm install
if %errorlevel% neq 0 (
    echo ERROR: Fallo la instalacion de dependencias del frontend
    pause
    exit /b 1
)

echo [5/5] Configuracion completada!
echo.
echo ===================================================
echo Para iniciar los servidores, ejecuta:
echo.
echo Backend (Laravel):  npm run dev    (puerto 8000)
echo Frontend (React):   npm start      (puerto 3000)
echo.
echo URLs de acceso:
echo - Frontend: http://localhost:3000
echo - Backend:  http://localhost:8000
echo - API:      http://localhost:8000/api
echo ===================================================
echo.

cd ..
pause
