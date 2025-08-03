<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Aplicacion;
use Illuminate\Support\Facades\Auth;

class AplicacionController extends Controller
{
    // Enviar solicitud a un departamento
    public function store(Request $request)
    {
        $request->validate([
            'departamento_id' => 'required|exists:departamentos,id',
            'mensaje' => 'nullable|string|max:1000',
        ]);

        // Verificar que el departamento no haya sido eliminado
        $departamento = \App\Models\Departamento::find($request->input('departamento_id'));
        if (!$departamento || $departamento->estado === 'eliminado') {
            return response()->json(['message' => 'El departamento no está disponible.'], 422);
        }

        // Evitar solicitudes duplicadas
        $existe = Aplicacion::where('usuario_id', Auth::id())
            ->where('departamento_id', $request->input('departamento_id'))
            ->whereIn('estado', ['pendiente', 'aprobada'])
            ->first();

        if ($existe) {
            return response()->json(['message' => 'Ya has aplicado a este departamento.'], 422);
        }

        $aplicacion = Aplicacion::create([
            'usuario_id' => Auth::id(),
            'departamento_id' => $request->input('departamento_id'),
            'estado' => 'pendiente',
            'mensaje' => $request->input('mensaje'),
            'fecha_aplicacion' => now(),
        ]);

        return response()->json(['message' => 'Aplicación enviada exitosamente.', 'aplicacion' => $aplicacion], 201);
    }

    // Ver mis solicitudes
    public function misAplicaciones()
    {
        $aplicaciones = Aplicacion::with('departamento')
            ->where('usuario_id', Auth::id())
            ->get()
            ->filter(function($aplicacion) {
                // Siempre mostrar aplicaciones aceptadas, incluso si el departamento fue eliminado
                if ($aplicacion->estado === 'aceptada') {
                    return true;
                }
                
                // Para otras aplicaciones, solo mostrar si el departamento está activo
                return $aplicacion->departamento && $aplicacion->departamento->estado !== 'eliminado';
            })
            ->values(); // Reindexar el array

        return response()->json($aplicaciones);
    }

    public function aplicacionesRecibidas()
    {
        // Solo obtener departamentos que NO han sido eliminados
        $departamentos = Auth::user()->departamentos()
            ->where('estado', '!=', 'eliminado')
            ->pluck('id');
            
        $aplicaciones = Aplicacion::with(['usuario', 'departamento' => function($query) {
            $query->where('estado', '!=', 'eliminado');
        }])
            ->whereIn('departamento_id', $departamentos)
            ->get()
            ->filter(function($aplicacion) {
                // Filtrar aplicaciones donde el departamento aún existe
                return $aplicacion->departamento !== null;
            })
            ->values(); // Reindexar el array

        return response()->json($aplicaciones);
    }

    public function actualizarEstado(Request $request, $id)
    {
        $request->validate([
            'estado' => 'required|in:aceptada,rechazada'
        ]);

        $aplicacion = Aplicacion::findOrFail($id);

        if ($aplicacion->departamento->id_arrendador !== Auth::id()) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $aplicacion->estado = $request->input('estado');
        $aplicacion->save();

        return response()->json(['message' => 'Estado actualizado', 'aplicacion' => $aplicacion]);
    }

    // Cancelar una solicitud (solo estudiante)
    public function cancelar(Request $request, $id)
    {
        $aplicacion = Aplicacion::where('id', $id)
            ->where('usuario_id', Auth::id())
            ->where('estado', 'pendiente')
            ->first();

        if (!$aplicacion) {
            return response()->json(['message' => 'Solicitud no encontrada o no se puede cancelar'], 404);
        }

        $aplicacion->estado = 'cancelada';
        $aplicacion->fecha_cancelacion = now();
        $aplicacion->save();

        return response()->json(['message' => 'Solicitud cancelada correctamente']);
    }

    // Historial completo de aplicaciones del estudiante
    public function historial()
    {
        $aplicaciones = Aplicacion::with(['departamento', 'departamento.arrendador:id,nombre'])
            ->where('usuario_id', Auth::id())
            ->orderBy('created_at', 'desc')
            ->get()
            ->filter(function($aplicacion) {
                // Siempre mostrar aplicaciones aceptadas, incluso si el departamento fue eliminado
                if ($aplicacion->estado === 'aceptada') {
                    return true;
                }
                
                // Para otras aplicaciones, solo mostrar si el departamento está activo
                return $aplicacion->departamento && $aplicacion->departamento->estado !== 'eliminado';
            })
            ->values(); // Reindexar el array

        return response()->json($aplicaciones);
    }

    // Actualizar estado con más detalles
    public function actualizarEstadoDetallado(Request $request, $id)
    {
        $request->validate([
            'estado' => 'required|in:aceptada,rechazada',
            'comentario' => 'nullable|string|max:500'
        ]);

        $aplicacion = Aplicacion::with('departamento')->findOrFail($id);

        // Verificar que el usuario sea el dueño del departamento
        if ($aplicacion->departamento->id_arrendador !== Auth::id()) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        // Solo actualizar si está pendiente
        if ($aplicacion->getAttribute('estado') !== 'pendiente') {
            return response()->json(['message' => 'Esta solicitud ya fue procesada'], 400);
        }

        $aplicacion->estado = $request->input('estado');
        
        if ($request->input('estado') === 'aceptada') {
            $aplicacion->fecha_aceptacion = now();
            // Si se acepta, marcar departamento como alquilado
            $aplicacion->departamento->estado = 'alquilado';
            $aplicacion->departamento->save();
        }

        $aplicacion->save();

        return response()->json([
            'message' => 'Estado actualizado correctamente',
            'aplicacion' => $aplicacion
        ]);
    }
}
