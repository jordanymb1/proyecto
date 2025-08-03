<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;
use Illuminate\Support\Facades\Http;

class TestArrendadorRoutes extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'test:arrendador-routes {email} {password}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test todas las rutas del arrendador';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        $password = $this->argument('password');
        
        $this->info('=== TEST RUTAS ARRENDADOR ===');
        
        try {
            // 1. Login y obtener token
            $this->info('1. Login...');
            $loginResponse = Http::acceptJson()->post('http://127.0.0.1:8000/api/login', [
                'email' => $email,
                'password' => $password
            ]);
            
            if (!$loginResponse->successful()) {
                $this->error('❌ Login falló: ' . $loginResponse->body());
                return self::FAILURE;
            }
            
            $token = $loginResponse->json()['access_token'];
            $this->info('✅ Login exitoso');
            
            // 2. Test ruta /user
            $this->info('2. Test /user...');
            $userResponse = Http::acceptJson()->withToken($token)->get('http://127.0.0.1:8000/api/user');
            if ($userResponse->successful()) {
                $userData = $userResponse->json();
                $this->info('✅ /user: ' . $userData['nombre'] . ' (' . $userData['rol'] . ')');
            } else {
                $this->error('❌ /user falló: ' . $userResponse->status() . ' - ' . $userResponse->body());
            }
            
            // 3. Test /mis-departamentos
            $this->info('3. Test /mis-departamentos...');
            $deptosResponse = Http::acceptJson()->withToken($token)->get('http://127.0.0.1:8000/api/mis-departamentos');
            if ($deptosResponse->successful()) {
                $deptos = $deptosResponse->json();
                $this->info('✅ /mis-departamentos: ' . count($deptos) . ' departamentos');
            } else {
                $this->error('❌ /mis-departamentos falló: ' . $deptosResponse->status() . ' - ' . $deptosResponse->body());
            }
            
            // 4. Test /aplicaciones-recibidas
            $this->info('4. Test /aplicaciones-recibidas...');
            $aplicacionesResponse = Http::acceptJson()->withToken($token)->get('http://127.0.0.1:8000/api/aplicaciones-recibidas');
            if ($aplicacionesResponse->successful()) {
                $aplicaciones = $aplicacionesResponse->json();
                $this->info('✅ /aplicaciones-recibidas: ' . count($aplicaciones) . ' aplicaciones');
            } else {
                $this->error('❌ /aplicaciones-recibidas falló: ' . $aplicacionesResponse->status() . ' - ' . $aplicacionesResponse->body());
            }
            
            // 5. Test crear departamento
            $this->info('5. Test POST /departamentos...');
            $nuevoDepartamento = [
                'direccion' => 'Test Route Street 789',
                'ciudad' => 'Test City Routes',
                'descripcion' => 'Departamento test desde rutas',
                'precio' => 850.00,
                'num_habitaciones' => 2,
                'num_banos' => 1,
                'cocina' => true,
                'nevera' => true,
                'muebles' => false,
                'otros_servicios' => ['WiFi', 'Parking'],
                'estado' => 'disponible'
            ];
            
            $createResponse = Http::acceptJson()->withToken($token)->post('http://127.0.0.1:8000/api/departamentos', $nuevoDepartamento);
            if ($createResponse->successful()) {
                $departamento = $createResponse->json();
                $this->info('✅ POST /departamentos: Departamento #' . $departamento['id'] . ' creado');
            } else {
                $this->error('❌ POST /departamentos falló: ' . $createResponse->status() . ' - ' . $createResponse->body());
            }
            
            $this->info('🎉 Test completado');
            return self::SUCCESS;
            
        } catch (\Exception $e) {
            $this->error('❌ Error: ' . $e->getMessage());
            return self::FAILURE;
        }
    }
}
