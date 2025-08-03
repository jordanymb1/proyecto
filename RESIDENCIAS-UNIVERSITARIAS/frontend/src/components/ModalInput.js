import React, { useState, useEffect } from 'react';

const ModalInput = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  titulo = "Ingrese información", 
  label = "Mensaje:",
  placeholder = "Escribe aquí...",
  textoSubmit = "Enviar",
  textoCancel = "Cancelar",
  requerido = false,
  multilinea = false,
  valorInicial = ""
}) => {
  const [valor, setValor] = useState(valorInicial);

  useEffect(() => {
    if (isOpen) {
      setValor(valorInicial);
    }
  }, [isOpen, valorInicial]);

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (requerido && !valor.trim()) {
      return;
    }
    
    onSubmit(valor.trim());
    onClose();
    setValor("");
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !multilinea && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div className="modal-content">
        <form onSubmit={handleSubmit}>
          <div className="modal-header">
            <div className="modal-header-icon">
              <i className="fas fa-edit text-blue-500"></i>
            </div>
            <h3 className="modal-title">{titulo}</h3>
            <button 
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Cerrar"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>

          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">{label}</label>
              {multilinea ? (
                <textarea
                  className="form-input"
                  placeholder={placeholder}
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  required={requerido}
                  rows={4}
                  autoFocus
                />
              ) : (
                <input
                  type="text"
                  className="form-input"
                  placeholder={placeholder}
                  value={valor}
                  onChange={(e) => setValor(e.target.value)}
                  onKeyDown={handleKeyDown}
                  required={requerido}
                  autoFocus
                />
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button 
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              {textoCancel}
            </button>
            <button 
              type="submit"
              className="btn btn-primary"
              disabled={requerido && !valor.trim()}
            >
              <i className="fas fa-check"></i>
              {textoSubmit}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalInput;
