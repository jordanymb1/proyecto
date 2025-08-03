<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DepartamentoController;
use App\Http\Controllers\AplicacionController;
use App\Http\Controllers\AlquilerController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\DebugController;
use App\Http\Controllers\ProfileController;

// Rutas públicas (no requieren autenticación)
Route::get('/health', function () {
    return response()->json([
        'status' => 'OK',
        'message' => 'API Residencias Universitarias funcionando',
        'timestamp' => now(),
        'database' => 'PostgreSQL conectada',
        'version' => '1.0'
    ]);
});

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Listar todos los departamentos disponibles (público, estudiantes pueden buscar)
Route::get('/departamentos', [DepartamentoController::class, 'index']);
Route::get('/departamentos/buscar', [DepartamentoController::class, 'buscar']);
Route::get('/departamentos/{id}', [DepartamentoController::class, 'show']);

// Rutas protegidas por token Sanctum
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);

    // Obtener usuario autenticado
    Route::get('/user', [AuthController::class, 'user']);

    // Rutas de perfil (para todos los usuarios autenticados)
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::put('/profile', [ProfileController::class, 'update']);
    Route::post('/profile/complete', [ProfileController::class, 'updateComplete']);
    Route::post('/profile/upload-simple', [ProfileController::class, 'uploadPhotoSimple']);
    Route::post('/profile/change-password', [ProfileController::class, 'changePassword']);
    Route::post('/profile/upload-photo', [ProfileController::class, 'uploadPhoto']);
    
    // Ruta de prueba
    Route::post('/profile/test', function() {
        file_put_contents(public_path('debug.log'), date('Y-m-d H:i:s') . " - TEST ROUTE CALLED\n", FILE_APPEND);
        return response()->json(['message' => 'Test successful']);
    });

    // Registrar un administrador (solo admin)
    Route::post('/register-admin', [AuthController::class, 'registerAdmin'])->middleware('rol:administrador');

    // Rutas para arrendador autenticado
    Route::middleware('rol:arrendador')->group(function () {
        Route::post('/departamentos', [DepartamentoController::class, 'store']);
        Route::get('/mis-departamentos', [DepartamentoController::class, 'misDepartamentos']);
        Route::get('/departamentos/estadisticas', [DepartamentoController::class, 'estadisticas']);
        Route::put('/departamentos/{id}', [DepartamentoController::class, 'update']);
        Route::put('/departamentos/{id}/estado', [DepartamentoController::class, 'cambiarEstado']);
        Route::delete('/departamentos/{id}', [DepartamentoController::class, 'destroy']);

        Route::get('/aplicaciones-recibidas', [AplicacionController::class, 'aplicacionesRecibidas']);
        Route::put('/aplicaciones/{id}/estado', [AplicacionController::class, 'actualizarEstadoDetallado']);
        
        // Gestión de alquileres
        Route::post('/alquileres', [AlquilerController::class, 'store']);
        Route::get('/mis-alquileres', [AlquilerController::class, 'misAlquileres']);
        Route::get('/alquileres/estadisticas', [AlquilerController::class, 'estadisticas']);
        Route::put('/alquileres/{id}/finalizar', [AlquilerController::class, 'finalizar']);
    });

    // Rutas para estudiantes autenticados
    Route::middleware('rol:estudiante')->group(function () {
        Route::post('/aplicaciones', [AplicacionController::class, 'store']); // Enviar solicitud
        Route::get('/mis-aplicaciones', [AplicacionController::class, 'misAplicaciones']); // Ver mis solicitudes
        Route::get('/aplicaciones/historial', [AplicacionController::class, 'historial']); // Historial completo
        Route::put('/aplicaciones/{id}/cancelar', [AplicacionController::class, 'cancelar']); // Cancelar solicitud
        
        // Debug temporal
        Route::get('/debug/aplicaciones', [DebugController::class, 'debugAplicaciones']);
        
        // Ver contratos de alquiler
        Route::get('/mis-contratos', [AlquilerController::class, 'misContratos']);
        Route::put('/alquileres/{id}/finalizar', [AlquilerController::class, 'finalizar']);
    });

    // Rutas para administradores
    Route::middleware('rol:administrador')->group(function () {
        Route::get('/admin/usuarios', [AdminController::class, 'usuarios']);
        Route::post('/admin/usuarios/{id}/banear', [AdminController::class, 'banearUsuario']);
        Route::post('/admin/usuarios/{id}/desbanear', [AdminController::class, 'desbanearUsuario']);
        Route::delete('/admin/usuarios/{id}', [AdminController::class, 'eliminarUsuario']);
        
        // Gestión de departamentos
        Route::put('/admin/departamentos/{id}/activar', [DepartamentoController::class, 'activar']);
        Route::put('/admin/departamentos/{id}/aprobar', [DepartamentoController::class, 'aprobar']);
        Route::get('/admin/departamentos', [DepartamentoController::class, 'indexAdmin']);
        
        Route::get('/admin/estadisticas', [AdminController::class, 'estadisticasGenerales']);
        Route::get('/admin/bitacora-baneos', [AdminController::class, 'bitacoraBaneos']);
        Route::get('/admin/reporte-mensual', [AdminController::class, 'reporteMensual']);
    });
});
