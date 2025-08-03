// src/components/EstudianteDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import api from '../Api';
import ModalConfirmacion from './ModalConfirmacion';
import ModalInput from './ModalInput';
import ModalDetallesDepartamento from './ModalDetallesDepartamento';
import EstadoDepartamento from './EstadoDepartamento';
import useLocalSettings from '../hooks/useLocalSettings';

const EstudianteDashboard = ({ usuario, onShowMyDepartment }) => {
  // Hook para configuraciones locales
  const { isSectionHidden } = useLocalSettings();
  
  const [departamentos, setDepartamentos] = useState([]);
  const [misAplicaciones, setMisAplicaciones] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    totalDepartamentos: 0,
    aplicacionesPendientes: 0,
    aplicacionesAceptadas: 0,
    aplicacionesRechazadas: 0
  });
  const [filtros, setFiltros] = useState({
    ciudad: '',
    precio_max: '',
    precio_min: '',
    num_habitaciones: '',
    num_banos: '',
    cocina: '',
    nevera: '',
    muebles: '',
    direccion: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Estados para modales
  const [modalConfirmacion, setModalConfirmacion] = useState({
    show: false,
    type: 'info',
    titulo: '',
    mensaje: '',
    onConfirm: null
  });
  
  const [modalInput, setModalInput] = useState({
    show: false,
    titulo: '',
    mensaje: '',
    placeholder: '',
    value: '',
    onConfirm: null,
    required: false,
    multiline: false
  });
  
  const [modalDetalles, setModalDetalles] = useState({
    show: false,
    departamento: null
  });

  const cargarDatos = useCallback(async () => {
    try {
      setLoading(true);
      await Promise.all([
        cargarDepartamentos(),
        cargarMisAplicaciones(),
        cargarEstadisticas()
      ]);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // Auto-ocultar mensajes de éxito y error después de unos segundos
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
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

  const cargarDepartamentos = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      setError(null);
      const response = await api.get('/departamentos');
      const data = response.data.data || response.data || [];
      setDepartamentos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar departamentos:', error);
      setError('Error al cargar departamentos disponibles');
      setDepartamentos([]);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  const cargarMisAplicaciones = async () => {
    try {
      const response = await api.get('/mis-aplicaciones');
      const data = response.data.data || response.data || [];
      
      // El backend ya maneja el filtrado correcto
      const aplicacionesValidas = Array.isArray(data) ? data : [];
        
      setMisAplicaciones(aplicacionesValidas);
    } catch (error) {
      console.error('Error al cargar aplicaciones:', error);
      setMisAplicaciones([]);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      // Cargar estadísticas básicas
      const [deptResponse, appsResponse] = await Promise.all([
        api.get('/departamentos'),
        api.get('/mis-aplicaciones')
      ]);

      const departamentos = deptResponse.data.data || deptResponse.data || [];
      const aplicaciones = appsResponse.data.data || appsResponse.data || [];

      setEstadisticas({
        totalDepartamentos: departamentos.length,
        aplicacionesPendientes: aplicaciones.filter(app => app.estado === 'pendiente').length,
        aplicacionesAceptadas: aplicaciones.filter(app => app.estado === 'aceptada').length,
        aplicacionesRechazadas: aplicaciones.filter(app => app.estado === 'rechazada').length
      });
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    }
  };

  const buscarDepartamentos = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (filtros.ciudad.trim()) params.append('ciudad', filtros.ciudad.trim());
      if (filtros.direccion.trim()) params.append('direccion', filtros.direccion.trim());
      if (filtros.precio_min) params.append('precio_min', filtros.precio_min);
      if (filtros.precio_max) params.append('precio_max', filtros.precio_max);
      if (filtros.num_habitaciones) params.append('num_habitaciones', filtros.num_habitaciones);
      if (filtros.num_banos) params.append('num_banos', filtros.num_banos);
      if (filtros.cocina !== '') params.append('cocina', filtros.cocina);
      if (filtros.nevera !== '') params.append('nevera', filtros.nevera);
      if (filtros.muebles !== '') params.append('muebles', filtros.muebles);

      const url = params.toString() ? `/departamentos/buscar?${params.toString()}` : '/departamentos';
      const response = await api.get(url);
      const data = response.data.data || response.data || [];
      setDepartamentos(Array.isArray(data) ? data : []);
      
      if (data.length === 0) {
        setError('No se encontraron departamentos con los filtros especificados');
      }
    } catch (error) {
      console.error('Error en búsqueda:', error);
      setError('Error al buscar departamentos');
      setDepartamentos([]);
    } finally {
      setLoading(false);
    }
  };

  const limpiarFiltros = () => {
    setFiltros({
      ciudad: '',
      precio_max: '',
      precio_min: '',
      num_habitaciones: '',
      num_banos: '',
      cocina: '',
      nevera: '',
      muebles: '',
      direccion: ''
    });
    setError(null);
    cargarDepartamentos(true); // Recargar todos los departamentos con loading
  };

  // Función para obtener el departamento confirmado del estudiante
  const obtenerDepartamentoConfirmado = () => {
    const aplicacionAceptada = misAplicaciones.find(app => app.estado === 'aceptada');
    
    if (aplicacionAceptada) {
      // Verificar si la aplicación ya incluye los datos del departamento
      if (aplicacionAceptada.departamento) {
        return aplicacionAceptada.departamento;
      }
      
      // Si no, buscar en la lista de departamentos por ID
      const departamento = departamentos.find(dept => {
        // Convertir ambos a string para comparar
        const deptId = String(dept.id);
        const appDeptId = String(aplicacionAceptada.departamento_id);
        return deptId === appDeptId;
      });
      
      return departamento;
    }
    return null;
  };

  const aplicarDepartamento = async (departamentoId) => {
    // Verificar si ya tiene una aplicación aceptada (ya tiene departamento)
    const tieneAplicacionAceptada = misAplicaciones.some(app => app.estado === 'aceptada');
    
    if (tieneAplicacionAceptada) {
      setError('Ya tienes una aplicación aceptada. No puedes aplicar a más departamentos ya que tienes un lugar confirmado para vivir.');
      return;
    }

    // Verificar si ya aplicó a este departamento
    const yaAplico = misAplicaciones.some(app => 
      app.departamento_id === departamentoId && 
      ['pendiente', 'aceptada'].includes(app.estado)
    );

    if (yaAplico) {
      setError('Ya has aplicado a este departamento');
      return;
    }

    // Mostrar modal de input para el mensaje
    setModalInput({
      show: true,
      titulo: 'Aplicar a Departamento',
      mensaje: '¿Por qué estás interesado en este departamento?',
      placeholder: 'Describe tu interés en este departamento (opcional)',
      value: '',
      required: false,
      multiline: true,
      onConfirm: async (mensaje) => {
        try {
          setLoading(true);
          setError(null);
          
          await api.post('/aplicaciones', {
            departamento_id: departamentoId,
            mensaje: mensaje || 'Interesado en el departamento'
          });
          
          setSuccess('Aplicación enviada exitosamente');
          await cargarMisAplicaciones();
          await cargarEstadisticas();
        } catch (error) {
          console.error('Error al enviar aplicación:', error);
          if (error.response?.status === 422) {
            setError('Ya has aplicado a este departamento');
          } else {
            setError('Error al enviar aplicación. Inténtalo nuevamente.');
          }
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const cancelarAplicacion = async (aplicacionId) => {
    setModalConfirmacion({
      show: true,
      type: 'warning',
      titulo: 'Confirmar Cancelación',
      mensaje: '¿Estás seguro de que deseas cancelar esta aplicación? Esta acción no se puede deshacer.',
      onConfirm: async () => {
        try {
          setLoading(true);
          setError(null);
          
          await api.put(`/aplicaciones/${aplicacionId}/cancelar`);
          setSuccess('Aplicación cancelada exitosamente');
          
          await cargarMisAplicaciones();
          await cargarEstadisticas();
        } catch (error) {
          console.error('Error al cancelar aplicación:', error);
          setError('Error al cancelar aplicación. Inténtalo nuevamente.');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const getEstadoBadgeClass = (estado) => {
    switch (estado) {
      case 'aceptada': return 'badge-success';
      case 'rechazada': return 'badge-danger';
      case 'pendiente': return 'badge-warning';
      case 'cancelada': return 'badge-secondary';
      case 'departamento_eliminado': return 'badge-dark';
      default: return 'badge-primary';
    }
  };

  const mostrarDetallesDepartamento = (departamento) => {
    setModalDetalles({
      show: true,
      departamento: departamento
    });
  };

  // Función para mostrar "Mi Departamento" - combinación de obtener y mostrar
  const mostrarMiDepartamento = () => {
    const deptoConfirmado = obtenerDepartamentoConfirmado();
    if (deptoConfirmado) {
      mostrarDetallesDepartamento(deptoConfirmado);
      return true; // Indica que se encontró y mostró el departamento
    }
    return false; // Indica que no se encontró departamento confirmado
  };

  // Exponer la función a través del callback cuando el componente se monta
  useEffect(() => {
    if (onShowMyDepartment) {
      onShowMyDepartment(mostrarMiDepartamento);
    }
  }, [onShowMyDepartment, misAplicaciones, departamentos]);

  return (
    <div className="estudiante-dashboard">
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

      {/* Estadísticas del estudiante */}
      {!isSectionHidden('mi_panel_control') && (
        <div className="dashboard-section fade-in">
          <div className="section-header">
            <h2>
              <i className="fas fa-chart-line"></i>
              Mi Panel de Control
            </h2>
            <span className="badge badge-info">
              <i className="fas fa-user-graduate"></i>
              Estudiante
            </span>
          </div>
          <div className="estadisticas-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-building" style={{color: 'var(--primary-500)'}}></i>
              </div>
              <h3>Departamentos Disponibles</h3>
              <div className="stat-number">{departamentos.length}</div>
              <p className="stat-description">Propiedades actualmente disponibles</p>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-paper-plane" style={{color: 'var(--warning-500)'}}></i>
              </div>
              <h3>Mis Aplicaciones</h3>
              <div className="stat-number">{misAplicaciones.length}</div>
              <p className="stat-description">Solicitudes enviadas</p>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-check-circle" style={{color: 'var(--success-500)'}}></i>
              </div>
              <h3>Aplicaciones Aceptadas</h3>
              <div className="stat-number">
                {misAplicaciones.filter(app => app.estado === 'aceptada').length}
              </div>
              <p className="stat-description">Solicitudes exitosas</p>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <i className="fas fa-clock" style={{color: 'var(--info-500)'}}></i>
              </div>
              <h3>En Proceso</h3>
              <div className="stat-number">
                {misAplicaciones.filter(app => app.estado === 'pendiente').length}
              </div>
              <p className="stat-description">Esperando respuesta</p>
            </div>
          </div>
        </div>
      )}

      {/* Alerta informativa si ya tiene aplicación aceptada */}
      {misAplicaciones.some(app => app.estado === 'aceptada') && (
        <div className="dashboard-section">
          <div className="alert alert-success">
            <i className="fas fa-home"></i>
            <div>
              <strong>¡Felicidades!</strong> Ya tienes un departamento confirmado. 
              No puedes aplicar a más departamentos ya que tienes un lugar asegurado para vivir.
            </div>
          </div>
          
          <div className="departamento-confirmado-actions">
            <h4 className="actions-title">
              <i className="fas fa-key"></i>
              Mi Departamento
            </h4>
            <p className="actions-description">
              Consulta todos los detalles de tu departamento confirmado
            </p>
            <div className="actions-buttons">
              <button 
                onClick={() => {
                  const deptoConfirmado = obtenerDepartamentoConfirmado();
                  if (deptoConfirmado) {
                    mostrarDetallesDepartamento(deptoConfirmado);
                  }
                }}
                className="btn btn-primary"
              >
                <i className="fas fa-eye"></i> 
                Ver Detalles de mi Departamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filtros de búsqueda */}
      {!isSectionHidden('buscar_departamentos') && (
        <div className="dashboard-section slide-up">
          <div className="section-header">
            <h2>
              <i className="fas fa-search"></i>
              Buscar Departamentos
            </h2>
            <span className="badge badge-secondary">
              Filtros avanzados
            </span>
          </div>
          <div className="section-content">
            <div className="filtros-container">
              <div className="filtros-grid">
                <div className="form-group">
                  <label className="form-label">
                    <i className="fas fa-map-marker-alt"></i>
                    Ciudad
                  </label>
                  <input
                    type="text"
                    placeholder="Buscar por ciudad..."
                  value={filtros.ciudad}
                  onChange={(e) => setFiltros({...filtros, ciudad: e.target.value})}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-dollar-sign"></i>
                  Precio mínimo
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={filtros.precio_min}
                  onChange={(e) => setFiltros({...filtros, precio_min: e.target.value})}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-dollar-sign"></i>
                  Precio máximo
                </label>
                <input
                  type="number"
                  placeholder="Sin límite"
                  value={filtros.precio_max}
                  onChange={(e) => setFiltros({...filtros, precio_max: e.target.value})}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-bed"></i>
                  <span>Habitaciones</span>
                </label>
                <input
                  type="number"
                  placeholder="Cualquier cantidad"
                  value={filtros.num_habitaciones}
                  onChange={(e) => setFiltros({...filtros, num_habitaciones: e.target.value})}
                  className="form-input"
                />
              </div>
            </div>
            <div className="filtros-actions">
              <button 
                onClick={buscarDepartamentos} 
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="loading-spinner small"></div>
                    Buscando...
                  </>
                ) : (
                  <>
                    <i className="fas fa-search"></i>
                    Buscar Propiedades
                  </>
                )}
              </button>
              <button 
                onClick={limpiarFiltros} 
                className="btn btn-secondary"
                disabled={loading}
              >
                <i className="fas fa-eraser"></i>
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Lista de departamentos */}
      {!isSectionHidden('departamentos_disponibles') && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Departamentos Disponibles</h2>
            <span className="badge badge-info">{departamentos.length} encontrados</span>
          </div>
        
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Cargando departamentos...</p>
          </div>
        ) : departamentos.length === 0 ? (
          <div className="alert alert-info">
            <p>No hay departamentos disponibles en este momento.</p>
          </div>
        ) : (
          <div className="grid-container">
            {departamentos.map(dept => {
              const yaAplico = misAplicaciones.some(app => 
                app.departamento_id === dept.id && 
                ['pendiente', 'aceptada'].includes(app.estado)
              );
              
              const tieneAplicacionAceptada = misAplicaciones.some(app => app.estado === 'aceptada');
              const puedeAplicar = !yaAplico && !tieneAplicacionAceptada;
              
              return (
                <div key={dept.id} className="card">
                  <h3>Departamento en {dept.ciudad}</h3>
                  <div className="card-meta">
                    <strong>Ciudad:</strong> {dept.ciudad}
                  </div>
                  <div className="card-meta">
                    <strong>Precio:</strong> ${parseInt(dept.precio).toLocaleString()}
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
                    <strong>Dirección:</strong> {dept.direccion}
                  </div>
                  {dept.descripcion && (
                    <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
                      {dept.descripcion}
                    </p>
                  )}
                  <div className="card-actions">
                    <button 
                      onClick={() => mostrarDetallesDepartamento(dept)}
                      className="btn btn-outline"
                    >
                      Ver Detalles
                    </button>
                    <button 
                      onClick={() => aplicarDepartamento(dept.id)}
                      className={`btn ${
                        tieneAplicacionAceptada ? 'btn-secondary' : 
                        yaAplico ? 'btn-secondary' : 'btn-success'
                      }`}
                      disabled={loading || !puedeAplicar}
                    >
                      {tieneAplicacionAceptada ? 'Ya tienes lugar confirmado' : 
                       yaAplico ? 'Ya Aplicado' : 'Aplicar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Mis aplicaciones */}
      {!isSectionHidden('mis_aplicaciones') && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Mis Aplicaciones</h2>
            <span className="badge badge-info">{misAplicaciones.length} aplicaciones</span>
          </div>
        
        {misAplicaciones.length === 0 ? (
          <div className="alert alert-info">
            <p>Aún no has enviado ninguna aplicación.</p>
          </div>
        ) : (
          <div className="grid-container">
            {misAplicaciones.map(app => (
              <div key={app.id} className="card">
                <h3>Departamento en {app.departamento?.ciudad || 'Ciudad no especificada'}</h3>
                
                {/* Aviso si el departamento fue eliminado */}
                {(app.estado === 'departamento_eliminado' || app.departamento?.estado === 'eliminado') && (
                  <div className="departamento-eliminado-warning fade-in">
                    <div className="departamento-eliminado-content">
                      <div className="departamento-eliminado-icon">
                        <i className="fas fa-exclamation-triangle"></i>
                      </div>
                      <div className="departamento-eliminado-text">
                        <h4 className="departamento-eliminado-title">
                          Departamento ya no disponible
                        </h4>
                        <p className="departamento-eliminado-description">
                          Este departamento fue retirado de la plataforma por el arrendador.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="card-meta">
                  <strong>Estado:</strong> 
                  <span className={`badge ${getEstadoBadgeClass(app.estado)} ml-2`}>
                    {app.estado === 'departamento_eliminado' ? 'Departamento eliminado' : app.estado}
                  </span>
                </div>
                <div className="card-meta">
                  <strong>Ciudad:</strong> {app.departamento?.ciudad}
                </div>
                <div className="card-meta">
                  <strong>Precio:</strong> ${parseInt(app.departamento?.precio || 0).toLocaleString()}
                </div>
                <div className="card-meta">
                  <strong>Fecha:</strong> {new Date(app.created_at).toLocaleDateString('es-ES')}
                </div>
                {app.mensaje && (
                  <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: 'var(--gray-600)' }}>
                    <strong>Mensaje:</strong> {app.mensaje}
                  </p>
                )}
                {app.estado === 'pendiente' && app.departamento?.estado !== 'eliminado' && (
                  <div className="card-actions">
                    <button 
                      onClick={() => cancelarAplicacion(app.id)}
                      className="btn btn-danger"
                      disabled={loading}
                    >
                      Cancelar Aplicación
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      {/* Modales */}
      {modalConfirmacion.show && (
        <ModalConfirmacion
          isOpen={modalConfirmacion.show}
          tipo={modalConfirmacion.type}
          titulo={modalConfirmacion.titulo}
          mensaje={modalConfirmacion.mensaje}
          onConfirm={() => {
            modalConfirmacion.onConfirm();
            setModalConfirmacion({ ...modalConfirmacion, show: false });
          }}
          onClose={() => setModalConfirmacion({ ...modalConfirmacion, show: false })}
        />
      )}

      {modalInput.show && (
        <ModalInput
          isOpen={modalInput.show}
          titulo={modalInput.titulo}
          label={modalInput.mensaje}
          placeholder={modalInput.placeholder}
          valorInicial={modalInput.value}
          requerido={modalInput.required}
          multilinea={modalInput.multiline}
          onSubmit={(value) => {
            modalInput.onConfirm(value);
            setModalInput({ ...modalInput, show: false });
          }}
          onClose={() => setModalInput({ ...modalInput, show: false })}
        />
      )}

      {modalDetalles.show && (
        <ModalDetallesDepartamento
          isOpen={modalDetalles.show}
          departamento={modalDetalles.departamento}
          onAplicar={(departamentoId) => {
            setModalDetalles({ ...modalDetalles, show: false });
            aplicarDepartamento(departamentoId);
          }}
          onClose={() => setModalDetalles({ ...modalDetalles, show: false })}
          yaAplico={modalDetalles.departamento ? (
            misAplicaciones.some(app => 
              app.departamento_id === modalDetalles.departamento.id && 
              ['pendiente', 'aceptada'].includes(app.estado)
            ) || misAplicaciones.some(app => app.estado === 'aceptada')
          ) : false}
        />
      )}
    </div>
  );
};

export default EstudianteDashboard;
