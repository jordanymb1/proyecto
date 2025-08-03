<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Departamento extends Model
{
    use HasFactory;

    protected $table = 'departamentos';

    protected $fillable = [
        'id_arrendador', 'direccion', 'ciudad', 'descripcion', 'precio', 'num_habitaciones', 'num_banos',
        'cocina', 'nevera', 'muebles', 'otros_servicios', 'estado'
    ];

    protected $casts = [
        'cocina' => 'boolean',
        'nevera' => 'boolean',
        'muebles' => 'boolean',
        'otros_servicios' => 'array',
        'precio' => 'decimal:2',
    ];

    // Un departamento pertenece a un arrendador
    public function arrendador(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_arrendador');
    }

    // Un departamento tiene muchas aplicaciones
    public function aplicaciones(): HasMany
    {
        return $this->hasMany(Aplicacion::class, 'departamento_id');
    }

    // Un departamento tiene muchos alquileres
    public function alquileres(): HasMany
    {
        return $this->hasMany(Alquiler::class, 'id_departamento');
    }

    // Scopes
    public function scopeDisponibles($query)
    {
        return $query->where('estado', 'disponible');
    }

    public function scopeAlquilados($query)
    {
        return $query->where('estado', 'alquilado');
    }

    public function scopeNoDisponibles($query)
    {
        return $query->where('estado', 'no_disponible');
    }

    public function scopeEnMantenimiento($query)
    {
        return $query->where('estado', 'mantenimiento');
    }

    public function scopePorPrecio($query, $min = null, $max = null)
    {
        if ($min) {
            $query->where('precio', '>=', $min);
        }
        if ($max) {
            $query->where('precio', '<=', $max);
        }
        return $query;
    }

    // Accessors
    public function getPrecioFormateadoAttribute()
    {
        return '$' . number_format((float)$this->precio, 0, ',', '.');
    }

    public function getServiciosListaAttribute()
    {
        $servicios = [];
        if ($this->cocina) $servicios[] = 'Cocina';
        if ($this->nevera) $servicios[] = 'Nevera';
        if ($this->muebles) $servicios[] = 'Amoblado';
        
        if ($this->otros_servicios) {
            $servicios = array_merge($servicios, $this->otros_servicios);
        }
        
        return $servicios;
    }
}
