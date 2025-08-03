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
        Schema::table('usuarios', function (Blueprint $table) {
            $table->string('foto_perfil')->nullable()->after('telefono');
            $table->text('biografia')->nullable()->after('foto_perfil');
            $table->string('universidad')->nullable()->after('biografia');
            $table->string('carrera')->nullable()->after('universidad');
            $table->json('configuraciones')->nullable()->after('carrera'); // Para tema, secciones ocultas, etc.
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('usuarios', function (Blueprint $table) {
            $table->dropColumn([
                'foto_perfil',
                'biografia',
                'universidad',
                'carrera',
                'configuraciones'
            ]);
        });
    }
};
