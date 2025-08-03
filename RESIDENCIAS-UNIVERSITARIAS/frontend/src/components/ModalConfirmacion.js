import React from 'react';

const ModalConfirmacion = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  titulo = "Confirmar Acción", 
  mensaje = "¿Estás seguro de que deseas continuar?",
  textoConfirmar = "Confirmar",
  textoCancel = "Cancelar",
  tipo = "danger" // danger, warning, info
}) => {
  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const getIconClass = () => {
    switch (tipo) {
      case 'danger': return 'fas fa-exclamation-triangle text-red-500';
      case 'warning': return 'fas fa-exclamation-circle text-yellow-500';
      case 'info': return 'fas fa-info-circle text-blue-500';
      default: return 'fas fa-question-circle text-gray-500';
    }
  };

  const getButtonClass = () => {
    switch (tipo) {
      case 'danger': return 'btn btn-danger';
      case 'warning': return 'btn btn-warning';
      case 'info': return 'btn btn-primary';
      default: return 'btn btn-primary';
    }
  };

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="modal-content modal-sm">
        <div className="modal-header">
          <div className="modal-header-icon">
            <i className={getIconClass()}></i>
          </div>
          <h3 className="modal-title">{titulo}</h3>
          <button 
            className="modal-close"
            onClick={onClose}
            aria-label="Cerrar"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-message">{mensaje}</p>
        </div>

        <div className="modal-footer">
          <button 
            className="btn btn-secondary"
            onClick={onClose}
          >
            {textoCancel}
          </button>
          <button 
            className={getButtonClass()}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalConfirmacion;
