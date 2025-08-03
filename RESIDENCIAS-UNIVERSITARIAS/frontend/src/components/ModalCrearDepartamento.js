import React, { useState, useEffect } from 'react';
import api from '../Api';

const ModalCrearDepartamento = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  datosIniciales = null, 
  esEdicion = false, 
  departamentoId = null 
}) => {
  const [formData, setFormData] = useState({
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
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [servicioExtra, setServicioExtra] = useState('');

  // Cargar datos iniciales cuando se abra para editar
  useEffect(() => {
    if (isOpen && datosIniciales && esEdicion) {
      setFormData({
        direccion: datosIniciales.direccion || '',
        ciudad: datosIniciales.ciudad || '',
        descripcion: datosIniciales.descripcion || '',
        precio: datosIniciales.precio || '',
        num_habitaciones: datosIniciales.num_habitaciones || 1,
        num_banos: datosIniciales.num_banos || 1,
        cocina: datosIniciales.cocina || false,
        nevera: datosIniciales.nevera || false,
        muebles: datosIniciales.muebles || false,
        otros_servicios: Array.isArray(datosIniciales.otros_servicios) 
          ? datosIniciales.otros_servicios 
          : (datosIniciales.otros_servicios 
              ? (typeof datosIniciales.otros_servicios === 'string' 
                  ? JSON.parse(datosIniciales.otros_servicios) 
                  : [])
              : []),
        estado: datosIniciales.estado || 'disponible'
      });
    } else if (isOpen && !esEdicion) {
      // Resetear formulario para nuevo departamento
      setFormData({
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
    }
    setError('');
  }, [isOpen, datosIniciales, esEdicion]);

  const serviciosComunes = [
    { id: 'wifi', label: 'WiFi', icon: 'fas fa-wifi' },
    { id: 'lavanderia', label: 'Lavandería', icon: 'fas fa-tshirt' },
    { id: 'estacionamiento', label: 'Estacionamiento', icon: 'fas fa-car' },
    { id: 'seguridad', label: 'Seguridad 24h', icon: 'fas fa-shield-alt' },
    { id: 'gym', label: 'Gimnasio', icon: 'fas fa-dumbbell' },
    { id: 'piscina', label: 'Piscina', icon: 'fas fa-swimming-pool' },
    { id: 'aire_acondicionado', label: 'Aire Acondicionado', icon: 'fas fa-snowflake' },
    { id: 'calefaccion', label: 'Calefacción', icon: 'fas fa-thermometer-half' }
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const toggleServicioComun = (servicioId) => {
    const servicio = serviciosComunes.find(s => s.id === servicioId);
    if (!servicio) return;

    setFormData(prev => {
      const serviciosArray = Array.isArray(prev.otros_servicios) ? prev.otros_servicios : [];
      const existe = serviciosArray.includes(servicio.label);
      return {
        ...prev,
        otros_servicios: existe 
          ? serviciosArray.filter(s => s !== servicio.label)
          : [...serviciosArray, servicio.label]
      };
    });
  };

  const agregarServicio = () => {
    const serviciosArray = Array.isArray(formData.otros_servicios) ? formData.otros_servicios : [];
    if (servicioExtra.trim() && !serviciosArray.includes(servicioExtra.trim())) {
      setFormData(prev => ({
        ...prev,
        otros_servicios: [...serviciosArray, servicioExtra.trim()]
      }));
      setServicioExtra('');
    }
  };

  const eliminarServicio = (servicio) => {
    setFormData(prev => {
      const serviciosArray = Array.isArray(prev.otros_servicios) ? prev.otros_servicios : [];
      return {
        ...prev,
        otros_servicios: serviciosArray.filter(s => s !== servicio)
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Debug: verificar token
      const token = localStorage.getItem('token');
      console.log('🔑 Token presente:', !!token);
      console.log('🔑 Token preview:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');
      
      const dataToSend = {
        ...formData,
        precio: parseFloat(formData.precio),
        num_habitaciones: parseInt(formData.num_habitaciones),
        num_banos: parseInt(formData.num_banos)
      };
      
      console.log('📤 Datos a enviar:', dataToSend);

      if (esEdicion && departamentoId) {
        // Actualizar departamento existente
        console.log('✏️ Actualizando departamento ID:', departamentoId);
        await api.put(`/departamentos/${departamentoId}`, dataToSend);
      } else {
        // Crear nuevo departamento
        console.log('🆕 Creando nuevo departamento...');
        const response = await api.post('/departamentos', dataToSend);
        console.log('✅ Respuesta del servidor:', response.data);
      }
      
      // Limpiar formulario solo si no es edición
      if (!esEdicion) {
        setFormData({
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
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error(`❌ Error al ${esEdicion ? 'actualizar' : 'crear'} departamento:`, error);
      console.error('📋 Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      
      // Mejorar el mensaje de error
      let errorMessage = `Error al ${esEdicion ? 'actualizar' : 'crear'} el departamento`;
      
      if (error.response?.status === 401) {
        errorMessage = 'No estás autorizado. Por favor, inicia sesión nuevamente.';
      } else if (error.response?.status === 403) {
        errorMessage = 'No tienes permisos para realizar esta acción.';
      } else if (error.response?.status === 422) {
        // Errores de validación
        if (error.response?.data?.errors) {
          const errores = Object.values(error.response.data.errors).flat();
          errorMessage = errores.join(', ');
        } else {
          errorMessage = error.response?.data?.message || 'Datos inválidos';
        }
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-header-icon" style={{ background: 'var(--primary-100)' }}>
            <i className="fas fa-home" style={{ color: 'var(--primary-600)' }}></i>
          </div>
          <h2 className="modal-title">
            {esEdicion ? 'Editar Departamento' : 'Crear Nuevo Departamento'}
          </h2>
          <button 
            className="modal-close" 
            onClick={onClose}
            disabled={loading}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="alert alert-danger" style={{ marginBottom: 'var(--space-6)' }}>
              <i className="fas fa-exclamation-circle" style={{ marginRight: 'var(--space-2)' }}></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Información Básica */}
            <div className="detail-section">
              <div className="detail-section-title">
                <i className="fas fa-info-circle"></i>
                Información Básica
              </div>
              <div className="detail-grid">
                <div className="form-group">
                  <label className="detail-label">
                    <i className="fas fa-map-marker-alt" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                    Dirección *
                  </label>
                  <input
                    type="text"
                    name="direccion"
                    className="form-input"
                    placeholder="Calle, número, colonia..."
                    value={formData.direccion}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="detail-label">
                    <i className="fas fa-city" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    name="ciudad"
                    className="form-input"
                    placeholder="Ciudad"
                    value={formData.ciudad}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <label className="detail-label">
                    <i className="fas fa-dollar-sign" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                    Precio Mensual *
                  </label>
                  <input
                    type="number"
                    name="precio"
                    className="form-input"
                    placeholder="0.00"
                    value={formData.precio}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="detail-label">
                  <i className="fas fa-align-left" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                  Descripción
                </label>
                <textarea
                  name="descripcion"
                  className="form-input"
                  placeholder="Describe las características principales del departamento..."
                  value={formData.descripcion}
                  onChange={handleChange}
                  rows="3"
                  disabled={loading}
                  style={{ resize: 'vertical', minHeight: '80px' }}
                />
              </div>
            </div>

            {/* Características del Departamento */}
            <div className="detail-section">
              <div className="detail-section-title">
                <i className="fas fa-home"></i>
                Características
              </div>
              <div className="caracteristicas-grid">
                <div className="form-group">
                  <label className="detail-label">
                    <i className="fas fa-bed" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                    Habitaciones *
                  </label>
                  <select
                    name="num_habitaciones"
                    className="form-input"
                    value={formData.num_habitaciones}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  >
                    {[1,2,3,4,5,6].map(num => (
                      <option key={num} value={num}>{num} habitación{num > 1 ? 'es' : ''}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="detail-label">
                    <i className="fas fa-bath" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                    Baños *
                  </label>
                  <select
                    name="num_banos"
                    className="form-input"
                    value={formData.num_banos}
                    onChange={handleChange}
                    required
                    disabled={loading}
                  >
                    {[1,2,3,4].map(num => (
                      <option key={num} value={num}>{num} baño{num > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Servicios Básicos */}
            <div className="detail-section">
              <div className="detail-section-title">
                <i className="fas fa-check-circle"></i>
                Servicios Básicos Incluidos
              </div>
              <div className="caracteristicas-grid">
                <label className="caracteristica-item" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="cocina"
                    checked={formData.cocina}
                    onChange={handleChange}
                    disabled={loading}
                    style={{ marginRight: 'var(--space-2)' }}
                  />
                  <i className="fas fa-utensils" style={{ color: formData.cocina ? 'var(--success-500)' : 'var(--gray-400)' }}></i>
                  <span>Cocina</span>
                </label>

                <label className="caracteristica-item" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="nevera"
                    checked={formData.nevera}
                    onChange={handleChange}
                    disabled={loading}
                    style={{ marginRight: 'var(--space-2)' }}
                  />
                  <i className="fas fa-snowflake" style={{ color: formData.nevera ? 'var(--success-500)' : 'var(--gray-400)' }}></i>
                  <span>Nevera</span>
                </label>

                <label className="caracteristica-item" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    name="muebles"
                    checked={formData.muebles}
                    onChange={handleChange}
                    disabled={loading}
                    style={{ marginRight: 'var(--space-2)' }}
                  />
                  <i className="fas fa-couch" style={{ color: formData.muebles ? 'var(--success-500)' : 'var(--gray-400)' }}></i>
                  <span>Muebles</span>
                </label>
              </div>
            </div>

            {/* Servicios Adicionales */}
            <div className="detail-section">
              <div className="detail-section-title">
                <i className="fas fa-plus-circle"></i>
                Servicios Adicionales
              </div>
              <div className="caracteristicas-grid">
                {serviciosComunes.map(servicio => (
                  <label 
                    key={servicio.id} 
                    className="caracteristica-item" 
                    style={{ cursor: 'pointer' }}
                    onClick={() => !loading && toggleServicioComun(servicio.id)}
                  >
                    <input
                      type="checkbox"
                      checked={Array.isArray(formData.otros_servicios) && formData.otros_servicios.includes(servicio.label)}
                      onChange={() => {}} // Controlado por el onClick del label
                      disabled={loading}
                      style={{ marginRight: 'var(--space-2)' }}
                    />
                    <i 
                      className={servicio.icon} 
                      style={{ 
                        color: (Array.isArray(formData.otros_servicios) && formData.otros_servicios.includes(servicio.label))
                          ? 'var(--success-500)' 
                          : 'var(--gray-400)' 
                      }}
                    ></i>
                    <span>{servicio.label}</span>
                  </label>
                ))}
              </div>

              {/* Agregar servicio personalizado */}
              <div className="form-group" style={{ marginTop: 'var(--space-4)' }}>
                <label className="detail-label">
                  <i className="fas fa-plus" style={{ marginRight: 'var(--space-2)', color: 'var(--primary-500)' }}></i>
                  Agregar Servicio Personalizado
                </label>
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Ej: Terraza, Balcón, Vista al mar..."
                    value={servicioExtra}
                    onChange={(e) => setServicioExtra(e.target.value)}
                    disabled={loading}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), agregarServicio())}
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={agregarServicio}
                    disabled={!servicioExtra.trim() || loading}
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
              </div>

              {/* Servicios personalizados agregados */}
              {Array.isArray(formData.otros_servicios) && 
               formData.otros_servicios.filter(s => !serviciosComunes.some(sc => sc.label === s)).length > 0 && (
                <div style={{ marginTop: 'var(--space-4)' }}>
                  <div className="detail-label" style={{ marginBottom: 'var(--space-2)' }}>
                    Servicios Personalizados:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    {formData.otros_servicios
                      .filter(s => !serviciosComunes.some(sc => sc.label === s))
                      .map((servicio, index) => (
                        <span 
                          key={index} 
                          style={{
                            background: 'var(--primary-100)',
                            color: 'var(--primary-700)',
                            padding: 'var(--space-2) var(--space-3)',
                            borderRadius: 'var(--radius-lg)',
                            fontSize: 'var(--text-sm)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-2)'
                          }}
                        >
                          {servicio}
                          <button
                            type="button"
                            onClick={() => eliminarServicio(servicio)}
                            disabled={loading}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--primary-600)',
                              cursor: 'pointer',
                              padding: 0,
                              display: 'flex',
                              alignItems: 'center'
                            }}
                          >
                            <i className="fas fa-times"></i>
                          </button>
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>

          </form>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            <i className="fas fa-times"></i>
            Cancelar
          </button>
          
          <button
            type="submit"
            form="departamento-form"
            className="btn btn-primary"
            disabled={loading}
            onClick={handleSubmit}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                {esEdicion ? 'Actualizando...' : 'Creando...'}
              </>
            ) : (
              <>
                <i className="fas fa-save"></i>
                {esEdicion ? 'Actualizar Departamento' : 'Crear Departamento'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCrearDepartamento;
