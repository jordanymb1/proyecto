<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;

class DebugArrendador extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'debug:arrendador {email}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Debug información del arrendador';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        
        $user = Usuario::where('email', $email)->first();
        
        if (!$user) {
            $this->error('Usuario no encontrado');
            return self::FAILURE;
        }
        
        $this->info('=== INFORMACIÓN DEL USUARIO ===');
        $this->info('ID: ' . $user->id);
        $this->info('Nombre: ' . $user->nombre);
        $this->info('Email: ' . $user->email);
        $this->info('Rol: ' . $user->rol);
        $this->info('Estado: ' . $user->estado);
        
        // Verificar si puede crear departamentos
        $this->info('=== VERIFICACIÓN DE PERMISOS ===');
        if ($user->rol === 'arrendador') {
            $this->info('✅ Tiene rol de arrendador');
        } else {
            $this->error('❌ NO tiene rol de arrendador');
        }
        
        if ($user->estado === 'activo') {
            $this->info('✅ Usuario activo');
        } else {
            $this->error('❌ Usuario NO activo: ' . $user->estado);
        }
        
        // Contar departamentos existentes
        $departamentos = $user->departamentos()->count();
        $this->info('📊 Departamentos existentes: ' . $departamentos);
        
        return self::SUCCESS;
    }
}
