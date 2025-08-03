<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Exception;

class TestDatabaseConnection extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'db:test-connection';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test database connection and show configuration';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('🔍 Verificando configuración de base de datos...');
        $this->newLine();

        // Mostrar configuración actual
        $this->table(['Configuración', 'Valor'], [
            ['DB_CONNECTION', config('database.default')],
            ['DB_HOST', config('database.connections.pgsql.host')],
            ['DB_PORT', config('database.connections.pgsql.port')],
            ['DB_DATABASE', config('database.connections.pgsql.database')],
            ['DB_USERNAME', config('database.connections.pgsql.username')],
            ['DB_PASSWORD', config('database.connections.pgsql.password') ? '***' : '(vacío)'],
        ]);

        $this->newLine();
        $this->info('🔗 Probando conexión...');

        try {
            // Probar conexión
            DB::connection()->getPdo();
            $this->info('✅ Conexión exitosa a la base de datos');

            // Verificar si existen tablas
            $tables = DB::select("SELECT tablename FROM pg_tables WHERE schemaname = 'public'");
            
            if (count($tables) > 0) {
                $this->info('📋 Tablas encontradas: ' . count($tables));
                foreach ($tables as $table) {
                    $this->line('  - ' . $table->tablename);
                }
            } else {
                $this->warn('⚠️  No se encontraron tablas. Ejecuta las migraciones con: php artisan migrate');
            }

        } catch (Exception $e) {
            $this->error('❌ Error de conexión: ' . $e->getMessage());
            $this->newLine();
            
            $this->warn('💡 Pasos para solucionar:');
            $this->line('1. Verifica que PostgreSQL esté ejecutándose');
            $this->line('2. Confirma las credenciales en el archivo .env');
            $this->line('3. Crea la base de datos si no existe:');
            $this->line('   psql -U postgres -c "CREATE DATABASE residencias;"');
            
            return self::FAILURE;
        }

        return self::SUCCESS;
    }
}
