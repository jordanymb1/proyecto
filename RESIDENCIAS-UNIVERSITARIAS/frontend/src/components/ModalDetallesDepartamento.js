import React from 'react';

const ModalDetallesDepartamento = ({ 
  isOpen, 
  onClose, 
  departamento,
  onAplicar,
  yaAplico = false,
  loading = false
}) => {
  if (!isOpen || !departamento) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-ES').format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="modal-content modal-lg">
        <div className="modal-header">
          <div className="modal-header-icon">
            <i className="fas fa-home text-blue-500"></i>
          </div>
          <h3 className="modal-title">Departamento en {departamento.ciudad}</h3>
          <button 
            className="modal-close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="modal-body">
          <div className="departamento-details">
            
            {/* Información principal */}
            <div className="detail-section">
              <h4 className="detail-section-title">
                <i className="fas fa-info-circle"></i>
                Información General
              </h4>
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Precio:</span>
                  <span className="detail-value price">${formatPrice(departamento.precio)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Ciudad:</span>
                  <span className="detail-value">{departamento.ciudad}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Dirección:</span>
                  <span className="detail-value">{departamento.direccion}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Publicado:</span>
                  <span className="detail-value">{formatDate(departamento.created_at)}</span>
                </div>
              </div>
            </div>

            {/* Características */}
            <div className="detail-section">
              <h4 className="detail-section-title">
                <i className="fas fa-th-large"></i>
                Características
              </h4>
              <div className="caracteristicas-grid">
                <div className="caracteristica-item">
                  <i className="fas fa-bed"></i>
                  <span>{departamento.num_habitaciones} habitaciones</span>
                </div>
                <div className="caracteristica-item">
                  <i className="fas fa-bath"></i>
                  <span>{departamento.num_banos} baños</span>
                </div>
                {departamento.cocina && (
                  <div className="caracteristica-item">
                    <i className="fas fa-utensils"></i>
                    <span>Cocina equipada</span>
                  </div>
                )}
                {departamento.nevera && (
                  <div className="caracteristica-item">
                    <i className="fas fa-snowflake"></i>
                    <span>Nevera incluida</span>
                  </div>
                )}
                {departamento.muebles && (
                  <div className="caracteristica-item">
                    <i className="fas fa-couch"></i>
                    <span>Amueblado</span>
                  </div>
                )}
              </div>
            </div>

            {/* Descripción */}
            {departamento.descripcion && (
              <div className="detail-section">
                <h4 className="detail-section-title">
                  <i className="fas fa-align-left"></i>
                  Descripción
                </h4>
                <p className="descripcion-text">{departamento.descripcion}</p>
              </div>
            )}

            {/* Servicios adicionales */}
            {(() => {
              // Parsear otros_servicios si es string, o usar directamente si ya es array
              let servicios = [];
              if (departamento.otros_servicios) {
                try {
                  if (typeof departamento.otros_servicios === 'string') {
                    servicios = JSON.parse(departamento.otros_servicios);
                  } else if (Array.isArray(departamento.otros_servicios)) {
                    servicios = departamento.otros_servicios;
                  }
                } catch (error) {
                  console.error('Error parsing otros_servicios:', error);
                  servicios = [];
                }
              }
              
              return servicios && servicios.length > 0 && (
                <div className="detail-section">
                  <h4 className="detail-section-title">
                    <i className="fas fa-plus-circle"></i>
                    Servicios Adicionales
                  </h4>
                  <div className="servicios-list">
                    {servicios.map((servicio, index) => (
                      <div key={index} className="servicio-item">
                        <i className="fas fa-check-circle text-green-500"></i>
                        <span>{servicio}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Información del arrendador */}
            {departamento.arrendador && (
              <div className="detail-section">
                <h4 className="detail-section-title">
                  <i className="fas fa-user"></i>
                  Arrendador
                </h4>
                <div className="arrendador-info">
                  <span className="arrendador-nombre">{departamento.arrendador.nombre}</span>
                  <span className="arrendador-email">{departamento.arrendador.email}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button 
            className="btn btn-secondary"
            onClick={onClose}
          >
            <i className="fas fa-times"></i>
            Cerrar
          </button>
          
          {onAplicar && (
            <button 
              className={`btn ${yaAplico ? 'btn-secondary' : 'btn-primary'}`}
              onClick={yaAplico ? undefined : () => onAplicar(departamento.id)}
              disabled={yaAplico || loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  Aplicando...
                </>
              ) : yaAplico ? (
                <>
                  <i className="fas fa-check"></i>
                  Ya aplicaste
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i>
                  Aplicar a este departamento
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalDetallesDepartamento;
