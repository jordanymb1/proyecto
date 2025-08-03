<?php

use Illuminate\Support\Facades\Route;

// API pura - no necesitamos rutas web
Route::get('/', function () {
    return response()->json([
        'message' => 'API Residencias Universitarias',
        'version' => '1.0',
        'endpoints' => '/api'
    ]);
});
