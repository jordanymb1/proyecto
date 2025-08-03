// src/components/ModalConfiguracion.js
import React, { useState, useEffect } from 'react';
import api from '../Api';
import '../styles/ModalConfiguracion.css';

const ModalConfiguracion = ({ show, onClose, user, onSettingsUpdate }) => {
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    hidden_sections: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Secciones disponibles según el rol del usuario
  const getSectionsForRole = (role) => {
    switch (role) {
      case 'estudiante':
        return [
          { key: 'mi_panel_control', label: 'Mi Panel de Control' },
          { key: 'buscar_departamentos', label: 'Buscar Departamentos' },
          { key: 'departamentos_disponibles', label: 'Departamentos Disponibles' },
          { key: 'mis_aplicaciones', label: 'Mis Aplicaciones' }
        ];
      case 'arrendador':
        return [
          { key: 'panel_control_arrendador', label: 'Panel de Control - Arrendador' },
          { key: 'mis_departamentos', label: 'Mis Departamentos' },
          { key: 'aplicaciones_recibidas', label: 'Aplicaciones Recibidas' }
        ];
      case 'administrador':
        return [
          { key: 'panel_administracion', label: 'Panel de Administración' },
          { key: 'gestion_usuarios', label: 'Gestión de Usuarios' },
          { key: 'bitacora_baneos', label: 'Bitácora de Baneos' },
          { key: 'estadisticas_departamentos', label: 'Estadísticas de Departamentos' }
        ];
      default:
        return [];
    }
  };

  // Cargar configuraciones desde localStorage al inicializar
  useEffect(() => {
    const savedSettings = {
      theme: localStorage.getItem('theme') || 'light',
      notifications: localStorage.getItem('notifications') !== 'false',
      hidden_sections: JSON.parse(localStorage.getItem('hidden_sections') || '[]')
    };
    
    setSettings(savedSettings);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newSettings = {
      ...settings,
      [name]: type === 'checkbox' ? checked : value
    };
    
    setSettings(newSettings);
    
    // Guardar en localStorage
    if (name === 'notifications') {
      localStorage.setItem('notifications', checked.toString());
    }
  };

  const handleSectionToggle = (sectionKey) => {
    const updatedSections = settings.hidden_sections.includes(sectionKey)
      ? settings.hidden_sections.filter(s => s !== sectionKey)
      : [...settings.hidden_sections, sectionKey];
    
    const newSettings = {
      ...settings,
      hidden_sections: updatedSections
    };
    
    setSettings(newSettings);
    
    // Guardar en localStorage
    localStorage.setItem('hidden_sections', JSON.stringify(updatedSections));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Solo guardar en localStorage, no en base de datos
      localStorage.setItem('theme', settings.theme);
      localStorage.setItem('notifications', settings.notifications.toString());
      localStorage.setItem('hidden_sections', JSON.stringify(settings.hidden_sections));
      
      // Disparar evento para actualizar todos los componentes
      window.dispatchEvent(new CustomEvent('localSettingsUpdated'));
      
      setSuccess('Configuraciones guardadas exitosamente');
      onSettingsUpdate(settings);
      
      // Auto-ocultar el mensaje de éxito después de 3 segundos
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
      
      // Cerrar modal después de 1 segundo
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (error) {
      setError('Error al guardar las configuraciones');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  const availableSections = getSectionsForRole(user?.rol);

  return (
    <>
      {/* Mensaje de éxito flotante */}
      {success && (
        <div className="toast-notification success">
          <i className="fas fa-check-circle"></i>
          {success}
        </div>
      )}
      
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content modal-medium" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>
              <i className="fas fa-cog"></i>
              Configuración
            </h2>
            <button className="modal-close" onClick={onClose}>
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="modal-body">
            {error && (
              <div className="alert alert-danger">
                <i className="fas fa-exclamation-circle"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Secciones del Dashboard */}
              <div className="config-section">
                <h3>
                  <i className="fas fa-eye"></i>
                  Visibilidad del Dashboard
                </h3>
                <p className="config-description">
                  Selecciona las secciones que deseas ocultar en tu dashboard
                </p>
                
                <div className="sections-list">
                  {availableSections.map(section => (
                    <div key={section.key} className="section-item">
                      <label className="section-toggle">
                        <input
                          type="checkbox"
                          checked={!settings.hidden_sections.includes(section.key)}
                          onChange={() => handleSectionToggle(section.key)}
                        />
                        <span className="toggle-slider"></span>
                        <span className="section-label">{section.label}</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notificaciones */}
              <div className="config-section">
                <h3>
                  <i className="fas fa-bell"></i>
                  Notificaciones
                </h3>
                
                <div className="form-group">
                  <label className="notification-toggle">
                    <input
                      type="checkbox"
                      name="notifications"
                      checked={settings.notifications}
                      onChange={handleInputChange}
                    />
                    <span className="toggle-slider"></span>
                    <span>Recibir notificaciones</span>
                  </label>
                  <small className="form-text">
                    Recibirás notificaciones sobre actividad importante en tu cuenta
                  </small>
                </div>
              </div>

              <div className="modal-actions">
                <button type="submit" disabled={loading} className="btn btn-primary">
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i>
                      Guardando...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i>
                      Guardar Configuración
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalConfiguracion;
