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
            'descripcion' => $request->input('descripcion'),
            'precio' => $request->input('precio'),
            'num_habitaciones' => $request->input('num_habitaciones'),
            'num_banos' => $request->input('num_banos'),
            'cocina' => $request->input('cocina'),
            'nevera' => $request->input('nevera'),
            'muebles' => $request->input('muebles'),
            'otros_servicios' => $request->input('otros_servicios') ? json_encode($request->input('otros_servicios')) : null,
            'estado' => 'disponible',
        ]);

        return response()->json($departamento, 201);
    }

    // Actualizar un departamento (solo el dueño)
    public function update(Request $request, $id)
    {
        $user = $request->user();
        $departamento = Departamento::where('id', $id)
                                    ->where('id_arrendador', $user->id)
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
            'estado' => 'sometimes|required|in:disponible,alquilado,eliminado',
        ]);

        $departamento->update([
            'direccion' => $request->direccion ?? $departamento->direccion,
            'descripcion' => $request->descripcion ?? $departamento->descripcion,
            'precio' => $request->precio ?? $departamento->precio,
            'num_habitaciones' => $request->num_habitaciones ?? $departamento->num_habitaciones,
            'num_banos' => $request->num_banos ?? $departamento->num_banos,
            'cocina' => $request->cocina ?? $departamento->cocina,
            'nevera' => $request->nevera ?? $departamento->nevera,
            'muebles' => $request->muebles ?? $departamento->muebles,
            'otros_servicios' => $request->otros_servicios ? json_encode($request->otros_servicios) : $departamento->otros_servicios,
            'estado' => $request->estado ?? $departamento->estado,
        ]);

        return response()->json($departamento);
    }

    // Eliminar (lógico) un departamento (solo el dueño)
    public function destroy(Request $request, $id)
    {
        $user = $request->user();
        $departamento = Departamento::where('id', $id)
                                    ->where('id_arrendador', $user->id)
                                    ->first();

        if (!$departamento) {
            return response()->json(['message' => 'No autorizado o departamento no encontrado'], 404);
        }

        // Eliminación lógica (cambia estado a 'eliminado')
        $departamento->estado = 'eliminado';
        $departamento->save();

        return response()->json(['message' => 'Departamento eliminado lógicamente']);
    }

    // Ver detalle completo de un departamento (público para estudiantes)
    public function show($id)
    {
        $departamento = Departamento::with('arrendador:id,nombre,email')
            ->where('id', $id)
            ->where('estado', 'disponible')
            ->first();

        if (!$departamento) {
            return response()->json(['message' => 'Departamento no encontrado o no disponible'], 404);
        }

        return response()->json($departamento);
    }

    // Buscar departamentos con filtros (para estudiantes)
    public function buscar(Request $request)
    {
        $query = Departamento::where('estado', 'disponible');

        // Filtros opcionales
        if ($request->has('precio_min')) {
            $query->where('precio', '>=', $request->precio_min);
        }

        if ($request->has('precio_max')) {
            $query->where('precio', '<=', $request->precio_max);
        }

        if ($request->has('num_habitaciones')) {
            $query->where('num_habitaciones', '>=', $request->num_habitaciones);
        }

        if ($request->has('num_banos')) {
            $query->where('num_banos', '>=', $request->num_banos);
        }

        if ($request->has('cocina')) {
            $query->where('cocina', $request->cocina);
        }

        if ($request->has('nevera')) {
            $query->where('nevera', $request->nevera);
        }

        if ($request->has('muebles')) {
            $query->where('muebles', $request->muebles);
        }

        if ($request->has('direccion')) {
            $query->where('direccion', 'LIKE', '%' . $request->direccion . '%');
        }

        $departamentos = $query->with('arrendador:id,nombre')->paginate(12);

        return response()->json($departamentos);
    }

    // Estadísticas para arrendador
    public function estadisticas(Request $request)
    {
        $user = $request->user();
        
        $totalDepartamentos = Departamento::where('id_arrendador', $user->id)->count();
        $disponibles = Departamento::where('id_arrendador', $user->id)->where('estado', 'disponible')->count();
        $alquilados = Departamento::where('id_arrendador', $user->id)->where('estado', 'alquilado')->count();
        
        $solicitudesPendientes = Aplicacion::whereHas('departamento', function($q) use ($user) {
            $q->where('id_arrendador', $user->id);
        })->where('estado', 'pendiente')->count();

        return response()->json([
            'total_departamentos' => $totalDepartamentos,
            'disponibles' => $disponibles,
            'alquilados' => $alquilados,
            'solicitudes_pendientes' => $solicitudesPendientes
        ]);
    }
}
