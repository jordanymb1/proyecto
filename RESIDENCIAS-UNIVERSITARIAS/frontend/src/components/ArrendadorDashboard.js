// src/components/ArrendadorDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import api from '../Api';
import ModalCrearDepartamento from './ModalCrearDepartamento';
import ModalConfirmacion from './ModalConfirmacion';
import EstadoDepartamento from './EstadoDepartamento';
import { notifications } from '@mantine/notifications';
import { 
  useMisDepartamentos, 
  useAplicacionesRecibidas
} from '../hooks/useArrendadorData';
import useLocalSettings from '../hooks/useLocalSettings';
import '../styles/dashboard.css';
import '../styles/components.css';
import '../styles/AdminDashboard.css';

const ArrendadorDashboard = ({ user, onUserUpdate }) => {
  // React Query hooks para obtener datos
  const { 
    data: departamentosQuery = [], 
    isLoading: loadingDepartamentos,
    error: errorDepartamentos 
  } = useMisDepartamentos();

  const { 
    data: aplicacionesQuery = [], 
    isLoading: loadingAplicaciones,
    error: errorAplicaciones 
  } = useAplicacionesRecibidas();

  // Hook para configuraciones locales
  const { isSectionHidden } = useLocalSettings();

  // Estados locales (mantenemos la estructura original)
  const [misDepartamentos, setMisDepartamentos] = useState([]);
  const [aplicacionesRecibidas, setAplicacionesRecibidas] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    total_departamentos: 0,
    departamentos_disponibles: 0,
    total_aplicaciones: 0,
    aplicaciones_pendientes: 0,
    aplicaciones_aprobadas: 0,
    aplicaciones_rechazadas: 0
  });
  // eslint-disable-next-line no-unused-vars
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarModalCrear, setMostrarModalCrear] = useState(false);
  const [departamentoEditando, setDepartamentoEditando] = useState(null);
  const [nuevoDepartamento, setNuevoDepartamento] = useState({
    direccion: '',
    ciudad: '',
    descripcion: '',
    precio: '',
    num_habitaciones: 1,
    num_banos: 1,
    cocina: true,
    nevera: true,
    muebles: false,
    otros_servicios: [],
    estado: 'disponible'
  });
  
  // Estado para modal de confirmación
  const [modalConfirmacion, setModalConfirmacion] = useState({
    show: false,
    type: 'info',
    titulo: '',
    mensaje: '',
    onConfirm: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [filtroAplicaciones, setFiltroAplicaciones] = useState('todas');

  const calcularEstadisticasLocales = useCallback(() => {
    const totalDepartamentos = misDepartamentos.length;
    const departamentosDisponibles = misDepartamentos.filter(d => 
      d.estado === 'disponible' || d.estado === 'activo'
    ).length;
    const totalAplicaciones = aplicacionesRecibidas.length;
    const aplicacionesPendientes = aplicacionesRecibidas.filter(a => a.estado === 'pendiente').length;
    const aplicacionesAprobadas = aplicacionesRecibidas.filter(a => a.estado === 'aceptada').length;
    const aplicacionesRechazadas = aplicacionesRecibidas.filter(a => a.estado === 'rechazada').length;

    setEstadisticas({
      total_departamentos: totalDepartamentos,
      departamentos_disponibles: departamentosDisponibles,
      total_aplicaciones: totalAplicaciones,
      aplicaciones_pendientes: aplicacionesPendientes,
      aplicaciones_aprobadas: aplicacionesAprobadas,
      aplicaciones_rechazadas: aplicacionesRechazadas
    });
  }, [misDepartamentos, aplicacionesRecibidas]);

  // Sincronizar datos de React Query con estados locales
  useEffect(() => {
    if (departamentosQuery) {
      setMisDepartamentos(departamentosQuery);
    }
  }, [departamentosQuery]);

  useEffect(() => {
    if (aplicacionesQuery) {
      setAplicacionesRecibidas(aplicacionesQuery);
    }
  }, [aplicacionesQuery]);

  // Actualizar loading basado en React Query
  useEffect(() => {
    setLoading(loadingDepartamentos || loadingAplicaciones);
  }, [loadingDepartamentos, loadingAplicaciones]);

  // Manejar errores de React Query
  useEffect(() => {
    if (errorDepartamentos || errorAplicaciones) {
      setError('Error al cargar los datos del dashboard');
      notifications.show({
        title: 'Error',
        message: 'Error al cargar datos del dashboard',
        color: 'red',
      });
    }
  }, [errorDepartamentos, errorAplicaciones]);

  // ✅ Recalcular estadísticas cuando cambien los datos (SIN causar loops)
  useEffect(() => {
    console.log('📊 Recalculando estadísticas...', {
      departamentosTotales: misDepartamentos.length,
      aplicacionesTotales: aplicacionesRecibidas.length,
      departamentosActivos: misDepartamentos.filter(d => d.estado !== 'eliminado').length
    });
    
    // 🔍 Filtrar departamentos activos (excluir eliminados)
    const departamentosActivos = misDepartamentos.filter(d => d.estado !== 'eliminado');
    
    // Calcular estadísticas correctamente
    setEstadisticas({
      total_departamentos: departamentosActivos.length, // ✅ Solo departamentos activos
      departamentos_disponibles: departamentosActivos.filter(d => d.estado === 'disponible').length,
      total_aplicaciones: aplicacionesRecibidas.length,
      aplicaciones_pendientes: aplicacionesRecibidas.filter(a => a.estado === 'pendiente').length,
      aplicaciones_aprobadas: aplicacionesRecibidas.filter(a => a.estado === 'aprobada').length,
      aplicaciones_rechazadas: aplicacionesRecibidas.filter(a => a.estado === 'rechazada').length
    });
  }, [misDepartamentos, aplicacionesRecibidas]); // ✅ SIN calcularEstadisticasLocales
  // Auto-ocultar mensajes de éxito y error después de 4 segundos
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        // Agregar clase de animación de salida antes de ocultar
        const alertElement = document.querySelector('.alert-success');
        if (alertElement) {
          alertElement.style.animation = 'slideOutUp 0.3s ease-in forwards';
          setTimeout(() => setSuccess(null), 300);
        } else {
          setSuccess(null);
        }
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        // Agregar clase de animación de salida antes de ocultar
        const alertElement = document.querySelector('.alert-danger');
        if (alertElement) {
          alertElement.style.animation = 'slideOutUp 0.3s ease-in forwards';
          setTimeout(() => setError(null), 300);
        } else {
          setError(null);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const cargarMisDepartamentos = async () => {
    try {
      setLoading(true);
      console.log('🏠 Cargando departamentos del arrendador...');
      console.log('📊 Estado loading:', true);
      
      // 🔑 DEBUG: Verificar token antes de la petición
      const token = localStorage.getItem('token');
      console.log('🔑 Token disponible antes de petición:', !!token);
      console.log('🔑 Token preview:', token ? token.substring(0, 30) + '...' : 'NO TOKEN');
      
      // 🔒 Petición simple (el interceptor maneja los headers)
      if (!token) {
        throw new Error('Token no encontrado en localStorage');
      }
      
      const response = await api.get('/mis-departamentos');
      
      console.log('✅ Departamentos cargados:', response.data.length);
      setMisDepartamentos(response.data);
    } catch (error) {
      console.error('❌ Error al cargar departamentos:', error);
      console.error('📋 Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      setError('Error al cargar tus departamentos');
    } finally {
      // ✅ SIEMPRE resetear loading después de 100ms para evitar bloqueos
      setTimeout(() => {
        setLoading(false);
        console.log('📊 Loading forzadamente reseteado a false');
      }, 100);
    }
  };

  const cargarAplicacionesRecibidas = async () => {
    try {
      console.log('📨 Cargando aplicaciones recibidas...');
      
      // 🔑 DEBUG: Verificar token antes de la petición
      const token = localStorage.getItem('token');
      console.log('🔑 Token disponible antes de petición aplicaciones:', !!token);
      
      // 🔒 Petición simple (el interceptor maneja los headers)
      if (!token) {
        throw new Error('Token no encontrado en localStorage');
      }
      
      const response = await api.get('/aplicaciones-recibidas');
      
      console.log('✅ Aplicaciones cargadas:', response.data.length);
      setAplicacionesRecibidas(response.data);
    } catch (error) {
      console.error('❌ Error al cargar aplicaciones:', error);
      console.error('📋 Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      setError('Error al cargar las aplicaciones recibidas');
    } finally {
      // ✅ SIEMPRE resetear loading después de 100ms para evitar bloqueos
      setTimeout(() => {
        setLoading(false);
        console.log('📊 Loading forzadamente reseteado a false');
      }, 100);
    }
  };

  const resetearFormulario = () => {
    setNuevoDepartamento({
      direccion: '',
      ciudad: '',
      descripcion: '',
      precio: '',
      num_habitaciones: 1,
      num_banos: 1,
      cocina: true,
      nevera: true,
      muebles: false,
      otros_servicios: [],
      estado: 'disponible'
    });
    setDepartamentoEditando(null);
    setMostrarFormulario(false);
  };

  // eslint-disable-next-line no-unused-vars
  const crearDepartamento = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const datos = {
        ...nuevoDepartamento,
        precio: parseFloat(nuevoDepartamento.precio),
        num_habitaciones: parseInt(nuevoDepartamento.num_habitaciones),
        num_banos: parseInt(nuevoDepartamento.num_banos)
      };

      if (departamentoEditando) {
        await api.put(`/departamentos/${departamentoEditando.id}`, datos);
        setSuccess('Departamento actualizado exitosamente');
      } else {
        await api.post('/departamentos', datos);
        setSuccess('Departamento creado exitosamente');
      }
      
      resetearFormulario();
      await cargarMisDepartamentos();
      // Las estadísticas se actualizarán automáticamente con el useEffect
    } catch (error) {
      console.error('Error al guardar departamento:', error);
      if (error.response?.data?.errors) {
        const errores = Object.values(error.response.data.errors).flat();
        setError(errores.join(', '));
      } else {
        setError('Error al guardar el departamento');
      }
    } finally {
      setLoading(false);
    }
  };

  const editarDepartamento = (departamento) => {
    // Asegurar que otros_servicios sea siempre un array
    let otrosServicios = [];
    if (Array.isArray(departamento.otros_servicios)) {
      otrosServicios = departamento.otros_servicios;
    } else if (departamento.otros_servicios) {
      try {
        // Intentar parsear si es string JSON
        otrosServicios = JSON.parse(departamento.otros_servicios);
        if (!Array.isArray(otrosServicios)) {
          otrosServicios = [];
        }
      } catch (e) {
        otrosServicios = [];
      }
    }

    setNuevoDepartamento({
      direccion: departamento.direccion || '',
      ciudad: departamento.ciudad || '',
      descripcion: departamento.descripcion || '',
      precio: departamento.precio || '',
      num_habitaciones: departamento.num_habitaciones || 1,
      num_banos: departamento.num_banos || 1,
      cocina: departamento.cocina || false,
      nevera: departamento.nevera || false,
      muebles: departamento.muebles || false,
      otros_servicios: otrosServicios,
      estado: departamento.estado || 'disponible'
    });
    setDepartamentoEditando(departamento);
    setMostrarModalCrear(true);
  };

  // eslint-disable-next-line no-unused-vars
  const toggleDisponibilidad = async (departamento) => {
    try {
      setLoading(true);
      const nuevoEstado = departamento.estado === 'disponible' ? 'no_disponible' : 'disponible';
      
      await api.put(`/departamentos/${departamento.id}/estado`, {
        estado: nuevoEstado
      });
      
      setSuccess(`Departamento ${nuevoEstado === 'disponible' ? 'activado' : 'desactivado'} exitosamente`);
      await cargarMisDepartamentos();
      // Las estadísticas se actualizarán automáticamente con el useEffect
    } catch (error) {
      console.error('Error al cambiar disponibilidad:', error);
      setError('Error al cambiar la disponibilidad del departamento');
    } finally {
      setLoading(false);
    }
  };

  const actualizarEstadoAplicacion = async (aplicacionId, nuevoEstado) => {
    try {
      setLoading(true);
      setError(null);
      
      await api.put(`/aplicaciones/${aplicacionId}/estado`, {
        estado: nuevoEstado
      });
      
      setSuccess(`Aplicación ${nuevoEstado} exitosamente`);
      await cargarAplicacionesRecibidas();
      // Las estadísticas se actualizarán automáticamente con el useEffect
    } catch (error) {
      console.error('Error al actualizar aplicación:', error);
      setError('Error al actualizar el estado de la aplicación');
    } finally {
      setLoading(false);
    }
  };

  const eliminarDepartamento = async (departamentoId) => {
    setModalConfirmacion({
      show: true,
      type: 'danger',
      titulo: 'Eliminar Departamento',
      mensaje: '¿Estás seguro de que deseas eliminar este departamento? Esta acción no se puede deshacer y se perderán todas las aplicaciones asociadas.',
      onConfirm: async () => {
        try {
          setLoading(true);
          setError(null);
          
          await api.delete(`/departamentos/${departamentoId}`);
          setSuccess('Departamento eliminado exitosamente');
          
          await cargarMisDepartamentos();
          // Las estadísticas se actualizarán automáticamente con el useEffect
        } catch (error) {
          console.error('Error al eliminar:', error);
          if (error.response?.status === 409) {
            setError('No se puede eliminar el departamento porque tiene aplicaciones pendientes');
          } else {
            setError('Error al eliminar el departamento');
          }
        } finally {
          setLoading(false);
          setModalConfirmacion({ show: false, type: 'danger', titulo: '', mensaje: '', onConfirm: null });
        }
      }
    });
  };

  const cambiarEstadoDepartamento = async (departamentoId, nuevoEstado) => {
    const departamento = misDepartamentos.find(d => d.id === departamentoId);
    const estadoTexto = nuevoEstado === 'disponible' ? 'activar' : 'desactivar';
    
    setModalConfirmacion({
      show: true,
      type: 'info',
      titulo: `${estadoTexto.charAt(0).toUpperCase() + estadoTexto.slice(1)} Departamento`,
      mensaje: `¿Estás seguro de que deseas ${estadoTexto} el departamento "${departamento?.direccion}"?`,
      onConfirm: async () => {
        try {
          setLoading(true);
          setError(null);
          
          await api.put(`/departamentos/${departamentoId}/estado`, {
            estado: nuevoEstado
          });
          
          setSuccess(`Departamento ${estadoTexto}do exitosamente`);
          await cargarMisDepartamentos();
          // Las estadísticas se actualizarán automáticamente con el useEffect
        } catch (error) {
          console.error('Error al cambiar estado:', error);
          setError(`Error al ${estadoTexto} el departamento`);
        } finally {
          setLoading(false);
          setModalConfirmacion({ show: false, type: 'info', titulo: '', mensaje: '', onConfirm: null });
        }
      }
    });
  };

    const getEstadoBadgeClass = (estado) => {
    switch(estado) {
      case 'pendiente': return 'badge-warning';
      case 'aceptada': return 'badge-success';
      case 'rechazada': return 'badge-danger';
      default: return 'badge-secondary';
    }
  };

  // eslint-disable-next-line no-unused-vars
  const getEstadoDepartamentoBadge = (estado) => {
    switch (estado) {
      case 'disponible': return 'badge-success';
      case 'alquilado': return 'badge-info';
      case 'no_disponible': return 'badge-warning';
      case 'mantenimiento': return 'badge-secondary';
      case 'eliminado': return 'badge-danger';
      default: return 'badge-info';
    }
  };

  // eslint-disable-next-line no-unused-vars
  const cambiarEstado = (departamentoId, nuevoEstado) => {
    // Función para cambiar estado - por implementar
    console.log('Cambiar estado:', departamentoId, nuevoEstado);
  };

  const aplicacionesFiltradas = aplicacionesRecibidas.filter(app => {
    if (filtroAplicaciones === 'todas') return true;
    return app.estado === filtroAplicaciones;
  });

  return (
    <div className="arrendador-dashboard dashboard-container">
      {/* Contenedor de alertas fijo en la parte superior */}
      <div className="alerts-container">
        {/* Mensajes de estado */}
        {error && (
          <div className="alert alert-danger">
            {error}
            <button 
              onClick={() => setError(null)}
              className="alert-close-btn"
            >
              ×
            </button>
          </div>
        )}
        
        {success && (
          <div className="alert alert-success">
            {success}
            <button 
              onClick={() => setSuccess(null)}
              className="alert-close-btn"
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Estadísticas */}
      {!isSectionHidden('panel_control_arrendador') && (
        <div className="dashboard-section">
          <h2>Panel de Control - Arrendador</h2>
          <div className="estadisticas-grid">
            <div className="stat-card">
              <h3>Total Departamentos</h3>
              <div className="stat-number">{estadisticas.total_departamentos}</div>
            </div>
            <div className="stat-card">
              <h3>Disponibles</h3>
              <div className="stat-number">{estadisticas.departamentos_disponibles}</div>
            </div>
            <div className="stat-card">
              <h3>Total Aplicaciones</h3>
              <div className="stat-number">{estadisticas.total_aplicaciones}</div>
            </div>
            <div className="stat-card">
              <h3>Pendientes</h3>
              <div className="stat-number">{estadisticas.aplicaciones_pendientes}</div>
            </div>
          </div>
        </div>
      )}

      {/* Gestión de departamentos */}
      {!isSectionHidden('mis_departamentos') && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Mis Departamentos</h2>
            <div className="flex gap-2">
              <span className="badge badge-info">
                {misDepartamentos.filter(dept => dept.estado !== 'eliminado').length} departamentos
              </span>
              
              <button 
                onClick={() => setMostrarModalCrear(true)}
                className="btn btn-primary"
                disabled={loading}
              >
                <i className="fas fa-plus"></i>
                Agregar Departamento
              </button>
            </div>
          </div>

          {misDepartamentos.length === 0 ? (
          <div className="alert alert-info">
            <p>Aún no has creado ningún departamento.</p>
          </div>
        ) : (
          <div className="grid-container">
            {misDepartamentos
              .filter(dept => dept.estado !== 'eliminado')
              .map(dept => {
              return (
                <div key={dept.id} className="card">
                  <h3>{dept.direccion}</h3>
                  <div className="card-meta">
                    <strong>Ciudad:</strong> {dept.ciudad}
                  </div>
                  <div className="card-meta">
                    <strong>Precio:</strong> ${parseInt(dept.precio || 0).toLocaleString()}
                  </div>
                  <div className="card-meta">
                    <strong>Habitaciones:</strong> {dept.num_habitaciones}
                  </div>
                  <div className="card-meta">
                    <strong>Baños:</strong> {dept.num_banos}
                  </div>
                  <div className="card-meta">
                    <strong>Estado:</strong> <EstadoDepartamento estado={dept.estado} size="small" />
                  </div>
                  <div className="card-meta">
                    <strong>Aplicaciones:</strong> {dept.aplicaciones_count || 0}
                  </div>
                  {dept.descripcion && (
                    <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
                      {dept.descripcion}
                    </p>
                  )}
                  <div className="card-actions">
                    <button 
                      onClick={() => editarDepartamento(dept)}
                      className="btn btn-outline-primary btn-sm"
                      disabled={loading}
                      title="Editar departamento"
                    >
                      <i className="fas fa-edit"></i>
                      Editar
                    </button>
                    
                    {dept.estado === 'disponible' ? (
                      <button 
                        onClick={() => cambiarEstadoDepartamento(dept.id, 'no_disponible')}
                        className="btn btn-warning btn-sm"
                        disabled={loading}
                        title="Desactivar departamento"
                      >
                        <i className="fas fa-pause"></i>
                        Desactivar
                      </button>
                    ) : dept.estado === 'no_disponible' ? (
                      <button 
                        onClick={() => cambiarEstadoDepartamento(dept.id, 'disponible')}
                        className="btn btn-success btn-sm"
                        disabled={loading}
                        title="Activar departamento"
                      >
                        <i className="fas fa-play"></i>
                        Activar
                      </button>
                    ) : null}
                    
                    <button 
                      onClick={() => eliminarDepartamento(dept.id)}
                      className="btn btn-danger btn-sm"
                      disabled={loading}
                      title="Eliminar departamento permanentemente"
                    >
                      <i className="fas fa-trash-alt"></i>
                      Eliminar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Aplicaciones recibidas */}
      {!isSectionHidden('aplicaciones_recibidas') && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Aplicaciones Recibidas</h2>
            <div className="flex gap-2">
              <span className="badge badge-info">{aplicacionesFiltradas.length} aplicaciones</span>
              <select 
                value={filtroAplicaciones}
                onChange={(e) => setFiltroAplicaciones(e.target.value)}
                className="form-select"
              style={{ width: 'auto' }}
            >
              <option value="todas">Todas</option>
              <option value="pendiente">Pendientes</option>
              <option value="aceptada">Aprobadas</option>
              <option value="rechazada">Rechazadas</option>
            </select>
          </div>
        </div>
        
        {aplicacionesFiltradas.length === 0 ? (
          <div className="alert alert-info">
            <p>
              {filtroAplicaciones === 'todas' 
                ? 'No has recibido aplicaciones aún.' 
                : `No hay aplicaciones ${filtroAplicaciones}s.`}
            </p>
          </div>
        ) : (
          <div className="grid-container">
            {aplicacionesFiltradas.map(app => (
              <div key={app.id} className="card">
                <h3>{app.departamento?.titulo || 'Departamento'}</h3>
                <div className="card-meta">
                  <strong>Estudiante:</strong> {app.usuario?.nombre}
                </div>
                <div className="card-meta">
                  <strong>Email:</strong> {app.usuario?.email}
                </div>
                <div className="card-meta">
                  <strong>Estado:</strong> 
                  <span className={`badge ${getEstadoBadgeClass(app.estado)} ml-2`}>
                    {app.estado}
                  </span>
                </div>
                <div className="card-meta">
                  <strong>Fecha:</strong> {new Date(app.created_at).toLocaleDateString('es-ES')}
                </div>
                {app.mensaje && (
                  <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
                    <strong>Mensaje:</strong> {app.mensaje}
                  </p>
                )}
                
                {app.estado === 'pendiente' && (
                  <div className="card-actions">
                    <button 
                      onClick={() => actualizarEstadoAplicacion(app.id, 'aceptada')}
                      className="btn btn-success"
                      disabled={loading}
                    >
                      Aprobar
                    </button>
                    <button 
                      onClick={() => actualizarEstadoAplicacion(app.id, 'rechazada')}
                      className="btn btn-danger"
                      disabled={loading}
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      {/* Modal para crear departamento */}
      <ModalCrearDepartamento
        isOpen={mostrarModalCrear}
        onClose={() => {
          setMostrarModalCrear(false);
          setDepartamentoEditando(null);
          setNuevoDepartamento({
            direccion: '',
            ciudad: '',
            descripcion: '',
            precio: '',
            num_habitaciones: 1,
            num_banos: 1,
            cocina: true,
            nevera: true,
            muebles: false,
            otros_servicios: [],
            estado: 'disponible'
          });
        }}
        onSuccess={() => {
          setMostrarModalCrear(false);
          setDepartamentoEditando(null);
          setNuevoDepartamento({
            direccion: '',
            ciudad: '',
            descripcion: '',
            precio: '',
            num_habitaciones: 1,
            num_banos: 1,
            cocina: true,
            nevera: true,
            muebles: false,
            otros_servicios: [],
            estado: 'disponible'
          });
          cargarMisDepartamentos();
          cargarAplicacionesRecibidas(); // ✅ Recargar también aplicaciones
          // Las estadísticas se actualizarán automáticamente con el useEffect
          setSuccess(departamentoEditando ? 'Departamento actualizado exitosamente' : 'Departamento creado exitosamente');
        }}
        datosIniciales={departamentoEditando ? nuevoDepartamento : null}
        esEdicion={!!departamentoEditando}
        departamentoId={departamentoEditando?.id}
      />

      {/* Modal de confirmación */}
      {modalConfirmacion.show && (
        <ModalConfirmacion
          isOpen={modalConfirmacion.show}
          tipo={modalConfirmacion.type}
          titulo={modalConfirmacion.titulo}
          mensaje={modalConfirmacion.mensaje}
          onConfirm={() => {
            modalConfirmacion.onConfirm();
          }}
          onClose={() => setModalConfirmacion({ ...modalConfirmacion, show: false })}
        />
      )}
    </div>
  );
};

export default ArrendadorDashboard;

