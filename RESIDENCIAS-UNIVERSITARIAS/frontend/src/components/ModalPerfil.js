// src/components/ModalPerfil.js
import React, { useState, useEffect } from 'react';
import api from '../Api';
import '../styles/ModalPerfil.css';
import ModalCambiarPassword from './ModalCambiarPassword';

const ModalPerfil = ({ show, onClose, user, onUserUpdate }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        nombre: user.nombre || '',
        email: user.email || ''
      });
      if (user.foto_perfil) {
        setPhotoPreview(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/storage/${user.foto_perfil}`);
      }
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Mostrar información detallada del archivo
      const fileSizeKB = (file.size / 1024).toFixed(2);
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      
      console.log('Archivo seleccionado:', {
        name: file.name,
        type: file.type,
        size: file.size,
        sizeKB: fileSizeKB,
        sizeMB: fileSizeMB
      });

      // Validaciones del archivo
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
      const maxSize = 2 * 1024 * 1024; // 2MB

      if (!allowedTypes.includes(file.type)) {
        setError('Solo se permiten archivos de imagen (JPEG, PNG, JPG, GIF)');
        return;
      }

      if (file.size > maxSize) {
        setError(`La imagen debe ser menor a 2MB. Tu archivo pesa ${fileSizeMB}MB`);
        return;
      }

      // Mostrar advertencia si el archivo es muy grande (aunque sea menor a 2MB)
      if (file.size > 1024 * 1024) { // 1MB
        console.warn(`Archivo grande detectado: ${fileSizeMB}MB`);
      }

      setPhotoFile(file);
      setError(null); // Limpiar errores previos
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhotoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Método simplificado: enviar todo en una sola petición
      if (photoFile) {
        console.log('=== VERIFICACIÓN ANTES DE ENVIAR ===');
        console.log('photoFile:', photoFile);
        console.log('photoFile es File?', photoFile instanceof File);
        console.log('photoFile.name:', photoFile.name);
        console.log('photoFile.size:', photoFile.size);
        console.log('photoFile.type:', photoFile.type);
        
        // Método 1: Intentar con el endpoint completo
        try {
          const completeFormData = new FormData();
          completeFormData.append('nombre', formData.nombre);
          completeFormData.append('email', formData.email);
          completeFormData.append('photo', photoFile);
          
          const fileSizeMB = (photoFile.size / (1024 * 1024)).toFixed(2);
          
          console.log('Intentando método completo con foto:', {
            nombre: formData.nombre,
            email: formData.email,
            photo: {
              name: photoFile.name,
              type: photoFile.type,
              size: photoFile.size,
              sizeMB: fileSizeMB
            }
          });

          // Verificar que el FormData contiene el archivo
          console.log('FormData entries:');
          for (let pair of completeFormData.entries()) {
            console.log(pair[0] + ':', pair[1]);
          }

          const response = await api.post('/profile/complete', completeFormData);
          
          console.log('Respuesta del servidor (método completo):', response.data);
          
          setSuccess('Perfil y foto actualizados exitosamente');
          onUserUpdate(response.data.user);
          setPhotoFile(null);
          
          // Actualizar preview de la foto
          if (response.data.user.foto_perfil) {
            setPhotoPreview(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/storage/${response.data.user.foto_perfil}`);
          }
          
        } catch (completeError) {
          console.warn('Método completo falló, intentando método simple...');
          console.error('Error del método completo:', completeError.response?.data);
          
          try {
            // Método 2: Actualizar datos básicos primero, luego foto por separado
            console.log('Actualizando información básica primero...');
            const basicResponse = await api.put('/profile', formData);
            
            console.log('Información básica actualizada:', basicResponse.data);
            console.log('Subiendo foto por separado...');
            
            const photoFormData = new FormData();
            photoFormData.append('photo', photoFile);
            
            // Log detallado del FormData
            console.log('FormData de foto a enviar:', {
              archivo: photoFile.name,
              tipo: photoFile.type,
              tamaño: photoFile.size
            });

            // Verificar FormData
            for (let pair of photoFormData.entries()) {
              console.log('FormData entry:', pair[0], pair[1]);
            }
            
            const photoResponse = await api.post('/profile/upload-simple', photoFormData);
            
            console.log('Respuesta de foto (método simple):', photoResponse.data);
            
            setSuccess('Perfil y foto actualizados exitosamente');
            onUserUpdate(photoResponse.data.user);
            setPhotoFile(null);
            
            // Actualizar preview de la foto
            if (photoResponse.data.user.foto_perfil) {
              setPhotoPreview(`${process.env.REACT_APP_API_URL || 'http://localhost:8000'}/storage/${photoResponse.data.user.foto_perfil}`);
            }
            
          } catch (simpleError) {
            console.error('=== ERROR EN MÉTODO SIMPLE ===');
            console.error('Error completo:', simpleError);
            console.error('Response data:', simpleError.response?.data);
            console.error('Status:', simpleError.response?.status);
            console.error('Headers:', simpleError.response?.headers);
            
            // Si el método simple también falla, mostrar el error
            throw simpleError;
          }
        }
        
      } else {
        // Si no hay foto, usar el endpoint normal
        console.log('Actualizando solo información básica');
        
        const response = await api.put('/profile', formData);
        
        setSuccess('Perfil actualizado exitosamente');
        onUserUpdate(response.data.user);
      }
      
      // No cerrar automáticamente - dejar que el usuario vea el mensaje de éxito
      
    } catch (error) {
      console.error('=== ERROR COMPLETO ===');
      console.error('Error object:', error);
      console.error('Error response:', error.response);
      console.error('Error response data:', error.response?.data);
      console.error('Error message:', error.message);
      console.error('Error status:', error.response?.status);
      
      let errorMessage = 'Error al actualizar el perfil';
      
      if (error.response?.data?.errors) {
        const validationErrors = Object.values(error.response.data.errors).flat();
        errorMessage = validationErrors.join(', ');
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      console.error('Error final mostrado al usuario:', errorMessage);
      setError(errorMessage);
      
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-perfil" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <i className="fas fa-user"></i>
            Mi Perfil
          </h2>
          <button className="modal-close" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="alert alert-danger">
              <i className="fas fa-exclamation-triangle"></i>
              {error}
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <i className="fas fa-check-circle"></i>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="profile-form">
            {/* Sección de foto de perfil */}
            <div className="profile-photo-section">
              <div className="photo-container">
                <div className="profile-photo">
                  {photoPreview ? (
                    <img src={photoPreview} alt="Foto de perfil" className="profile-image" />
                  ) : (
                    <div className="photo-placeholder">
                      <i className="fas fa-user"></i>
                    </div>
                  )}
                  <div className="photo-overlay">
                    <label htmlFor="photo-upload" className="photo-upload-btn">
                      <i className="fas fa-camera"></i>
                      <input
                        id="photo-upload"
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>
                <div className="photo-info">
                  <h3>Foto de perfil</h3>
                  <p>
                    {photoFile ? (
                      <span style={{ color: 'var(--primary-500, #3b82f6)', fontWeight: '500' }}>
                        <i className="fas fa-check-circle" style={{ marginRight: '0.5rem' }}></i>
                        Nueva foto seleccionada: {photoFile.name}
                      </span>
                    ) : (
                      'Haz clic en la cámara para cambiar tu foto'
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Información personal */}
            <div className="personal-info-section">
              <div className="section-header">
                <h3>
                  <i className="fas fa-user-edit"></i>
                  Información Personal
                </h3>
              </div>
              
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="nombre">
                    <i className="fas fa-user"></i>
                    Nombre completo
                  </label>
                  <input
                    id="nombre"
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleInputChange}
                    required
                    className="form-control"
                    placeholder="Ingresa tu nombre completo"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">
                    <i className="fas fa-envelope"></i>
                    Correo electrónico
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="form-control"
                    placeholder="tu@email.com"
                  />
                </div>
              </div>
            </div>

            {/* Sección de seguridad */}
            <div className="security-section">
              <div className="section-header">
                <h3>
                  <i className="fas fa-shield-alt"></i>
                  Seguridad
                </h3>
              </div>
              
              <div className="security-card">
                <div className="security-info">
                  <div className="security-icon">
                    <i className="fas fa-key"></i>
                  </div>
                  <div className="security-text">
                    <h4>Contraseña</h4>
                    <p>Mantén tu cuenta segura con una contraseña fuerte</p>
                  </div>
                </div>
                <button 
                  type="button" 
                  onClick={() => setShowPasswordModal(true)} 
                  className="btn btn-outline-primary"
                >
                  <i className="fas fa-edit"></i>
                  Cambiar
                </button>
              </div>
            </div>

            {/* Acciones del modal */}
            <div className="modal-actions">
              <button type="button" onClick={onClose} className="btn btn-secondary">
                <i className="fas fa-times"></i>
                Cancelar
              </button>
              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? (
                  <>
                    <div className="loading-spinner"></div>
                    Guardando...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save"></i>
                    Guardar Cambios
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Modal de cambiar contraseña integrado */}
      {showPasswordModal && (
        <ModalCambiarPassword 
          show={showPasswordModal}
          onClose={() => setShowPasswordModal(false)}
        />
      )}
    </div>
  );
};

export default ModalPerfil;
