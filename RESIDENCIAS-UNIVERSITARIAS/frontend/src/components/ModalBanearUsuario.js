import React, { useState, useEffect } from 'react';

const ModalBanearUsuario = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  usuario = null
}) => {
  const [motivo, setMotivo] = useState('');
  const [tipoBaneo, setTipoBaneo] = useState('temporal');
  const [dias, setDias] = useState('30');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMotivo('');
      setTipoBaneo('temporal');
      setDias('30');
      setLoading(false);
    }
  }, [isOpen]);

  if (!isOpen || !usuario) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !loading) {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!motivo.trim()) {
      alert('El motivo es requerido');
      return;
    }

    if (tipoBaneo === 'temporal' && (!dias || parseInt(dias) <= 0)) {
      alert('Para un baneo temporal, ingresa un número de días válido');
      return;
    }
    
    setLoading(true);
    
    try {
      const baneoData = {
        motivo: motivo.trim(),
        tipo: tipoBaneo
      };
      
      // Si es temporal, calcular fecha_fin
      if (tipoBaneo === 'temporal') {
        const fechaFin = new Date();
        fechaFin.setDate(fechaFin.getDate() + parseInt(dias));
        baneoData.fecha_fin = fechaFin.toISOString().split('T')[0]; // Formato YYYY-MM-DD
      }
      
      await onSubmit(baneoData);
      onClose();
    } catch (error) {
      console.error('Error en modal banear:', error);
    } finally {
      setLoading(false);
    }
  };

  const motivosComunes = [
    'Violación de términos de servicio',
    'Comportamiento inapropiado',
    'Spam o contenido no deseado',
    'Acoso a otros usuarios',
    'Uso inadecuado de la plataforma',
    'Actividad sospechosa'
  ];

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="modal-content modal-banear">
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <div className="modal-header-icon">
              <i className="fas fa-user-slash text-red-500"></i>
            </div>
            <h3 className="modal-title">Banear Usuario</h3>
            <button 
              type="button"
              className="modal-close"
              onClick={onClose}
              disabled={loading}
              aria-label="Cerrar"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="modal-body">
            <div className="usuario-info">
              <i className="fas fa-user"></i>
              <span>Usuario a banear: <strong>{usuario.nombre}</strong></span>
            </div>

            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-exclamation-triangle"></i>
                Motivo del baneo *
              </label>
              <textarea
                className="form-input"
                placeholder="Describe el motivo del baneo..."
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                required
                rows={3}
                autoFocus
                disabled={loading}
              />
              
              <div className="motivos-comunes">
                <small className="form-hint">Motivos comunes:</small>
                <div className="motivos-grid">
                  {motivosComunes.map((motivoComun, index) => (
                    <button
                      key={index}
                      type="button"
                      className="motivo-btn"
                      onClick={() => setMotivo(motivoComun)}
                      disabled={loading}
                    >
                      {motivoComun}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-clock"></i>
                Tipo de baneo
              </label>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="tipoBaneo"
                    value="temporal"
                    checked={tipoBaneo === 'temporal'}
                    onChange={(e) => setTipoBaneo(e.target.value)}
                    disabled={loading}
                  />
                  <span className="radio-label">
                    <i className="fas fa-calendar-alt"></i>
                    Temporal
                  </span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="tipoBaneo"
                    value="permanente"
                    checked={tipoBaneo === 'permanente'}
                    onChange={(e) => setTipoBaneo(e.target.value)}
                    disabled={loading}
                  />
                  <span className="radio-label">
                    <i className="fas fa-ban"></i>
                    Permanente
                  </span>
                </label>
              </div>
            </div>

            {tipoBaneo === 'temporal' && (
              <div className="form-group">
                <label className="form-label">
                  <i className="fas fa-calendar-days"></i>
                  Número de días
                </label>
                <div className="dias-input-group">
                  <input
                    type="number"
                    className="form-input"
                    placeholder="30"
                    value={dias}
                    onChange={(e) => setDias(e.target.value)}
                    min="1"
                    max="365"
                    required={tipoBaneo === 'temporal'}
                    disabled={loading}
                  />
                  <span className="input-suffix">días</span>
                </div>
                <div className="dias-presets">
                  {[7, 15, 30, 60, 90].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`preset-btn ${dias === preset.toString() ? 'active' : ''}`}
                      onClick={() => setDias(preset.toString())}
                      disabled={loading}
                    >
                      {preset}d
                    </button>
                  ))}
                </div>
                {dias && (
                  <small className="form-hint">
                    <i className="fas fa-info-circle"></i>
                    El baneo expirará el: {new Date(Date.now() + parseInt(dias) * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')}
                  </small>
                )}
              </div>
            )}

            <div className="warning-box">
              <i className="fas fa-exclamation-triangle"></i>
              <div>
                <strong>Advertencia:</strong> Esta acción bloqueará al usuario y será registrada en la bitácora.
                {tipoBaneo === 'permanente' && (
                  <span> Un baneo permanente solo puede ser revertido manualmente.</span>
                )}
              </div>
            </div>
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
              className="btn btn-danger"
              disabled={loading || !motivo.trim() || (tipoBaneo === 'temporal' && (!dias || parseInt(dias) <= 0))}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Baneando...
                </>
              ) : (
                <>
                  <i className="fas fa-user-slash"></i>
                  Banear Usuario
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalBanearUsuario;
