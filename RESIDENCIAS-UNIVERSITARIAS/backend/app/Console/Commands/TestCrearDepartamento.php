<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;
use App\Models\Departamento;

class TestCrearDepartamento extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:departamento {email}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test crear departamento para arrendador';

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
        
        if ($user->rol !== 'arrendador') {
            $this->error('Usuario no es arrendador');
            return self::FAILURE;
        }
        
        try {
            // Crear departamento de prueba
            $departamento = Departamento::create([
                'id_arrendador' => $user->id,
                'direccion' => 'Calle Test 123',
                'ciudad' => 'Ciudad Test',
                'descripcion' => 'Departamento de prueba creado desde comando',
                'precio' => 500.00,
                'num_habitaciones' => 2,
                'num_banos' => 1,
                'cocina' => true,
                'nevera' => true,
                'muebles' => false,
                'otros_servicios' => ['WiFi', 'Lavandería'],
                'estado' => 'disponible'
            ]);
            
            $this->info('✅ Departamento creado exitosamente!');
            $this->info('🆔 ID: ' . $departamento->id);
            $this->info('📍 Dirección: ' . $departamento->direccion);
            $this->info('💰 Precio: $' . $departamento->precio);
            $this->info('🏠 Habitaciones: ' . $departamento->num_habitaciones);
            
            // Verificar que el departamento se guardó
            $verificacion = Departamento::find($departamento->id);
            if ($verificacion) {
                $this->info('✅ Departamento verificado en base de datos');
            } else {
                $this->error('❌ Error: Departamento no se encontró en base de datos');
            }
            
            return self::SUCCESS;
            
        } catch (\Exception $e) {
            $this->error('❌ Error al crear departamento: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}
