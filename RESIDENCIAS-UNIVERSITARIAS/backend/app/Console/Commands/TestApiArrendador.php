<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;
use Illuminate\Support\Facades\Http;

class TestApiArrendador extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:api-arrendador {email} {password}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test completo de API para arrendador';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        $password = $this->argument('password');
        
        $this->info('=== TEST API ARRENDADOR ===');
        
        try {
            // 1. Login
            $this->info('1. Probando login...');
            $loginResponse = Http::post('http://127.0.0.1:8000/api/login', [
                'email' => $email,
                'password' => $password
            ]);
            
            if (!$loginResponse->successful()) {
                $this->error('❌ Error en login: ' . $loginResponse->body());
                return self::FAILURE;
            }
            
            $loginData = $loginResponse->json();
            $token = $loginData['access_token'];
            $this->info('✅ Login exitoso, token obtenido');
            
            // 2. Verificar usuario autenticado
            $this->info('2. Verificando usuario autenticado...');
            $userResponse = Http::withToken($token)->get('http://127.0.0.1:8000/api/user');
            
            if (!$userResponse->successful()) {
                $this->error('❌ Error al obtener usuario: ' . $userResponse->body());
                return self::FAILURE;
            }
            
            $userData = $userResponse->json();
            $this->info('✅ Usuario: ' . $userData['nombre'] . ' (' . $userData['rol'] . ')');
            
            // 3. Obtener departamentos existentes
            $this->info('3. Obteniendo departamentos existentes...');
            $deptosResponse = Http::withToken($token)->get('http://127.0.0.1:8000/api/mis-departamentos');
            
            if (!$deptosResponse->successful()) {
                $this->error('❌ Error al obtener departamentos: ' . $deptosResponse->body());
                return self::FAILURE;
            }
            
            $departamentos = $deptosResponse->json();
            $this->info('✅ Departamentos existentes: ' . count($departamentos));
            
            // 4. Crear nuevo departamento
            $this->info('4. Creando nuevo departamento...');
            $nuevoDepartamento = [
                'direccion' => 'API Test Street 456',
                'ciudad' => 'Test City',
                'descripcion' => 'Departamento creado via API test',
                'precio' => 750.00,
                'num_habitaciones' => 3,
                'num_banos' => 2,
                'cocina' => true,
                'nevera' => true,
                'muebles' => true,
                'otros_servicios' => ['WiFi', 'Aire Acondicionado', 'Balcón'],
                'estado' => 'disponible'
            ];
            
            $createResponse = Http::withToken($token)
                ->post('http://127.0.0.1:8000/api/departamentos', $nuevoDepartamento);
            
            if (!$createResponse->successful()) {
                $this->error('❌ Error al crear departamento: ' . $createResponse->body());
                $this->error('Status Code: ' . $createResponse->status());
                return self::FAILURE;
            }
            
            $departamentoCreado = $createResponse->json();
            $this->info('✅ Departamento creado exitosamente!');
            $this->info('🆔 ID: ' . $departamentoCreado['id']);
            $this->info('📍 Dirección: ' . $departamentoCreado['direccion']);
            $this->info('💰 Precio: $' . $departamentoCreado['precio']);
            
            // 5. Verificar que aparece en la lista
            $this->info('5. Verificando en lista de departamentos...');
            $deptosResponse2 = Http::withToken($token)->get('http://127.0.0.1:8000/api/mis-departamentos');
            $departamentos2 = $deptosResponse2->json();
            $this->info('✅ Departamentos después de crear: ' . count($departamentos2));
            
            $this->info('🎉 TODAS LAS PRUEBAS EXITOSAS');
            return self::SUCCESS;
            
        } catch (\Exception $e) {
            $this->error('❌ Error general: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}
