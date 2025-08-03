<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DepartamentoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->getAttribute('id'),
            'direccion' => $this->getAttribute('direccion'),
            'descripcion' => $this->getAttribute('descripcion'),
            'precio' => $this->getAttribute('precio'),
            'precio_formateado' => number_format($this->getAttribute('precio'), 2),
            'num_habitaciones' => $this->getAttribute('num_habitaciones'),
            'num_banos' => $this->getAttribute('num_banos'),
            'cocina' => $this->getAttribute('cocina'),
            'nevera' => $this->getAttribute('nevera'),
            'muebles' => $this->getAttribute('muebles'),
            'otros_servicios' => $this->getAttribute('otros_servicios'),
            'servicios_lista' => $this->getAttribute('otros_servicios') ? json_decode($this->getAttribute('otros_servicios'), true) : [],
            'estado' => $this->getAttribute('estado'),
            'arrendador' => $this->when($this->relationLoaded('arrendador'), [
                'id' => $this->getRelation('arrendador')?->getAttribute('id'),
                'nombre' => $this->getRelation('arrendador')?->getAttribute('nombre'),
            ]),
            'created_at' => $this->getAttribute('created_at'),
            'updated_at' => $this->getAttribute('updated_at'),
        ];
    }
}
