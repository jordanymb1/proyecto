<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use App\Models\Usuario;

class RolMiddleware
{
    /**
     * Maneja el acceso solo para usuarios con rol autorizado.
     * Uso: 'rol:administrador' o 'rol:arrendador,estudiante'
     */
    public function handle(Request $request, Closure $next, ...$roles)
    {
        /** @var Usuario $user */
        $user = $request->user();

        if (!$user || !in_array($user->rol, $roles)) {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        return $next($request);
    }
}
