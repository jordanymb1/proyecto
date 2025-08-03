<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreDepartamentoRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user() && $this->user()->getAttribute('rol') === 'arrendador';
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'direccion' => 'required|string|max:255|min:10',
            'descripcion' => 'nullable|string|max:1000',
            'precio' => 'required|numeric|min:100000|max:10000000',
            'num_habitaciones' => 'required|integer|min:1|max:10',
            'num_banos' => 'required|integer|min:1|max:5',
            'cocina' => 'required|boolean',
            'nevera' => 'required|boolean',
            'muebles' => 'required|boolean',
            'otros_servicios' => 'nullable|array|max:10',
            'otros_servicios.*' => 'string|max:50'
        ];
    }

    /**
     * Get custom messages for validator errors.
     */
    public function messages(): array
    {
        return [
            'direccion.required' => 'La dirección es obligatoria',
            'direccion.min' => 'La dirección debe tener al menos 10 caracteres',
            'precio.required' => 'El precio es obligatorio',
            'precio.min' => 'El precio mínimo es $100,000',
            'precio.max' => 'El precio máximo es $10,000,000',
            'num_habitaciones.required' => 'El número de habitaciones es obligatorio',
            'num_habitaciones.min' => 'Debe tener al menos 1 habitación',
            'num_habitaciones.max' => 'Máximo 10 habitaciones',
            'num_banos.required' => 'El número de baños es obligatorio',
            'num_banos.min' => 'Debe tener al menos 1 baño',
            'num_banos.max' => 'Máximo 5 baños',
        ];
    }
}
