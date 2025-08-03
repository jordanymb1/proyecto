<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Agregar campo mensaje a aplicaciones si no existe
        if (!Schema::hasColumn('aplicaciones', 'mensaje')) {
            Schema::table('aplicaciones', function (Blueprint $table) {
                $table->text('mensaje')->nullable()->after('estado');
            });
        }

        // Actualizar enum de estados en departamentos
        Schema::table('departamentos', function (Blueprint $table) {
            // Eliminar la restricción actual y recrearla con los nuevos valores
            $table->dropColumn('estado');
        });

        Schema::table('departamentos', function (Blueprint $table) {
            $table->enum('estado', ['disponible', 'alquilado', 'no_disponible', 'mantenimiento', 'eliminado'])
                  ->default('disponible')
                  ->after('otros_servicios');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Revertir cambios
        Schema::table('departamentos', function (Blueprint $table) {
            $table->dropColumn('estado');
        });

        Schema::table('departamentos', function (Blueprint $table) {
            $table->enum('estado', ['disponible', 'alquilado', 'eliminado'])
                  ->default('disponible')
                  ->after('otros_servicios');
        });

        if (Schema::hasColumn('aplicaciones', 'mensaje')) {
            Schema::table('aplicaciones', function (Blueprint $table) {
                $table->dropColumn('mensaje');
            });
        }
    }
};
