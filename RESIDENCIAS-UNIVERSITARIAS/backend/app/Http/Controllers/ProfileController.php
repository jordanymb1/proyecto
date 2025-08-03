<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules\Password;

class ProfileController extends Controller
{
    // Obtener perfil del usuario
    public function show()
    {
        $user = Auth::user();
        return response()->json([
            'user' => $user
        ]);
    }

    // Actualizar información del perfil
    public function update(Request $request)
    {
        $user = Auth::user();
        
        $request->validate([
            'nombre' => 'required|string|max:255',
            'email' => 'required|email|unique:usuarios,email,' . $user->id,
        ]);

        $user->update([
            'nombre' => $request->nombre,
            'email' => $request->email,
        ]);

        return response()->json([
            'message' => 'Perfil actualizado exitosamente',
            'user' => $user->fresh()
        ]);
    }

    // Método alternativo: actualizar perfil completo con foto opcional
    public function updateComplete(Request $request)
    {
        try {
            // Debug simple y claro
            $debugLog = "=== INICIO updateComplete ===\n";
            $debugLog .= "Datos recibidos: " . print_r($request->all(), true) . "\n";
            $debugLog .= "Archivos recibidos: " . print_r($request->allFiles(), true) . "\n";
            $debugLog .= "HasFile photo: " . ($request->hasFile('photo') ? 'SI' : 'NO') . "\n";
            file_put_contents(public_path('debug.txt'), $debugLog);
            
            \Log::info('=== INICIO updateComplete ===');
            \Log::info('Request data:', $request->all());
            \Log::info('Request files:', $request->allFiles());
            
            $user = Auth::user();
            \Log::info('Usuario autenticado:', ['id' => $user->id, 'email' => $user->email]);
            
            // Validar datos básicos (sin foto primero)
            $basicValidation = $request->validate([
                'nombre' => 'required|string|max:255',
                'email' => 'required|email|unique:usuarios,email,' . $user->id,
            ]);
            
            \Log::info('Datos básicos validados exitosamente:', $basicValidation);

            // Actualizar información básica
            $updateData = [
                'nombre' => $request->nombre,
                'email' => $request->email,
            ];
            
            \Log::info('Actualizando datos básicos:', $updateData);
            $user->update($updateData);
            \Log::info('Datos básicos actualizados');

            $photoUrl = null;

            // Si hay foto, procesarla con validación manual
            if ($request->hasFile('photo')) {
                \Log::info('Procesando archivo de foto...');
                
                $file = $request->file('photo');
                \Log::info('Información del archivo:', [
                    'original_name' => $file->getClientOriginalName(),
                    'mime_type' => $file->getMimeType(),
                    'client_mime_type' => $file->getClientMimeType(),
                    'size' => $file->getSize(),
                    'is_valid' => $file->isValid(),
                    'error' => $file->getError(),
                    'extension' => $file->getClientOriginalExtension(),
                    'real_path' => $file->getRealPath()
                ]);

                // Validación manual más permisiva
                $allowedExtensions = ['jpeg', 'jpg', 'png', 'gif', 'webp'];
                $maxSize = 2 * 1024 * 1024; // 2MB
                
                $fileExtension = strtolower($file->getClientOriginalExtension());
                $fileSize = $file->getSize();
                
                \Log::info('Validación manual:', [
                    'extension_detected' => $fileExtension,
                    'size_detected' => $fileSize,
                    'extension_allowed' => in_array($fileExtension, $allowedExtensions),
                    'size_allowed' => $fileSize <= $maxSize
                ]);

                // Validar extensión
                if (!in_array($fileExtension, $allowedExtensions)) {
                    throw new \Exception("Tipo de archivo no permitido. Solo se permiten: " . implode(', ', $allowedExtensions));
                }

                // Validar tamaño
                if ($fileSize > $maxSize) {
                    throw new \Exception("El archivo es demasiado grande. Máximo 2MB permitido.");
                }

                // Validar que sea un archivo válido
                if (!$file->isValid()) {
                    throw new \Exception("El archivo no es válido. Error: " . $file->getError());
                }

                // Usar finfo para verificar que realmente sea una imagen
                if (function_exists('finfo_open')) {
                    $finfo = finfo_open(FILEINFO_MIME_TYPE);
                    $realMime = finfo_file($finfo, $file->getRealPath());
                    finfo_close($finfo);
                    
                    \Log::info('MIME real detectado con finfo:', ['real_mime' => $realMime]);
                    
                    $imageMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
                    if (!in_array($realMime, $imageMimes)) {
                        throw new \Exception("El archivo no es una imagen válida. Tipo detectado: " . $realMime);
                    }
                }

                // Eliminar foto anterior si existe
                if ($user->foto_perfil) {
                    \Log::info('Eliminando foto anterior:', ['path' => $user->foto_perfil]);
                    Storage::disk('public')->delete($user->foto_perfil);
                }

                // Subir nueva foto
                \Log::info('Guardando nueva foto...');
                $path = $file->store('profile-photos', 'public');
                \Log::info('Foto guardada en:', ['path' => $path]);
                
                $user->update(['foto_perfil' => $path]);
                \Log::info('Campo foto_perfil actualizado en BD');

                $photoUrl = Storage::url($path);
                \Log::info('URL de foto generada:', ['url' => $photoUrl]);
            } else {
                \Log::info('No se envió archivo de foto');
            }

            $freshUser = $user->fresh();
            \Log::info('Usuario actualizado:', $freshUser->toArray());

            $response = [
                'message' => 'Perfil actualizado exitosamente',
                'user' => $freshUser,
                'photo_url' => $photoUrl
            ];

            \Log::info('Respuesta preparada:', $response);
            \Log::info('=== FIN updateComplete EXITOSO ===');

            return response()->json($response);

        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('Error de validación en updateComplete:', [
                'errors' => $e->errors(),
                'input' => $request->all()
            ]);
            
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            \Log::error('Error general en updateComplete:', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'message' => 'Error interno del servidor: ' . $e->getMessage(),
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Cambiar contraseña
    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'new_password' => ['required', 'confirmed', 'min:6'],
        ]);

        $user = Auth::user();

        // Verificar contraseña actual
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'La contraseña actual es incorrecta'
            ], 422);
        }

        // Actualizar contraseña
        $user->update([
            'password' => Hash::make($request->new_password)
        ]);

        return response()->json([
            'message' => 'Contraseña cambiada exitosamente'
        ]);
    }

    // Subir foto de perfil
    public function uploadPhoto(Request $request)
    {
        try {
            // Debug: Ver qué datos llegan
            \Log::info('Datos recibidos para foto:', [
                'files' => $request->allFiles(),
                'data' => $request->all(),
                'headers' => $request->headers->all()
            ]);

            // Verificar si se envió un archivo
            if (!$request->hasFile('photo')) {
                \Log::warning('No se recibió archivo de foto');
                return response()->json([
                    'message' => 'No se seleccionó ningún archivo',
                    'errors' => ['photo' => ['El campo foto es requerido']]
                ], 422);
            }

            $validation = $request->validate([
                'photo' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048'
            ]);

            \Log::info('Validación exitosa:', $validation);

            $user = Auth::user();

            // Eliminar foto anterior si existe
            if ($user->foto_perfil) {
                Storage::disk('public')->delete($user->foto_perfil);
                \Log::info('Foto anterior eliminada:', ['path' => $user->foto_perfil]);
            }

            // Subir nueva foto
            $path = $request->file('photo')->store('profile-photos', 'public');
            \Log::info('Foto subida exitosamente:', ['path' => $path]);

            $user->update([
                'foto_perfil' => $path
            ]);

            \Log::info('Usuario actualizado:', ['user_id' => $user->id, 'foto_perfil' => $path]);

            return response()->json([
                'message' => 'Foto actualizada exitosamente',
                'photo_url' => Storage::url($path),
                'user' => $user->fresh()
            ]);

        } catch (\Illuminate\Validation\ValidationException $e) {
            \Log::error('Error de validación en upload foto:', [
                'errors' => $e->errors(),
                'input' => $request->all()
            ]);
            
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $e->errors()
            ], 422);

        } catch (\Exception $e) {
            \Log::error('Error general en upload foto:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'message' => 'Error interno del servidor',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    // Método super simple para upload de foto sin validación estricta
    public function uploadPhotoSimple(Request $request)
    {
        try {
            // Debug simple y claro para uploadPhotoSimple
            $debugLog = "\n=== INICIO uploadPhotoSimple ===\n";
            $debugLog .= "Datos recibidos: " . print_r($request->all(), true) . "\n";
            $debugLog .= "Archivos recibidos: " . print_r($request->allFiles(), true) . "\n";
            $debugLog .= "HasFile photo: " . ($request->hasFile('photo') ? 'SI' : 'NO') . "\n";
            file_put_contents(public_path('debug.txt'), $debugLog, FILE_APPEND);
            
            \Log::info('=== INICIO uploadPhotoSimple ===');
            
            $user = Auth::user();
            
            if (!$request->hasFile('photo')) {
                return response()->json(['message' => 'No se recibió archivo'], 422);
            }
            
            $file = $request->file('photo');
            
            // Log completo del archivo
            \Log::info('Archivo recibido:', [
                'name' => $file->getClientOriginalName(),
                'mime' => $file->getMimeType(),
                'size' => $file->getSize(),
                'extension' => $file->getClientOriginalExtension(),
                'is_valid' => $file->isValid(),
                'error' => $file->getError()
            ]);
            
            // Validación mínima
            if ($file->getSize() > 2097152) { // 2MB
                return response()->json(['message' => 'Archivo muy grande'], 422);
            }
            
            $allowedExt = ['jpg', 'jpeg', 'png', 'gif'];
            $ext = strtolower($file->getClientOriginalExtension());
            
            if (!in_array($ext, $allowedExt)) {
                return response()->json(['message' => 'Extensión no permitida: ' . $ext], 422);
            }
            
            // Eliminar foto anterior
            if ($user->foto_perfil) {
                Storage::disk('public')->delete($user->foto_perfil);
            }
            
            // Guardar directamente
            $path = $file->store('profile-photos', 'public');
            
            $user->update(['foto_perfil' => $path]);
            
            \Log::info('Foto guardada exitosamente:', ['path' => $path]);
            
            return response()->json([
                'message' => 'Foto actualizada',
                'user' => $user->fresh(),
                'photo_url' => Storage::url($path)
            ]);
            
        } catch (\Exception $e) {
            \Log::error('Error en uploadPhotoSimple:', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            
            return response()->json([
                'message' => 'Error: ' . $e->getMessage()
            ], 500);
        }
    }
}
