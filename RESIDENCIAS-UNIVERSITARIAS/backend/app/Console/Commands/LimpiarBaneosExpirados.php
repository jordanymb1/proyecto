<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Usuario;
use Carbon\Carbon;

class LimpiarBaneosExpirados extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'usuarios:limpiar-baneos';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Reactiva usuarios con baneos temporales expirados';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Iniciando limpieza de baneos expirados...');

        $usuariosBaneados = Usuario::where('estado', 'betado_temporal')
            ->where('fecha_fin_ban', '<=', Carbon::now())
            ->get();

        if ($usuariosBaneados->isEmpty()) {
            $this->info('No hay baneos expirados para limpiar.');
            return 0;
        }

        $contadorReactivados = 0;

        foreach ($usuariosBaneados as $usuario) {
            $usuario->update([
                'estado' => 'activo',
                'fecha_ban' => null,
                'fecha_fin_ban' => null,
            ]);

            $contadorReactivados++;
            $this->line("✓ Usuario {$usuario->nombre} ({$usuario->email}) reactivado");
        }

        $this->info("✅ Se reactivaron {$contadorReactivados} usuarios con baneos expirados.");

        return 0;
    }
}
