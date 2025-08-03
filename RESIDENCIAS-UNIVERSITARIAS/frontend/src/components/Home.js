// src/components/Home.js
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { notifications } from '@mantine/notifications';
import EstudianteDashboard from './EstudianteDashboard';
import ArrendadorDashboard from './ArrendadorDashboard';
import AdminDashboard from './AdminDashboard';
import ModalPerfil from './ModalPerfil';
import ModalConfiguracion from './ModalConfiguracion';
import ModalCambiarPassword from './ModalCambiarPassword';

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalPerfil, setModalPerfil] = useState(false);
  const [modalConfiguracion, setModalConfiguracion] = useState(false);
  const [modalPassword, setModalPassword] = useState(false);
  const [showMyDepartmentFn, setShowMyDepartmentFn] = useState(() => null);
  const navigate = useNavigate();
  
  // Usar el store de autenticación
  const { user, loading, error, logout, refreshUser } = useAuthStore();

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      const menuElement = document.querySelector('.hamburger-menu');
      if (menuOpen && menuElement && !menuElement.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  // Verificar usuario al cargar el componente
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const handleLogout = async () => {
    logout();
    navigate('/login');
  };

  const handleRetry = () => {
    refreshUser();
  };

  const handleUserUpdate = (updatedUser) => {
    // Actualizar el usuario en el store
    refreshUser();
  };

  const handleSettingsUpdate = (settings) => {
    // Las configuraciones se manejan en localStorage, no necesitamos hacer nada especial aquí
    console.log('Configuraciones actualizadas en localStorage:', settings);
  };

  // Estado de carga
  if (loading) {
    return (
      <div className="dashboard-layout">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando perfil de usuario...</p>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error && !user) {
    return (
      <div className="dashboard-layout">
        <div className="loading-container">
          <div className="alert alert-danger">
            <h3>Error de Carga</h3>
            <p>{error}</p>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button 
                onClick={handleRetry}
                className="btn btn-primary"
              >
                Reintentar
              </button>
              <button 
                onClick={() => navigate('/login')}
                className="btn btn-secondary"
              >
                Ir al Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Si no hay usuario después de cargar, mostrar error
  if (!user) {
    return (
      <div className="dashboard-layout">
        <div className="loading-container">
          <div className="alert alert-warning">
            <h3>Sesión No Válida</h3>
            <p>No se pudo cargar la información del usuario.</p>
            <div style={{ marginTop: '1rem' }}>
              <button 
                onClick={() => navigate('/login')}
                className="btn btn-primary"
              >
                Iniciar Sesión
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Validar que el usuario tenga rol
  if (!user.rol) {
    return (
      <div className="dashboard-layout">
        <div className="loading-container">
          <div className="alert alert-warning">
            <h3>Configuración Incompleta</h3>
            <p>Tu cuenta no tiene un rol asignado. Contacta al administrador.</p>
            <div style={{ marginTop: '1rem' }}>
              <button 
                onClick={handleLogout}
                className="btn btn-secondary"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Función para renderizar el dashboard específico según el rol
  const renderDashboardContent = () => {
    // Obtener secciones ocultas desde localStorage
    const hiddenSections = JSON.parse(localStorage.getItem('hidden_sections') || '[]');
    
    const commonProps = {
      user,
      onUserUpdate: refreshUser, // Usar refreshUser del store en lugar de setUser
      hiddenSections // Pasar las secciones ocultas desde localStorage
    };

    switch (user.rol.toLowerCase()) {
      case 'estudiante':
        return <EstudianteDashboard 
          {...commonProps} 
          onShowMyDepartment={(fn) => setShowMyDepartmentFn(() => fn)}
        />;
      case 'arrendador':
        return <ArrendadorDashboard {...commonProps} />;
      case 'administrador':
      case 'admin':
        return <AdminDashboard {...commonProps} />;
      default:
        return (
          <div className="dashboard-section">
            <div className="alert alert-warning">
              <h3>Rol No Reconocido</h3>
              <p>Tu rol "{user.rol}" no está configurado en el sistema.</p>
              <p>Roles válidos: estudiante, arrendador, administrador</p>
              <div style={{ marginTop: '1rem' }}>
                <button 
                  onClick={handleLogout}
                  className="btn btn-secondary"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Botón de hamburguesa fijo (fuera del header) */}
      <div className="hamburger-menu">
        <button 
          className="hamburger-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Abrir menú"
        >
          <i className="fa-solid fa-bars"></i>
        </button>
        
        {/* Menú desplegable elegante */}
        {menuOpen && (
          <div className="menu-dropdown">
            <div className="menu-content">
              <div className="menu-header">
                <div className="user-avatar">
                  <i className="fas fa-user-circle"></i>
                </div>
                <div className="user-info">
                  <span className="user-name">{user?.nombre || 'Usuario'}</span>
                  <span className="user-email">{user?.email || 'Sin email'}</span>
                  <span className="user-role">{user?.rol || 'Sin rol'}</span>
                </div>
              </div>
              
              <div className="menu-divider"></div>
              
              <nav className="menu-nav">
                <button 
                  className="menu-item"
                  onClick={() => {
                    setModalPerfil(true);
                    setMenuOpen(false);
                  }}
                >
                  <i className="fas fa-user"></i>
                  <span>Ver Perfil</span>
                </button>
                
                <button 
                  className="menu-item"
                  onClick={() => {
                    setModalConfiguracion(true);
                    setMenuOpen(false);
                  }}
                >
                  <i className="fas fa-cog"></i>
                  <span>Configuración</span>
                </button>
                
                {/* Opción "Mi Departamento" solo para estudiantes */}
                {user?.rol === 'estudiante' && (
                  <button 
                    className="menu-item"
                    onClick={() => {
                      if (showMyDepartmentFn) {
                        const success = showMyDepartmentFn();
                        if (!success) {
                          // Si no hay departamento confirmado, mostrar notificación
                          notifications.show({
                            title: 'Sin departamento confirmado',
                            message: 'Aún no tienes un departamento confirmado. Debes aplicar y ser aceptado en un departamento primero.',
                            color: 'orange',
                            icon: <i className="fas fa-home" />
                          });
                        }
                      }
                      setMenuOpen(false);
                    }}
                  >
                    <i className="fas fa-home"></i>
                    <span>Mi Departamento</span>
                  </button>
                )}
                
                <div className="menu-divider"></div>
                
                <button 
                  className="menu-item logout-item"
                  onClick={() => {
                    setMenuOpen(false);
                    handleLogout();
                  }}
                >
                  <i className="fas fa-sign-out-alt"></i>
                  <span>Cerrar Sesión</span>
                </button>
              </nav>
            </div>
          </div>
        )}
      </div>

      <header className="dashboard-header">
        <div className="dashboard-header-content">
          <h1 className="dashboard-logo">Residencias Universitarias</h1>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="dashboard-container">
          {renderDashboardContent()}
        </div>
      </main>

      {/* Modales */}
      <ModalPerfil
        show={modalPerfil}
        onClose={() => setModalPerfil(false)}
        user={user}
        onUserUpdate={handleUserUpdate}
      />

      <ModalConfiguracion
        show={modalConfiguracion}
        onClose={() => setModalConfiguracion(false)}
        user={user}
        onSettingsUpdate={handleSettingsUpdate}
      />

      <ModalCambiarPassword
        show={modalPassword}
        onClose={() => setModalPassword(false)}
      />
    </div>
  );
};

export default Home;
