<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Departamento;

class EstadoDepartamentoMiddleware
{
    /**
     * Valida que solo se puedan aplicar a departamentos disponibles
     */
    public function handle(Request $request, Closure $next)
    {
        $departamentoId = $request->route('departamento_id') ?? $request->input('departamento_id');
        
        if ($departamentoId) {
            $departamento = Departamento::find($departamentoId);
            
            if (!$departamento || $departamento->getAttribute('estado') !== 'disponible') {
                return response()->json([
                    'message' => 'El departamento no está disponible para aplicaciones'
                ], 400);
            }
        }

        return $next($request);
    }
}
