<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\Usuario;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    // Registro (solo estudiante y arrendador)
    public function register(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:usuarios',
            'password' => 'required|string|min:6',
            'rol' => ['required', Rule::in(['estudiante', 'arrendador'])],
        ]);

        $usuario = Usuario::create([
            'nombre' => $request->input('nombre'),
            'email' => $request->input('email'),
            'password' => bcrypt($request->input('password')),
            'rol' => $request->input('rol'),
            'estado' => 'activo',
        ]);

        $token = $usuario->createToken('auth_token')->plainTextToken;

        return response()->json([
            'usuario' => $usuario,
            'access_token' => $token,
            'token_type' => 'Bearer',
        ], 201);
    }

        // Registro de administrador (solo para admins autenticados)
    public function registerAdmin(Request $request)
    {
        $user = $request->user();
        if (!$user || $user->getAttribute('rol') !== 'administrador') {
            return response()->json(['message' => 'No autorizado'], 403);
        }

        $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:usuarios',
            'password' => 'required|string|min:6',
        ]);

        $admin = Usuario::create([
            'nombre' => $request->input('nombre'),
            'email' => $request->input('email'),
            'password' => bcrypt($request->input('password')),
            'rol' => 'administrador',
            'estado' => 'activo',
        ]);

        return response()->json([
            'usuario' => $admin,
            'message' => 'Administrador creado correctamente',
        ], 201);
    }

    // Login
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        $usuario = Usuario::where('email', $request->input('email'))->first();

        if (!$usuario || !Hash::check($request->input('password'), $usuario->password)) {
            return response()->json(['message' => 'Credenciales incorrectas'], 401);
        }

        // Control de estado del usuario (mejora de seguridad)
        if ($usuario->estado === 'betado_temporal' || $usuario->estado === 'betado_permanente') {
            return response()->json(['message' => 'Usuario betado'], 403);
        }

        $token = $usuario->createToken('auth_token')->plainTextToken;

        return response()->json([
            'usuario' => $usuario,
            'access_token' => $token,
            'token_type' => 'Bearer',
        ]);
    }

    // Logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Sesión cerrada correctamente']);
    }

    // Obtener datos del usuario autenticado
    public function user(Request $request)
    {
        $user = $request->user();
        
        if (!$user) {
            return response()->json(['message' => 'No autenticado'], 401);
        }

        return response()->json($user);
    }
}
