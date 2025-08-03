<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Registrar comandos personalizados
use App\Console\Commands\TestArrendadorRoutes;
use App\Console\Commands\DebugArrendador;
use App\Console\Commands\TestCrearDepartamento;
use App\Console\Commands\TestAuth;

$this->commands([
    TestArrendadorRoutes::class,
    DebugArrendador::class,
    TestCrearDepartamento::class,
    TestAuth::class,
]);
