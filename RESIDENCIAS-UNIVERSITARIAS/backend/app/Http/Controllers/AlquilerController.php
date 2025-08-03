<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Alquiler;
use App\Models\Aplicacion;
use App\Models\Departamento;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class AlquilerController extends Controller
{
    // Crear contrato de alquiler (arrendador acepta solicitud)
    public function store(Request $request)
    {
        $request->validate([
            'aplicacion_id' => 'required|exists:aplicaciones,id',
            'fecha_inicio' => 'required|date|after_or_equal:today',
            'fecha_fin' => 'required|date|after:fecha_inicio',
        ]);

        $aplicacion = Aplicacion::with(['departamento', 'usuario'])->findOrFail($request->input('aplicacion_id'));
        
        // Verificar que el usuario sea el dueño del departamento
        if ($aplicacion->departamento->id_arrendador !== Auth::id()) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        // Verificar que la aplicación esté aceptada
        if ($aplicacion->getAttribute('estado') !== 'aceptada') {
            return response()->json(['message' => 'La solicitud debe estar aceptada'], 400);
        }

        // Verificar que no exista ya un alquiler activo
        $alquilerExistente = Alquiler::where('id_departamento', $aplicacion->departamento->id)
            ->where('estado', 'activo')
            ->first();

        if ($alquilerExistente) {
            return response()->json(['message' => 'Ya existe un contrato activo para este departamento'], 400);
        }

        $alquiler = Alquiler::create([
            'id_estudiante' => $aplicacion->usuario->id,
            'id_departamento' => $aplicacion->departamento->id,
            'fecha_inicio' => $request->input('fecha_inicio'),
            'fecha_fin' => $request->input('fecha_fin'),
            'estado' => 'activo'
        ]);

        // Marcar departamento como alquilado
        $aplicacion->departamento->estado = 'alquilado';
        $aplicacion->departamento->save();

        return response()->json([
            'message' => 'Contrato de alquiler creado correctamente',
            'alquiler' => $alquiler->load(['estudiante:id,nombre,email', 'departamento'])
        ], 201);
    }

    // Ver alquileres del arrendador
    public function misAlquileres()
    {
        $user = Auth::user();
        
        $alquileres = Alquiler::with(['estudiante:id,nombre,email', 'departamento'])
            ->whereHas('departamento', function($q) use ($user) {
                $q->where('id_arrendador', $user->getAttribute('id'));
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($alquileres);
    }

    // Ver alquileres del estudiante
    public function misContratos()
    {
        $alquileres = Alquiler::with(['departamento', 'departamento.arrendador:id,nombre,email'])
            ->where('id_estudiante', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($alquileres);
    }

    // Finalizar contrato
    public function finalizar(Request $request, $id)
    {
        $user = Auth::user();
        $alquiler = Alquiler::with('departamento')->findOrFail($id);

        // Verificar autorización (arrendador o estudiante)
        $esArrendador = $alquiler->departamento->id_arrendador === $user->getAttribute('id');
        $esEstudiante = $alquiler->getAttribute('id_estudiante') === $user->getAttribute('id');

        if (!$esArrendador && !$esEstudiante) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        if ($alquiler->getAttribute('estado') !== 'activo') {
            return response()->json(['message' => 'El contrato no está activo'], 400);
        }

        $alquiler->estado = 'finalizado';
        $alquiler->save();

        // Marcar departamento como disponible
        $alquiler->departamento->estado = 'disponible';
        $alquiler->departamento->save();

        return response()->json(['message' => 'Contrato finalizado correctamente']);
    }

    // Estadísticas de alquileres para arrendador
    public function estadisticas()
    {
        $user = Auth::user();
        
        $totalAlquileres = Alquiler::whereHas('departamento', function($q) use ($user) {
            $q->where('id_arrendador', $user->getAttribute('id'));
        })->count();
        
        $activos = Alquiler::whereHas('departamento', function($q) use ($user) {
            $q->where('id_arrendador', $user->getAttribute('id'));
        })->where('estado', 'activo')->count();
        
        $finalizados = Alquiler::whereHas('departamento', function($q) use ($user) {
            $q->where('id_arrendador', $user->getAttribute('id'));
        })->where('estado', 'finalizado')->count();

        $ingresosMensuales = Alquiler::whereHas('departamento', function($q) use ($user) {
            $q->where('id_arrendador', $user->getAttribute('id'));
        })
        ->where('estado', 'activo')
        ->with('departamento:id,precio')
        ->get()
        ->sum('departamento.precio');

        return response()->json([
            'total_alquileres' => $totalAlquileres,
            'activos' => $activos,
            'finalizados' => $finalizados,
            'ingresos_mensuales_estimados' => $ingresosMensuales
        ]);
    }
}
