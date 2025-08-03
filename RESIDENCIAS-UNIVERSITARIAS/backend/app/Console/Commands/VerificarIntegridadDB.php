<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;
use App\Models\Departamento;
use App\Models\Aplicacion;
use App\Models\Alquiler;
use App\Models\BitacoraBaneo;

class VerificarIntegridadDB extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'db:verificar-integridad';

    /**
     * The console command description.
     */
    protected $description = 'Verifica la integridad y consistencia de la base de datos';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('🔍 Verificando integridad de la base de datos...');
        $errores = 0;

        // Verificar usuarios
        $this->info("\n📊 Verificando usuarios...");
        $totalUsuarios = Usuario::count();
        $usuariosActivos = Usuario::where('estado', 'activo')->count();
        $usuariosBaneados = Usuario::whereIn('estado', ['betado_temporal', 'betado_permanente'])->count();
        
        $this->line("Total usuarios: {$totalUsuarios}");
        $this->line("Usuarios activos: {$usuariosActivos}");
        $this->line("Usuarios baneados: {$usuariosBaneados}");

        // Verificar departamentos
        $this->info("\n🏠 Verificando departamentos...");
        $totalDepartamentos = Departamento::count();
        $departamentosDisponibles = Departamento::where('estado', 'disponible')->count();
        $departamentosAlquilados = Departamento::where('estado', 'alquilado')->count();
        
        $this->line("Total departamentos: {$totalDepartamentos}");
        $this->line("Disponibles: {$departamentosDisponibles}");
        $this->line("Alquilados: {$departamentosAlquilados}");

        // Verificar aplicaciones huérfanas
        $this->info("\n📝 Verificando aplicaciones...");
        $aplicacionesHuerfanas = Aplicacion::whereDoesntHave('usuario')->orWhereDoesntHave('departamento')->count();
        if ($aplicacionesHuerfanas > 0) {
            $this->error("❌ Encontradas {$aplicacionesHuerfanas} aplicaciones huérfanas");
            $errores++;
        } else {
            $this->info("✅ Todas las aplicaciones tienen usuarios y departamentos válidos");
        }

        // Verificar alquileres huérfanos
        $this->info("\n📋 Verificando alquileres...");
        $alquileresHuerfanos = Alquiler::whereDoesntHave('estudiante')->orWhereDoesntHave('departamento')->count();
        if ($alquileresHuerfanos > 0) {
            $this->error("❌ Encontrados {$alquileresHuerfanos} alquileres huérfanos");
            $errores++;
        } else {
            $this->info("✅ Todos los alquileres tienen estudiantes y departamentos válidos");
        }

        // Verificar baneos sin usuario
        $this->info("\n🚫 Verificando baneos...");
        $baneosHuerfanos = BitacoraBaneo::whereDoesntHave('usuario')->orWhereDoesntHave('admin')->count();
        if ($baneosHuerfanos > 0) {
            $this->error("❌ Encontrados {$baneosHuerfanos} baneos huérfanos");
            $errores++;
        } else {
            $this->info("✅ Todos los baneos tienen usuarios y administradores válidos");
        }

        // Verificar inconsistencias de estado
        $this->info("\n🔄 Verificando inconsistencias de estado...");
        $departamentosConAlquilerActivo = Departamento::where('estado', 'disponible')
            ->whereHas('alquileres', function($q) {
                $q->where('estado', 'activo');
            })->count();
        
        if ($departamentosConAlquilerActivo > 0) {
            $this->error("❌ Encontrados {$departamentosConAlquilerActivo} departamentos disponibles con alquileres activos");
            $errores++;
        } else {
            $this->info("✅ Estados de departamentos y alquileres consistentes");
        }

        // Resumen final
        $this->info("\n" . str_repeat('=', 50));
        if ($errores === 0) {
            $this->info("✅ Base de datos íntegra - No se encontraron errores");
            return 0;
        } else {
            $this->error("❌ Se encontraron {$errores} problemas de integridad");
            return 1;
        }
    }
}
