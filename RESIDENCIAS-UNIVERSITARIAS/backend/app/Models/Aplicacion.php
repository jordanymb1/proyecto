<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Aplicacion extends Model
{
    use HasFactory;

    protected $table = 'aplicaciones';

    protected $fillable = [
        'usuario_id',
        'departamento_id',
        'estado',
        'mensaje',
        'fecha_aplicacion',
        'fecha_aceptacion',
        'fecha_cancelacion'
    ];

    protected $casts = [
        'fecha_aplicacion' => 'datetime',
        'fecha_aceptacion' => 'datetime',
        'fecha_cancelacion' => 'datetime',
    ];

    // Relación con el estudiante
    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'usuario_id');
    }

    // Relación con el departamento
    public function departamento(): BelongsTo
    {
        return $this->belongsTo(Departamento::class, 'departamento_id');
    }
}
