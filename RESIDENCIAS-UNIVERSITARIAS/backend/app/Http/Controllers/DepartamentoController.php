<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Departamento;
use App\Models\Aplicacion;
use Illuminate\Support\Facades\Auth;

class DepartamentoController extends Controller
{
    // Listar departamentos disponibles para estudiantes (todos los disponibles)
    public function index()
    {
        $departamentos = Departamento::where('estado', 'disponible')->get();
        return response()->json($departamentos);
    }

    // Listar los departamentos del arrendador autenticado
    public function misDepartamentos(Request $request)
    {
        $user = $request->user();
        $departamentos = Departamento::where('id_arrendador', $user->getAttribute('id'))->get();
        return response()->json($departamentos);
    }

    // Crear un nuevo departamento (solo arrendador)
    public function store(Request $request)
    {
        $request->validate([
            'direccion' => 'required|string|max:255',
            'ciudad' => 'required|string|max:100',
            'descripcion' => 'nullable|string',
            'precio' => 'required|numeric|min:0',
            'num_habitaciones' => 'required|integer|min:1',
            'num_banos' => 'required|integer|min:1',
            'cocina' => 'required|boolean',
            'nevera' => 'required|boolean',
            'muebles' => 'required|boolean',
            'otros_servicios' => 'nullable|array',
        ]);

        $user = $request->user();

        $departamento = Departamento::create([
            'id_arrendador' => $user->getAttribute('id'),
            'direccion' => $request->input('direccion'),
            'ciudad' => $request->input('ciudad'),
            'descripcion' => $request->input('descripcion'),
            'precio' => $request->input('precio'),
            'num_habitaciones' => $request->input('num_habitaciones'),
            'num_banos' => $request->input('num_banos'),
            'cocina' => $request->input('cocina'),
            'nevera' => $request->input('nevera'),
            'muebles' => $request->input('muebles'),
            'otros_servicios' => $request->input('otros_servicios'),
            'estado' => 'disponible',
        ]);

        return response()->json($departamento, 201);
    }

    // Actualizar un departamento (solo el dueño)
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $departamento = Departamento::where('id', $id)
                                    ->where('id_arrendador', $user->getAttribute('id'))
                                    ->first();

        if (!$departamento) {
            return response()->json(['message' => 'No autorizado o departamento no encontrado'], 404);
        }

        $request->validate([
            'direccion' => 'sometimes|required|string|max:255',
            'descripcion' => 'nullable|string',
            'precio' => 'sometimes|required|numeric|min:0',
            'num_habitaciones' => 'sometimes|required|integer|min:1',
            'num_banos' => 'sometimes|required|integer|min:1',
            'cocina' => 'sometimes|required|boolean',
            'nevera' => 'sometimes|required|boolean',
            'muebles' => 'sometimes|required|boolean',
            'otros_servicios' => 'nullable|array',
            'estado' => 'sometimes|required|in:disponible,alquilado,no_disponible,mantenimiento,eliminado',
        ]);

        $departamento->update([
            'direccion' => $request->input('direccion') ?? $departamento->getAttribute('direccion'),
            'descripcion' => $request->input('descripcion') ?? $departamento->getAttribute('descripcion'),
            'precio' => $request->input('precio') ?? $departamento->getAttribute('precio'),
            'num_habitaciones' => $request->input('num_habitaciones') ?? $departamento->getAttribute('num_habitaciones'),
            'num_banos' => $request->input('num_banos') ?? $departamento->getAttribute('num_banos'),
            'cocina' => $request->input('cocina') ?? $departamento->getAttribute('cocina'),
            'nevera' => $request->input('nevera') ?? $departamento->getAttribute('nevera'),
            'muebles' => $request->input('muebles') ?? $departamento->getAttribute('muebles'),
            'otros_servicios' => $request->input('otros_servicios') ? json_encode($request->input('otros_servicios')) : $departamento->getAttribute('otros_servicios'),
            'estado' => $request->input('estado') ?? $departamento->getAttribute('estado'),
        ]);

        return response()->json($departamento);
    }

    // Eliminar un departamento (solo el dueño)
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $departamento = Departamento::where('id', $id)
                                    ->where('id_arrendador', $user->getAttribute('id'))
                                    ->first();

        if (!$departamento) {
            return response()->json(['message' => 'No autorizado o departamento no encontrado'], 404);
        }

        // En lugar de eliminar, cambiar estado
        $departamento->update(['estado' => 'eliminado']);

        return response()->json(['message' => 'Departamento eliminado correctamente']);
    }

    // Obtener un departamento específico
    public function show($id)
    {
        $departamento = Departamento::where('id', $id)
                                    ->where('estado', 'disponible')
                                    ->first();

        if (!$departamento) {
            return response()->json(['message' => 'Departamento no encontrado'], 404);
        }

        return response()->json($departamento);
    }

    // Buscar departamentos con filtros (para estudiantes)
    public function buscar(Request $request)
    {
        $query = Departamento::where('estado', 'disponible');

        // Filtro por precio mínimo
        if ($request->has('precio_min')) {
            $query->where('precio', '>=', $request->input('precio_min'));
        }

        // Filtro por precio máximo
        if ($request->has('precio_max')) {
            $query->where('precio', '<=', $request->input('precio_max'));
        }

        // Filtro por número mínimo de habitaciones
        if ($request->has('num_habitaciones')) {
            $query->where('num_habitaciones', '>=', $request->input('num_habitaciones'));
        }

        // Filtro por número mínimo de baños
        if ($request->has('num_banos')) {
            $query->where('num_banos', '>=', $request->input('num_banos'));
        }

        // Filtro por cocina
        if ($request->has('cocina')) {
            $query->where('cocina', $request->input('cocina'));
        }

        // Filtro por nevera
        if ($request->has('nevera')) {
            $query->where('nevera', $request->input('nevera'));
        }

        // Filtro por muebles
        if ($request->has('muebles')) {
            $query->where('muebles', $request->input('muebles'));
        }

        // Filtro por dirección (búsqueda parcial)
        if ($request->has('direccion')) {
            $query->where('direccion', 'like', '%' . $request->input('direccion') . '%');
        }

        $departamentos = $query->orderBy('created_at', 'desc')->get();

        return response()->json($departamentos);
    }

    // Obtener estadísticas para el arrendador
    public function estadisticas(Request $request)
    {
        $user = $request->user();
        $total_departamentos = Departamento::where('id_arrendador', $user->getAttribute('id'))->count();
        $departamentos_disponibles = Departamento::where('id_arrendador', $user->getAttribute('id'))->where('estado', 'disponible')->count();
        $departamentos_alquilados = Departamento::where('id_arrendador', $user->getAttribute('id'))->where('estado', 'alquilado')->count();
        $departamentos_no_disponibles = Departamento::where('id_arrendador', $user->getAttribute('id'))->where('estado', 'no_disponible')->count();
        $departamentos_mantenimiento = Departamento::where('id_arrendador', $user->getAttribute('id'))->where('estado', 'mantenimiento')->count();
        
        $aplicaciones_pendientes = Aplicacion::whereHas('departamento', function($query) use ($user) {
            $query->where('id_arrendador', $user->getAttribute('id'));
        })->where('estado', 'pendiente')->count();

        $aplicaciones_totales = Aplicacion::whereHas('departamento', function($query) use ($user) {
            $query->where('id_arrendador', $user->getAttribute('id'));
        })->count();

        return response()->json([
            'total_departamentos' => $total_departamentos,
            'departamentos_disponibles' => $departamentos_disponibles,
            'departamentos_alquilados' => $departamentos_alquilados,
            'departamentos_no_disponibles' => $departamentos_no_disponibles,
            'departamentos_mantenimiento' => $departamentos_mantenimiento,
            'aplicaciones_pendientes' => $aplicaciones_pendientes,
            'aplicaciones_totales' => $aplicaciones_totales,
        ]);
    }

    // Cambiar estado de un departamento (activar/desactivar)
    public function cambiarEstado(Request $request, $id)
    {
        $user = $request->user();
        $departamento = Departamento::where('id', $id)
                                    ->where('id_arrendador', $user->getAttribute('id'))
                                    ->first();

        if (!$departamento) {
            return response()->json(['message' => 'No autorizado o departamento no encontrado'], 404);
        }

        $request->validate([
            'estado' => 'required|in:disponible,alquilado,no_disponible,mantenimiento',
        ]);

        $departamento->update([
            'estado' => $request->input('estado')
        ]);

        return response()->json([
            'message' => 'Estado del departamento actualizado exitosamente',
            'departamento' => $departamento
        ]);
    }

    // Método para administradores - Activar departamento
    public function activar($id)
    {
        $departamento = Departamento::findOrFail($id);
        
        $departamento->update(['estado' => 'disponible']);
        
        return response()->json([
            'message' => 'Departamento activado exitosamente',
            'departamento' => $departamento
        ]);
    }

    // Método para administradores - Aprobar departamento
    public function aprobar($id)
    {
        $departamento = Departamento::findOrFail($id);
        
        $departamento->update(['estado' => 'disponible']);
        
        return response()->json([
            'message' => 'Departamento aprobado exitosamente',
            'departamento' => $departamento
        ]);
    }

    // Método para administradores - Listar todos los departamentos
    public function indexAdmin()
    {
        $departamentos = Departamento::with('arrendador')->get();
        
        return response()->json($departamentos);
    }
}
