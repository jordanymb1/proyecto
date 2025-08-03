<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Usuario>
 */
class UsuarioFactory extends Factory
{
    protected $model = \App\Models\Usuario::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'nombre' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => Hash::make('password123'),
            'rol' => fake()->randomElement(['estudiante', 'arrendador']),
            'estado' => 'activo',
        ];
    }

    /**
     * Estado para usuario estudiante
     */
    public function estudiante(): static
    {
        return $this->state(fn (array $attributes) => [
            'rol' => 'estudiante',
        ]);
    }

    /**
     * Estado para usuario arrendador
     */
    public function arrendador(): static
    {
        return $this->state(fn (array $attributes) => [
            'rol' => 'arrendador',
        ]);
    }

    /**
     * Estado para usuario administrador
     */
    public function administrador(): static
    {
        return $this->state(fn (array $attributes) => [
            'rol' => 'administrador',
        ]);
    }

    /**
     * Estado para usuario baneado
     */
    public function baneado(): static
    {
        return $this->state(fn (array $attributes) => [
            'estado' => 'betado_temporal',
            'fecha_ban' => now(),
            'fecha_fin_ban' => now()->addDays(7),
        ]);
    }
}
