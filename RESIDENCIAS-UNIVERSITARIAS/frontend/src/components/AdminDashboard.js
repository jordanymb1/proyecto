// src/components/AdminDashboard.js - Updated with fixed CSS icons
import React, { useState, useEffect, useCallback } from 'react';
import api from '../Api';
import ModalConfirmacion from './ModalConfirmacion';
import ModalInput from './ModalInput';
import ModalCrearUsuario from './ModalCrearUsuario';
import ModalBanearUsuario from './ModalBanearUsuario';
import useLocalSettings from '../hooks/useLocalSettings';
import '../styles/modalBanear.css';
import '../styles/AdminDashboard.css';

const AdminDashboard = ({ user, onUserUpdate }) => {
  // Hook para configuraciones locales
  const { isSectionHidden } = useLocalSettings();
  
  const [usuarios, setUsuarios] = useState([]);
  const [usuariosFiltrados, setUsuariosFiltrados] = useState([]);
  const [estadisticas, setEstadisticas] = useState({
    total_usuarios: 0,
    total_estudiantes: 0,
    total_arrendadores: 0,
    total_admins: 0,
    total_departamentos: 0,
    departamentos_disponibles: 0,
    departamentos_alquilados: 0,
    departamentos_no_disponibles: 0,
    usuarios_baneados: 0,
    usuarios_activos: 0
  });
  const [bitacoraBaneos, setBitacoraBaneos] = useState([]);
  const [filtros, setFiltros] = useState({
    rol: 'todos',
    estado: 'todos',
    busqueda: ''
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

  const [modalBanear, setModalBanear] = useState({
    show: false,
    usuario: null
  });

  const [modalCrearUsuario, setModalCrearUsuario] = useState({
    show: false,
    datos: {
      nombre: '',
      email: '',
      password: '',
      rol: 'estudiante'
    }
  });

  // eslint-disable-next-line react-hooks/exhaustive-deps  
  const cargarDatos = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        cargarUsuarios(),
        cargarEstadisticas(),
        cargarBitacoraBaneos(),
        cargarEstadisticasDepartamentos()
      ]);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setError('Error al cargar los datos del panel administrativo');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []); // Dependencias omitidas intencionalmente para evitar loops infinitos

  const cargarUsuarios = async () => {
    try {
      const response = await api.get('/admin/usuarios');
      const data = response.data.data || response.data || [];
      setUsuarios(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar usuarios:', error);
      setUsuarios([]);
    }
  };

  const cargarEstadisticas = async () => {
    try {
      const response = await api.get('/admin/estadisticas');
      const data = response.data || {};
      
      setEstadisticas({
        total_usuarios: data.usuarios?.total || 0,
        total_estudiantes: data.usuarios?.estudiantes || 0,
        total_arrendadores: data.usuarios?.arrendadores || 0,
        total_admins: data.usuarios?.administradores || 0,
        total_departamentos: data.departamentos?.total || 0,
        departamentos_disponibles: data.departamentos?.disponibles || 0,
        departamentos_alquilados: data.departamentos?.alquilados || 0,
        departamentos_no_disponibles: 0, // No viene en la respuesta
        departamentos_mantenimiento: 0, // No viene en la respuesta
        usuarios_baneados: data.usuarios?.baneados || 0,
        usuarios_activos: data.usuarios?.activos || 0
      });
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      // Calcular estadísticas manualmente como fallback
      if (usuarios.length > 0) {
        calcularEstadisticasLocales();
      }
    }
  };

    // Calcular estadísticas locales usando useCallback
  const calcularEstadisticasLocales = useCallback(() => {
    const totalUsuarios = usuarios.length;
    const estudiantes = usuarios.filter(u => u.rol === 'estudiante').length;
    const arrendadores = usuarios.filter(u => u.rol === 'arrendador').length;
    const admins = usuarios.filter(u => u.rol === 'administrador').length;
    const baneados = usuarios.filter(u => 
      u.estado === 'betado_temporal' || 
      u.estado === 'betado_permanente' ||
      (u.estado && u.estado.includes('betado'))
    ).length;
    const activos = usuarios.filter(u => u.estado === 'activo').length;

    setEstadisticas(prev => ({
      ...prev,
      total_usuarios: totalUsuarios,
      total_estudiantes: estudiantes,
      total_arrendadores: arrendadores,
      total_admins: admins,
      usuarios_baneados: baneados,
      usuarios_activos: activos
    }));
  }, [usuarios]);

  // Función para cargar estadísticas de departamentos
  const cargarEstadisticasDepartamentos = async () => {
    try {
      // Primero intentar obtener todos los departamentos para calcular estadísticas
      const deptResponse = await api.get('/departamentos');
      const departamentos = deptResponse.data.data || deptResponse.data || [];
      
      if (Array.isArray(departamentos) && departamentos.length > 0) {
        // Calcular estadísticas a partir de los departamentos reales
        const total = departamentos.length;
        const disponibles = departamentos.filter(d => d.estado === 'disponible').length;
        const alquilados = departamentos.filter(d => d.estado === 'alquilado').length;
        const noDisponibles = departamentos.filter(d => d.estado === 'no_disponible').length;
        
        setEstadisticas(prev => ({
          ...prev,
          total_departamentos: total,
          departamentos_disponibles: disponibles,
          departamentos_alquilados: alquilados,
          departamentos_no_disponibles: noDisponibles
        }));
        return;
      }
    } catch (error) {
      console.error('Error al cargar departamentos:', error);
    }

    // Si falla la carga directa, intentar desde la API de estadísticas
    try {
      const response = await api.get('/departamentos/estadisticas');
      const depStats = response.data || {};
      setEstadisticas(prev => ({
        ...prev,
        total_departamentos: depStats.total_departamentos || 0,
        departamentos_disponibles: depStats.departamentos_disponibles || 0,
        departamentos_alquilados: depStats.departamentos_alquilados || 0,
        departamentos_no_disponibles: depStats.departamentos_no_disponibles || 0
      }));
    } catch (error) {
      console.error('Error al cargar estadísticas de departamentos:', error);
      // Si falla, intentar cargar desde la ruta admin
      try {
        const adminResponse = await api.get('/admin/estadisticas');
        const adminStats = adminResponse.data || {};
        setEstadisticas(prev => ({
          ...prev,
          total_departamentos: adminStats.total_departamentos || 0,
          departamentos_disponibles: adminStats.departamentos_disponibles || 0,
          departamentos_alquilados: adminStats.departamentos_alquilados || 0,
          departamentos_no_disponibles: adminStats.departamentos_no_disponibles || 0
        }));
      } catch (adminError) {
        console.error('Error al cargar estadísticas admin:', adminError);
      }
    }
  };

  // Función para filtrar usuarios por tipo de estadística
  const filtrarPorEstadistica = (tipoFiltro) => {
    const nuevosFiltros = { ...filtros };
    
    switch (tipoFiltro) {
      case 'estudiantes':
        nuevosFiltros.rol = 'estudiante';
        nuevosFiltros.estado = 'todos';
        break;
      case 'arrendadores':
        nuevosFiltros.rol = 'arrendador';
        nuevosFiltros.estado = 'todos';
        break;
      case 'administradores':
        nuevosFiltros.rol = 'administrador';
        nuevosFiltros.estado = 'todos';
        break;
      case 'activos':
        nuevosFiltros.rol = 'todos';
        nuevosFiltros.estado = 'activo';
        break;
      case 'baneados':
        nuevosFiltros.rol = 'todos';
        nuevosFiltros.estado = 'baneado';
        break;
      case 'todos':
      default:
        nuevosFiltros.rol = 'todos';
        nuevosFiltros.estado = 'todos';
        break;
    }
    
    setFiltros(nuevosFiltros);
  };

  const cargarBitacoraBaneos = async () => {
    try {
      const response = await api.get('/admin/bitacora-baneos');
      const data = response.data.data || response.data || [];
      setBitacoraBaneos(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error al cargar bitácora:', error);
      setBitacoraBaneos([]);
    }
  };

  // Aplicar filtros usando useCallback para evitar dependency warnings
  const aplicarFiltros = useCallback(() => {
    let usuariosFiltrados = [...usuarios];

    // Filtrar por rol
    if (filtros.rol !== 'todos') {
      usuariosFiltrados = usuariosFiltrados.filter(u => u.rol === filtros.rol);
    }

    // Filtrar por estado
    if (filtros.estado !== 'todos') {
      if (filtros.estado === 'baneado') {
        usuariosFiltrados = usuariosFiltrados.filter(u => 
          u.estado === 'betado_temporal' || 
          u.estado === 'betado_permanente' || 
          (u.estado && u.estado.includes('betado'))
        );
      } else {
        usuariosFiltrados = usuariosFiltrados.filter(u => 
          u.estado === filtros.estado || (!u.estado && filtros.estado === 'activo')
        );
      }
    }

    // Filtrar por búsqueda
    if (filtros.busqueda.trim()) {
      const busqueda = filtros.busqueda.toLowerCase();
      usuariosFiltrados = usuariosFiltrados.filter(u => 
        u.nombre.toLowerCase().includes(busqueda) ||
        u.email.toLowerCase().includes(busqueda)
      );
    }

    setUsuariosFiltrados(usuariosFiltrados);
  }, [usuarios, filtros]);

  // useEffect hooks - deben ir después de las definiciones de las funciones
  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  useEffect(() => {
    aplicarFiltros();
    if (usuarios.length > 0) {
      calcularEstadisticasLocales();
    }
  }, [usuarios, filtros, aplicarFiltros, calcularEstadisticasLocales]);

  // Calcular estadísticas iniciales cuando se cargan los usuarios
  useEffect(() => {
    if (usuarios.length > 0) {
      calcularEstadisticasLocales();
    }
  }, [usuarios, calcularEstadisticasLocales]);

  // Actualizar bitácora de baneos cuando cambian los usuarios
  useEffect(() => {
    if (usuarios.length > 0) {
      // Recargar bitácora solo si hay cambios en usuarios baneados
      cargarBitacoraBaneos();
    }
  }, [usuarios]); // Dependencia solo en usuarios para evitar loops

  const banearUsuario = async (usuarioObj) => {
    if (usuarioObj.id === user.id) {
      setError('No puedes banearte a ti mismo');
      return;
    }

    // Verificar que no sea un administrador
    if (usuarioObj.rol === 'administrador') {
      setError('No puedes banear a otro administrador');
      return;
    }

    // Mostrar modal especializado para banear
    setModalBanear({
      show: true,
      usuario: usuarioObj
    });
  };

  const handleBanearUsuario = async (baneoData) => {
    try {
      setLoading(true);
      setError(null);
      
      await api.post(`/admin/usuarios/${modalBanear.usuario.id}/banear`, baneoData);
      
      setSuccess(`Usuario ${modalBanear.usuario.nombre} baneado exitosamente`);
      await cargarUsuarios();
      await cargarBitacoraBaneos();
      await cargarEstadisticas();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error al banear usuario:', error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Error al banear usuario. Verifica que el backend esté funcionando.');
      }
    } finally {
      setLoading(false);
    }
  };

  const desbanearUsuario = async (usuarioObj) => {
    setModalConfirmacion({
      show: true,
      type: 'warning',
      titulo: 'Desbanear Usuario',
      mensaje: `¿Estás seguro de desbanear a ${usuarioObj.nombre}? Esta acción restaurará todos sus permisos.`,
      onConfirm: async () => {
        try {
          setLoading(true);
          setError(null);
          
          await api.post(`/admin/usuarios/${usuarioObj.id}/desbanear`);
          setSuccess(`Usuario ${usuarioObj.nombre} desbaneado exitosamente`);
          
          await cargarUsuarios();
          await cargarBitacoraBaneos();
          await cargarEstadisticas();
          
          setTimeout(() => setSuccess(null), 3000);
        } catch (error) {
          console.error('Error al desbanear usuario:', error);
          setError('Error al desbanear el usuario');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const crearUsuarioModal = async (datosUsuario) => {
    try {
      setLoading(true);
      setError(null);
      
      if (datosUsuario.password.length < 6) {
        setError('La contraseña debe tener al menos 6 caracteres');
        return;
      }

      await api.post('/register-admin', {
        ...datosUsuario
      });
      
      setModalCrearUsuario({
        show: false,
        datos: { nombre: '', email: '', password: '', rol: 'administrador' }
      });
      
      setSuccess('Usuario creado exitosamente');
      
      await cargarUsuarios();
      await cargarEstadisticas();
      
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error al crear usuario:', error);
      if (error.response?.data?.errors) {
        const errores = Object.values(error.response.data.errors).flat();
        setError(errores.join(', '));
      } else if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else {
        setError('Error al crear usuario');
      }
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line no-unused-vars
  const activarDepartamento = async (departamentoId) => {
    setModalConfirmacion({
      show: true,
      type: 'success',
      titulo: 'Activar Departamento',
      mensaje: '¿Estás seguro de que deseas activar este departamento?',
      onConfirm: async () => {
        try {
          setLoading(true);
          await api.put(`/admin/departamentos/${departamentoId}/activar`);
          setSuccess('Departamento activado exitosamente');
          await cargarDatos();
          setTimeout(() => setSuccess(null), 3000);
        } catch (error) {
          console.error('Error al activar departamento:', error);
          setError('Error al activar departamento');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // eslint-disable-next-line no-unused-vars
  const aprobarDepartamento = async (departamentoId) => {
    setModalConfirmacion({
      show: true,
      type: 'success',
      titulo: 'Aprobar Departamento',
      mensaje: '¿Estás seguro de que deseas aprobar este departamento?',
      onConfirm: async () => {
        try {
          setLoading(true);
          await api.put(`/admin/departamentos/${departamentoId}/aprobar`);
          setSuccess('Departamento aprobado exitosamente');
          await cargarDatos();
          setTimeout(() => setSuccess(null), 3000);
        } catch (error) {
          console.error('Error al aprobar departamento:', error);
          setError('Error al aprobar departamento');
        } finally {
          setLoading(false);
        }
      }
    });
  };

  // eslint-disable-next-line no-unused-vars
  const verDetallesDepartamento = (departamento) => {
    setModalInput({
      show: true,
      titulo: `Detalles: ${departamento.nombre}`,
      mensaje: `
        Dirección: ${departamento.direccion}
        Precio: $${departamento.precio}
        Estado: ${departamento.estado}
        Arrendador: ${departamento.arrendador?.nombre || 'N/A'}
        Descripción: ${departamento.descripcion || 'Sin descripción'}
      `,
      placeholder: '',
      value: '',
      required: false,
      multiline: false,
      onConfirm: () => {} // Solo para cerrar
    });
  };

  const getEstadoBadgeClass = (estado) => {
    switch (estado) {
      case 'activo': return 'badge-success';
      case 'inactivo': return 'badge-warning';
      case 'betado_temporal': return 'badge-danger';
      case 'betado_permanente': return 'badge-danger';
      default: return 'badge-info';
    }
  };

  const getRolBadgeClass = (rol) => {
    switch (rol) {
      case 'administrador': return 'badge-danger';
      case 'arrendador': return 'badge-warning';
      case 'estudiante': return 'badge-info';
      default: return 'badge-secondary';
    }
  };

  return (
    <div className="admin-dashboard">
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

      {/* Panel de Administración - Estadísticas clickeables */}
      {!isSectionHidden('panel_administracion') && (
        <div className="dashboard-section">
          <h2>Panel de Administración</h2>
          <div className="estadisticas-grid">
            <div className="stat-card stat-clickable" onClick={() => filtrarPorEstadistica('todos')}>
              <h3>Total Usuarios</h3>
              <div className="stat-number">{estadisticas.total_usuarios}</div>
            </div>
            <div className="stat-card stat-clickable" onClick={() => filtrarPorEstadistica('estudiantes')}>
              <h3>Estudiantes</h3>
              <div className="stat-number stat-info">{estadisticas.total_estudiantes}</div>
            </div>
            <div className="stat-card stat-clickable" onClick={() => filtrarPorEstadistica('arrendadores')}>
              <h3>Arrendadores</h3>
              <div className="stat-number stat-warning">{estadisticas.total_arrendadores}</div>
            </div>
            <div className="stat-card stat-clickable" onClick={() => filtrarPorEstadistica('administradores')}>
              <h3>Administradores</h3>
              <div className="stat-number stat-error">{estadisticas.total_admins}</div>
            </div>
            <div className="stat-card stat-clickable" onClick={() => filtrarPorEstadistica('activos')}>
              <h3>Usuarios Activos</h3>
              <div className="stat-number stat-success">{estadisticas.usuarios_activos}</div>
            </div>
            <div className="stat-card stat-clickable" onClick={() => filtrarPorEstadistica('baneados')}>
              <h3>Usuarios Baneados</h3>
              <div className="stat-number stat-error">{estadisticas.usuarios_baneados}</div>
            </div>
          </div>
        </div>
      )}

      {/* Gestión de usuarios */}
      {!isSectionHidden('gestion_usuarios') && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Gestión de Usuarios</h2>
            <div className="flex gap-2">
              <span className="badge badge-info">{usuariosFiltrados.length} usuarios</span>
              <button 
                onClick={() => setModalCrearUsuario({ show: true, datos: { nombre: '', email: '', password: '', rol: 'administrador' } })}
                className="btn btn-success"
                disabled={loading}
            >
              <i className="fas fa-user-plus"></i>
              Crear Administrador
            </button>
          </div>
        </div>

        <div className="filters-container">
          <div className="filter-group">
            <label className="filter-label">Filtrar por rol</label>
            <div className="select-wrapper">
              <select 
                value={filtros.rol} 
                onChange={(e) => setFiltros({...filtros, rol: e.target.value})}
                className="filter-select select-rol"
              >
                <option value="todos">Todos los roles</option>
                <option value="estudiante">Estudiantes</option>
                <option value="arrendador">Arrendadores</option>
                <option value="administrador">Administradores</option>
              </select>
              <div className="select-arrow">
                <i className="arrow-down"></i>
              </div>
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Filtrar por estado</label>
            <div className="select-wrapper">
              <select 
                value={filtros.estado} 
                onChange={(e) => setFiltros({...filtros, estado: e.target.value})}
                className="filter-select select-estado"
              >
                <option value="todos">Todos los estados</option>
                <option value="activo">Activos</option>
                <option value="baneado">Baneados</option>
              </select>
              <div className="select-arrow">
                <i className="arrow-down"></i>
              </div>
            </div>
          </div>

          <div className="filter-group filter-search-group">
            <label className="filter-label">Buscar usuario</label>
            <div className="search-input-wrapper">
              <input
                type="text"
                placeholder="Buscar por nombre o email..."
                value={filtros.busqueda}
                onChange={(e) => setFiltros({...filtros, busqueda: e.target.value})}
                className="filter-input-search"
              />
              <div className="search-icon-inline"></div>
            </div>
          </div>
        </div>

        {/* Tabla de usuarios */}
        {usuariosFiltrados.length === 0 ? (
          <div className="alert alert-info">
            <p>No se encontraron usuarios con los filtros especificados.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Registro</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuariosFiltrados.map(usuario => (
                  <tr key={usuario.id}>
                    <td>{usuario.id}</td>
                    <td>{usuario.nombre}</td>
                    <td>{usuario.email}</td>
                    <td>
                      <span className={`badge ${getRolBadgeClass(usuario.rol)}`}>
                        {usuario.rol}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getEstadoBadgeClass(usuario.estado)}`}>
                        {usuario.estado || 'activo'}
                      </span>
                    </td>
                    <td>{new Date(usuario.created_at).toLocaleDateString('es-ES')}</td>
                    <td>
                      <div className="table-actions">
                        {(!usuario.estado || usuario.estado === 'activo') && 
                         usuario.id !== user.id && 
                         usuario.rol !== 'administrador' && (
                          <button 
                            onClick={() => banearUsuario(usuario)}
                            className="btn btn-warning btn-sm"
                            disabled={loading}
                          >
                            Banear
                          </button>
                        )}
                        {(usuario.estado === 'betado_temporal' || usuario.estado === 'betado_permanente' || (usuario.estado && usuario.estado.includes('betado'))) && (
                          <button 
                            onClick={() => desbanearUsuario(usuario)}
                            className="btn btn-success btn-sm"
                            disabled={loading}
                          >
                            Desbanear
                          </button>
                        )}
                        {usuario.id === user.id && (
                          <span className="badge badge-info badge-sm">
                            Tú
                          </span>
                        )}
                        {usuario.rol === 'administrador' && usuario.id !== user.id && (
                          <span className="badge badge-secondary badge-sm">
                            Admin
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {/* Bitácora de baneos */}
      {!isSectionHidden('bitacora_baneos') && (
        <div className="dashboard-section">
          <div className="section-header">
            <h2>Bitácora de Baneos</h2>
            <div className="flex gap-1">
              <span className="badge badge-info">{bitacoraBaneos.length} registros</span>
              <button 
                onClick={cargarBitacoraBaneos}
                className="btn btn-outline-primary btn-sm"
                disabled={loading}
              title="Actualizar bitácora"
            >
              <i className="fas fa-sync-alt"></i>
              Actualizar
            </button>
          </div>
        </div>
        
        {bitacoraBaneos.length === 0 ? (
          <div className="alert alert-info">
            <p>No hay registros de baneos en el sistema.</p>
          </div>
        ) : (
          <div className="grid-container">
            {bitacoraBaneos.map(baneo => {
              // Buscar el usuario actual para mostrar su estado
              const usuarioActual = usuarios.find(u => u.id === baneo.usuario_id);
              const estadoActual = usuarioActual?.estado || 'activo'; // Por defecto activo si no se encuentra
              const estaBaneado = estadoActual === 'betado_temporal' || 
                                 estadoActual === 'betado_permanente' || 
                                 (estadoActual && estadoActual.includes('betado'));
              
              // Determinar el estado actual con lógica mejorada
              let mensajeEstado = '';
              let colorBadge = '';
              
              if (estaBaneado) {
                // El usuario está actualmente baneado
                if (estadoActual === 'betado_permanente') {
                  mensajeEstado = 'Baneado permanentemente';
                  colorBadge = 'badge-danger';
                } else {
                  mensajeEstado = 'Baneado temporalmente';
                  colorBadge = 'badge-warning';
                }
              } else {
                // El usuario no está baneado actualmente
                if (baneo.fecha_desbaneo) {
                  // Fue desbaneado manualmente por un administrador
                  mensajeEstado = 'Desbaneado por administrador';
                  colorBadge = 'badge-info';
                } else if (baneo.tipo === 'permanente') {
                  // Es un baneo permanente que ya no está activo (fue desbaneado pero sin fecha_desbaneo registrada)
                  mensajeEstado = 'Desbaneado por administrador';
                  colorBadge = 'badge-info';
                } else if (baneo.fecha_fin) {
                  // Es un baneo temporal con fecha de fin
                  const fechaFin = new Date(baneo.fecha_fin);
                  const ahora = new Date();
                  
                  if (fechaFin <= ahora) {
                    // El baneo temporal expiró automáticamente
                    mensajeEstado = 'Cumplió su sentencia';
                    colorBadge = 'badge-success';
                  } else {
                    // El baneo temporal aún no debería haber expirado, pero el usuario está activo
                    // Esto indica que fue desbaneado manualmente
                    mensajeEstado = 'Desbaneado por administrador';
                    colorBadge = 'badge-info';
                  }
                } else {
                  // Caso fallback: baneo temporal sin fecha fin específica
                  mensajeEstado = 'Desbaneado por administrador';
                  colorBadge = 'badge-info';
                }
              }
              
              return (
                <div key={baneo.id} className={`card ${estaBaneado ? 'card-baneado' : 'card-activo'}`}>
                  <div className="card-header">
                    <h3>Usuario: {baneo.usuario?.nombre || `Usuario ID: ${baneo.usuario_id}`}</h3>
                    <div className="card-badges">
                      <span className={`badge ${estaBaneado ? 'badge-danger' : 'badge-success'} badge-sm`}>
                        {estaBaneado ? 'BANEADO' : 'ACTIVO'}
                      </span>
                      {usuarioActual && (
                        <span className={`badge ${getRolBadgeClass(usuarioActual.rol)} badge-xs`}>
                          {usuarioActual.rol}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="card-meta">
                    <strong>Administrador:</strong> {baneo.admin?.nombre || 'Admin no disponible'}
                  </div>
                  <div className="card-meta">
                    <strong>Motivo:</strong> {baneo.motivo}
                  </div>
                  <div className="card-meta">
                    <strong>Tipo de Baneo:</strong> 
                    <span className={`badge ${baneo.tipo === 'permanente' ? 'badge-danger' : 'badge-warning'} ml-2`}>
                      {baneo.tipo}
                    </span>
                  </div>
                  <div className="card-meta">
                    <strong>Fecha de Baneo:</strong> {new Date(baneo.fecha_inicio).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                  {baneo.fecha_fin && (
                    <div className="card-meta">
                      <strong>Fecha de Fin Programada:</strong> {new Date(baneo.fecha_fin).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  )}
                  {baneo.fecha_desbaneo && (
                    <div className="card-meta">
                      <strong>Desbaneado el:</strong> {new Date(baneo.fecha_desbaneo).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  )}
                  
                  {/* Estado actual del usuario */}
                  <div className={`estado-actual ${estaBaneado ? 'estado-baneado' : 'estado-activo'}`}>
                    <strong>Estado Actual:</strong> 
                    <span className={`badge ${
                      colorBadge || (estaBaneado ? 'badge-danger' : 'badge-success')
                    } ml-2 badge-sm`}>
                      {mensajeEstado}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Estadísticas de Departamentos */}
      {!isSectionHidden('estadisticas_departamentos') && (
        <div className="dashboard-section">
          <h2>Estadísticas de Departamentos</h2>
          <div className="estadisticas-grid">
          <div className="stat-card">
            <h3>Total Departamentos</h3>
            <div className="stat-number">{estadisticas.total_departamentos}</div>
          </div>
          <div className="stat-card">
            <h3>Disponibles</h3>
            <div className="stat-number stat-success">{estadisticas.departamentos_disponibles}</div>
          </div>
          <div className="stat-card">
            <h3>Alquilados</h3>
            <div className="stat-number stat-info">{estadisticas.departamentos_alquilados}</div>
          </div>
          <div className="stat-card">
            <h3>No Disponibles</h3>
            <div className="stat-number stat-warning">{estadisticas.departamentos_no_disponibles}</div>
          </div>
        </div>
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

      {modalCrearUsuario.show && (
        <ModalCrearUsuario
          show={modalCrearUsuario.show}
          onConfirm={crearUsuarioModal}
          onCancel={() => setModalCrearUsuario({ show: false, datos: { nombre: '', email: '', password: '', rol: 'administrador' } })}
        />
      )}

      {modalBanear.show && (
        <ModalBanearUsuario
          isOpen={modalBanear.show}
          usuario={modalBanear.usuario}
          onSubmit={handleBanearUsuario}
          onClose={() => setModalBanear({ show: false, usuario: null })}
        />
      )}
    </div>
  );
};

export default AdminDashboard;

