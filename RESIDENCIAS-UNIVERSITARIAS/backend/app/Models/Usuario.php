<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * @property string $nombre
 * @property string $email
 * @property string $password
 * @property string $rol
 * @property string $estado
 * @property \DateTime|null $fecha_ban
 * @property \DateTime|null $fecha_fin_ban
 */
class Usuario extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'usuarios';

    protected $fillable = [
        'nombre',
        'email',
        'password',
        'rol',
        'estado',
        'fecha_ban',
        'fecha_fin_ban',
        'foto_perfil'
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'fecha_ban' => 'datetime',
        'fecha_fin_ban' => 'datetime',
    ];

    /**
     * Relaciones
     */
    public function departamentos()
    {
        return $this->hasMany(Departamento::class, 'id_arrendador');
    }

    public function aplicaciones()
    {
        return $this->hasMany(Aplicacion::class, 'usuario_id');
    }

    public function alquileres()
    {
        return $this->hasMany(Alquiler::class, 'id_estudiante');
    }

    public function baneosRealizados()
    {
        return $this->hasMany(BitacoraBaneo::class, 'id_admin');
    }

    public function baneosRecibidos()
    {
        return $this->hasMany(BitacoraBaneo::class, 'id_usuario');
    }

    // Scopes
    public function scopeActivos($query)
    {
        return $query->where('estado', 'activo');
    }

    public function scopeBaneados($query)
    {
        return $query->whereIn('estado', ['betado_temporal', 'betado_permanente']);
    }

    public function scopeEstudiantes($query)
    {
        return $query->where('rol', 'estudiante');
    }

    public function scopeArrendadores($query)
    {
        return $query->where('rol', 'arrendador');
    }

    // Accessors
    public function getEstaBaneadoAttribute()
    {
        return in_array($this->estado, ['betado_temporal', 'betado_permanente']);
    }

    public function getBanExpiradoAttribute()
    {
        if ($this->estado === 'betado_temporal' && $this->fecha_fin_ban) {
            return now()->greaterThan($this->fecha_fin_ban);
        }
        return false;
    }
}
