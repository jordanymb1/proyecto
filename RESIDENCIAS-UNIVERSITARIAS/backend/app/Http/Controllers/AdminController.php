<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Usuario;
use App\Models\Departamento;
use App\Models\Aplicacion;
use App\Models\Alquiler;
use App\Models\BitacoraBaneo;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class AdminController extends Controller
{
    // Listar todos los usuarios
    public function usuarios(Request $request)
    {
        $query = Usuario::query();

        // Filtros opcionales
        if ($request->has('rol')) {
            $query->where('rol', $request->input('rol'));
        }

        if ($request->has('estado')) {
            $query->where('estado', $request->input('estado'));
        }

        if ($request->has('buscar')) {
            $buscar = $request->input('buscar');
            $query->where(function($q) use ($buscar) {
                $q->where('nombre', 'LIKE', "%{$buscar}%")
                  ->orWhere('email', 'LIKE', "%{$buscar}%");
            });
        }

        $usuarios = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json($usuarios);
    }

    // Banear usuario
    public function banearUsuario(Request $request, $id)
    {
        $request->validate([
            'motivo' => 'required|string|max:500',
            'tipo' => 'required|in:temporal,permanente',
            'fecha_fin' => 'nullable|date|after:now'
        ]);

        $usuario = Usuario::findOrFail($id);
        
        if ($usuario->rol === 'administrador') {
            return response()->json(['message' => 'No se puede banear a un administrador'], 400);
        }

        // Actualizar estado del usuario
        $usuario->estado = $request->input('tipo') === 'temporal' ? 'betado_temporal' : 'betado_permanente';
        $usuario->fecha_ban = now();
        $usuario->fecha_fin_ban = $request->input('tipo') === 'temporal' ? $request->input('fecha_fin') : null;
        $usuario->save();

        // Registrar en bitácora
        BitacoraBaneo::create([
            'id_usuario' => $usuario->getAttribute('id'),
            'motivo' => $request->input('motivo'),
            'fecha_inicio' => now(),
            'fecha_fin' => $request->input('tipo') === 'temporal' ? $request->input('fecha_fin') : null,
            'tipo' => $request->input('tipo'),
            'id_admin' => Auth::id()
        ]);

        return response()->json(['message' => 'Usuario baneado correctamente']);
    }

    // Desbanear usuario
    public function desbanearUsuario($id)
    {
        $usuario = Usuario::findOrFail($id);
        
        if (!in_array($usuario->estado, ['betado_temporal', 'betado_permanente'])) {
            return response()->json(['message' => 'El usuario no está baneado'], 400);
        }

        $usuario->estado = 'activo';
        $usuario->fecha_ban = null;
        $usuario->fecha_fin_ban = null;
        $usuario->save();

        return response()->json(['message' => 'Usuario desbaneado correctamente']);
    }

    // Estadísticas generales del sistema
    public function estadisticasGenerales()
    {
        $totalUsuarios = Usuario::count();
        $estudiantes = Usuario::where('rol', 'estudiante')->count();
        $arrendadores = Usuario::where('rol', 'arrendador')->count();
        $administradores = Usuario::where('rol', 'administrador')->count();
        
        $usuariosActivos = Usuario::where('estado', 'activo')->count();
        $usuariosBaneados = Usuario::whereIn('estado', ['betado_temporal', 'betado_permanente'])->count();
        
        $totalDepartamentos = Departamento::count();
        $departamentosDisponibles = Departamento::where('estado', 'disponible')->count();
        $departamentosAlquilados = Departamento::where('estado', 'alquilado')->count();
        
        $totalAplicaciones = Aplicacion::count();
        $aplicacionesPendientes = Aplicacion::where('estado', 'pendiente')->count();
        $aplicacionesAceptadas = Aplicacion::where('estado', 'aceptada')->count();
        
        $totalAlquileres = Alquiler::count();
        $alquileresActivos = Alquiler::where('estado', 'activo')->count();

        // Usuarios registrados en los últimos 30 días
        $nuevosUsuarios = Usuario::where('created_at', '>=', Carbon::now()->subDays(30))->count();

        return response()->json([
            'usuarios' => [
                'total' => $totalUsuarios,
                'estudiantes' => $estudiantes,
                'arrendadores' => $arrendadores,
                'administradores' => $administradores,
                'activos' => $usuariosActivos,
                'baneados' => $usuariosBaneados,
                'nuevos_mes' => $nuevosUsuarios
            ],
            'departamentos' => [
                'total' => $totalDepartamentos,
                'disponibles' => $departamentosDisponibles,
                'alquilados' => $departamentosAlquilados
            ],
            'aplicaciones' => [
                'total' => $totalAplicaciones,
                'pendientes' => $aplicacionesPendientes,
                'aceptadas' => $aplicacionesAceptadas
            ],
            'alquileres' => [
                'total' => $totalAlquileres,
                'activos' => $alquileresActivos
            ]
        ]);
    }

    // Ver bitácora de baneos
    public function bitacoraBaneos()
    {
        $baneos = BitacoraBaneo::with(['usuario:id,nombre,email', 'admin:id,nombre'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return response()->json($baneos);
    }

    // Eliminar usuario completamente (solo admin)
    public function eliminarUsuario($id)
    {
        $usuario = Usuario::findOrFail($id);
        
        if ($usuario->rol === 'administrador') {
            return response()->json(['message' => 'No se puede eliminar a un administrador'], 400);
        }

        // Verificar que no tenga alquileres activos
        $tieneAlquileresActivos = Alquiler::where('id_estudiante', $usuario->getAttribute('id'))
            ->where('estado', 'activo')
            ->exists();

        if ($tieneAlquileresActivos) {
            return response()->json(['message' => 'No se puede eliminar: el usuario tiene alquileres activos'], 400);
        }

        // Eliminar aplicaciones del usuario
        Aplicacion::where('usuario_id', $usuario->getAttribute('id'))->delete();
        
        // Marcar departamentos como eliminados si es arrendador
        if ($usuario->rol === 'arrendador') {
            Departamento::where('id_arrendador', $usuario->getAttribute('id'))
                ->update(['estado' => 'eliminado']);
        }

        $usuario->delete();

        return response()->json(['message' => 'Usuario eliminado correctamente']);
    }

    // Reportes mensuales
    public function reporteMensual(Request $request)
    {
        $mes = $request->get('mes', now()->format('Y-m'));
        $fechaInicio = Carbon::createFromFormat('Y-m', $mes)->startOfMonth();
        $fechaFin = Carbon::createFromFormat('Y-m', $mes)->endOfMonth();

        $nuevosUsuarios = Usuario::whereBetween('created_at', [$fechaInicio, $fechaFin])->count();
        $nuevosDepartamentos = Departamento::whereBetween('created_at', [$fechaInicio, $fechaFin])->count();
        $nuevasAplicaciones = Aplicacion::whereBetween('created_at', [$fechaInicio, $fechaFin])->count();
        $nuevosAlquileres = Alquiler::whereBetween('created_at', [$fechaInicio, $fechaFin])->count();

        return response()->json([
            'mes' => $mes,
            'nuevos_usuarios' => $nuevosUsuarios,
            'nuevos_departamentos' => $nuevosDepartamentos,
            'nuevas_aplicaciones' => $nuevasAplicaciones,
            'nuevos_alquileres' => $nuevosAlquileres
        ]);
    }
}
