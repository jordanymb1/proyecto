# 🚀 Guía de Inicio Rápido - Localhost

## Pre-requisitos

Antes de comenzar, asegúrate de tener instalado:

- **PHP 8.2+** ([Descargar](https://www.php.net/downloads))
- **Composer** ([Descargar](https://getcomposer.org/download/))
- **Node.js 18+** ([Descargar](https://nodejs.org/))
- **PostgreSQL 12+** ([Descargar](https://www.postgresql.org/download/))

## 🛠️ Configuración Inicial

### Opción 1: Configuración Automática (Recomendada)

1. **Ejecutar verificación de configuración:**
```bash
check-config.bat
```

2. **Ejecutar configuración automática:**
```bash
setup-localhost.bat
```

### Opción 2: Configuración Manual

#### Backend (Laravel)
```bash
cd backend
composer install
php artisan key:generate
php artisan migrate
```

#### Frontend (React)
```bash
cd frontend
npm install
```

## 🚀 Iniciar Servidores

### Método 1: Scripts Automáticos

**Terminal 1 - Backend:**
```bash
start-backend.bat
```

**Terminal 2 - Frontend:**
```bash
start-frontend.bat
```

### Método 2: Comandos Manuales

**Terminal 1 - Backend (Laravel):**
```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

**Terminal 2 - Frontend (React):**
```bash
cd frontend
npm start
```

## 🌐 URLs de Acceso

- **Frontend (React):** http://localhost:3000
- **Backend (Laravel):** http://localhost:8000
- **API Endpoints:** http://localhost:8000/api
- **Health Check:** http://localhost:8000/api/health

## 📋 Base de Datos

### Configuración PostgreSQL

1. **Crear base de datos:**
```sql
CREATE DATABASE residencias;
```

2. **Configurar credenciales en `backend/.env`:**
```env
DB_CONNECTION=pgsql
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=residencias
DB_USERNAME=tu_usuario
DB_PASSWORD=tu_password
```

3. **Ejecutar migraciones:**
```bash
cd backend
php artisan migrate
```

4. **Poblar con datos de prueba (opcional):**
```bash
php artisan db:seed
```

## 🧪 Usuarios de Prueba

Después de ejecutar `php artisan db:seed`:

- **Admin:** admin@residencias.com / admin123
- **Arrendador:** maria@example.com / password123  
- **Arrendador:** carlos@example.com / password123
- **Estudiantes:** Varios generados automáticamente

## 🔧 Solución de Problemas Comunes

### Error: "CORS policy"
- Verifica que el backend esté ejecutándose en puerto 8000
- Confirma la configuración en `backend/config/cors.php`

### Error: "Network Error"
- Asegúrate de que el backend esté ejecutándose
- Verifica que PostgreSQL esté corriendo
- Confirma las URLs en `frontend/.env`

### Error: "Database connection"
- Verifica que PostgreSQL esté ejecutándose
- Confirma las credenciales en `backend/.env`
- Asegúrate de que la base de datos 'residencias' exista

### Error: "php not found"
- Instala PHP y agrégalo al PATH del sistema
- Reinicia el terminal después de la instalación

### Error: "composer not found"  
- Instala Composer globalmente
- Reinicia el terminal después de la instalación

## 🏃‍♂️ Desarrollo

### Comandos Útiles

**Backend:**
```bash
# Limpiar cache
php artisan cache:clear

# Ver rutas
php artisan route:list

# Ejecutar tests
php artisan test
```

**Frontend:**
```bash
# Modo desarrollo
npm start

# Build para producción
npm run build

# Ejecutar tests
npm test
```

## 📝 Logs

- **Backend:** `backend/storage/logs/laravel.log`
- **Frontend:** Consola del navegador (F12)

## 🎯 Primer Acceso

1. Abre http://localhost:3000
2. Registra un nuevo usuario o usa las credenciales de prueba
3. Explora las funcionalidades según tu rol (estudiante/arrendador/admin)

¡Listo! El sistema debería estar funcionando correctamente en localhost.
