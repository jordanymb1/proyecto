<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Aplicacion;
use App\Models\Departamento;
use Illuminate\Support\Facades\Auth;

class DebugController extends Controller
{
    public function debugAplicaciones()
    {
        $userId = Auth::id();
        
        // 1. Aplicaciones sin filtros
        $todasAplicaciones = Aplicacion::where('usuario_id', $userId)->get();
        
        // 2. Aplicaciones con departamento (sin filtro de estado)
        $aplicacionesConDepartamento = Aplicacion::with('departamento')
            ->where('usuario_id', $userId)
            ->get();
        
        // 3. Departamentos eliminados
        $departamentosEliminados = Departamento::where('estado', 'eliminado')->get();
        
        // 4. Aplicaciones con filtro actual (departamentos activos)
        $aplicacionesFiltradas = Aplicacion::with(['departamento' => function($query) {
            $query->where('estado', '!=', 'eliminado');
        }])
            ->where('usuario_id', $userId)
            ->get()
            ->filter(function($aplicacion) {
                return $aplicacion->departamento !== null;
            })
            ->values();
        
        return response()->json([
            'user_id' => $userId,
            'total_aplicaciones' => $todasAplicaciones->count(),
            'todas_aplicaciones' => $todasAplicaciones,
            'aplicaciones_con_departamento' => $aplicacionesConDepartamento,
            'departamentos_eliminados_count' => $departamentosEliminados->count(),
            'aplicaciones_filtradas' => $aplicacionesFiltradas,
            'departamentos_eliminados' => $departamentosEliminados->pluck('id')
        ]);
    }
}
