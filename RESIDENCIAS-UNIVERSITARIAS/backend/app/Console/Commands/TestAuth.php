<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;

class TestAuth extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:auth {email}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test autenticación completa';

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
        
        $this->info('=== TEST DE AUTENTICACIÓN ===');
        $this->info('👤 Usuario: ' . $user->nombre);
        $this->info('📧 Email: ' . $user->email);
        $this->info('🎭 Rol: ' . $user->rol);
        $this->info('📊 Estado: ' . $user->estado);
        
        // Test crear token
        try {
            $token = $user->createToken('test-token')->plainTextToken;
            $this->info('✅ Token creado: ' . substr($token, 0, 30) . '...');
            
            // Test buscar usuario por token
            $tokenRecord = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
            if ($tokenRecord) {
                $this->info('✅ Token válido encontrado');
                $this->info('🆔 Token ID: ' . $tokenRecord->id);
                $this->info('👤 Usuario del token: ' . $tokenRecord->tokenable->nombre);
                $this->info('🎭 Rol del usuario: ' . $tokenRecord->tokenable->rol);
            } else {
                $this->error('❌ Token no encontrado');
            }
            
            // Test middleware roles
            $this->info('=== TEST MIDDLEWARE ===');
            if ($user->rol === 'arrendador') {
                $this->info('✅ Usuario es arrendador - debería pasar middleware rol:arrendador');
            } else {
                $this->error('❌ Usuario NO es arrendador');
            }
            
            if ($user->estado === 'activo') {
                $this->info('✅ Usuario está activo');
            } else {
                $this->error('❌ Usuario NO está activo: ' . $user->estado);
            }
            
            return self::SUCCESS;
            
        } catch (\Exception $e) {
            $this->error('❌ Error al crear token: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}
