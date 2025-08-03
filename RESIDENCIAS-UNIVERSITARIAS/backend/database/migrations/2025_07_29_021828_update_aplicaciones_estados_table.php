<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('aplicaciones', function (Blueprint $table) {
            // Modificar el enum para incluir el nuevo estado
            $table->dropColumn('estado');
        });
        
        Schema::table('aplicaciones', function (Blueprint $table) {
            $table->enum('estado', ['pendiente', 'aceptada', 'rechazada', 'cancelada', 'departamento_eliminado'])
                  ->default('pendiente');
        });
        
        // Actualizar aplicaciones existentes que tengan departamentos eliminados
        DB::statement("
            UPDATE aplicaciones 
            SET estado = 'departamento_eliminado' 
            WHERE departamento_id IN (
                SELECT id FROM departamentos WHERE estado = 'eliminado'
            ) AND estado IN ('pendiente', 'aceptada')
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('aplicaciones', function (Blueprint $table) {
            $table->dropColumn('estado');
        });
        
        Schema::table('aplicaciones', function (Blueprint $table) {
            $table->enum('estado', ['pendiente', 'aceptada', 'rechazada', 'cancelada'])
                  ->default('pendiente');
        });
    }
};
