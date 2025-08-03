<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('departamentos', function (Blueprint $table) {
            $table->id();
            $table->foreignId('id_arrendador')->constrained('usuarios');
            $table->string('direccion');
            $table->text('descripcion')->nullable();
            $table->decimal('precio', 10, 2);
            $table->integer('num_habitaciones');
            $table->integer('num_banos');
            $table->boolean('cocina')->default(false);
            $table->boolean('nevera')->default(false);
            $table->boolean('muebles')->default(false);
            $table->json('otros_servicios')->nullable();
            $table->enum('estado', ['disponible', 'alquilado', 'no_disponible', 'mantenimiento', 'eliminado'])->default('disponible');
            $table->timestamps();
        });
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('departamentos');
    }
};
