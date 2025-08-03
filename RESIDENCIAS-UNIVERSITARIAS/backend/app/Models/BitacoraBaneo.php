<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BitacoraBaneo extends Model
{
    use HasFactory;

    protected $table = 'bitacora_baneos';

    protected $fillable = [
        'id_usuario', 'motivo', 'fecha_inicio', 'fecha_fin', 'tipo', 'id_admin'
    ];

    protected $casts = [
        'fecha_inicio' => 'datetime',
        'fecha_fin' => 'datetime',
    ];

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_usuario');
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(Usuario::class, 'id_admin');
    }
}
