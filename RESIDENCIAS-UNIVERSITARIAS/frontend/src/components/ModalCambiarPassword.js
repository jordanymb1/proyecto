// src/components/ModalCambiarPassword.js
import React, { useState } from 'react';
import api from '../Api';
import '../styles/ModalCambiarPassword.css';

const ModalCambiarPassword = ({ show, onClose }) => {
  const [formData, setFormData] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords({
      ...showPasswords,
      [field]: !showPasswords[field]
    });
  };

  const validatePassword = (password) => {
    const minLength = password.length >= 6;
    
    return {
      minLength,
      isValid: minLength
    };
  };

  const passwordValidation = validatePassword(formData.new_password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (formData.new_password !== formData.new_password_confirmation) {
      setError('Las contraseñas nuevas no coinciden');
      setLoading(false);
      return;
    }

    if (!passwordValidation.isValid) {
      setError('La nueva contraseña no cumple con los requisitos de seguridad');
      setLoading(false);
      return;
    }

    try {
      await api.post('/profile/change-password', formData);
      setSuccess('Contraseña cambiada exitosamente');
      
      setTimeout(() => {
        setFormData({
          current_password: '',
          new_password: '',
          new_password_confirmation: ''
        });
        onClose();
      }, 1500);
    } catch (error) {
      setError(error.response?.data?.message || 'Error al cambiar la contraseña');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-small" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            <i className="fas fa-lock"></i>
            Cambiar Contraseña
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

          {success && (
            <div className="alert alert-success">
              <i className="fas fa-check-circle"></i>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Contraseña actual */}
            <div className="form-group">
              <label>
                <i className="fas fa-key"></i>
                Contraseña actual *
              </label>
              <div className="password-input">
                <input
                  type={showPasswords.current ? 'text' : 'password'}
                  name="current_password"
                  value={formData.current_password}
                  onChange={handleInputChange}
                  required
                  className="form-control"
                  placeholder="Ingresa tu contraseña actual"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePasswordVisibility('current')}
                >
                  <i className={`fas ${showPasswords.current ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            {/* Nueva contraseña */}
            <div className="form-group">
              <label>
                <i className="fas fa-lock"></i>
                Nueva contraseña *
              </label>
              <div className="password-input">
                <input
                  type={showPasswords.new ? 'text' : 'password'}
                  name="new_password"
                  value={formData.new_password}
                  onChange={handleInputChange}
                  required
                  className="form-control"
                  placeholder="Ingresa la nueva contraseña"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePasswordVisibility('new')}
                >
                  <i className={`fas ${showPasswords.new ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
              
              {/* Indicador de fuerza de contraseña */}
              {formData.new_password && (
                <div className="password-strength">
                  <div className="strength-label">
                    <span>Fuerza de la contraseña:</span>
                    <span className={`strength-text ${passwordValidation.isValid ? 'strong' : 'weak'}`}>
                      {passwordValidation.isValid ? 'Buena' : 'Débil'}
                    </span>
                  </div>
                  <div className="strength-bar-container">
                    <div className={`strength-bar ${passwordValidation.isValid ? 'strong' : 'weak'}`}></div>
                  </div>
                </div>
              )}
              
              {/* Validación de contraseña */}
              {formData.new_password && (
                <div className="password-requirements">
                  <div className="requirements-title">
                    <i className="fas fa-shield-alt"></i>
                    Requisitos de la contraseña
                  </div>
                  <ul className="requirements-list">
                    <li className={`requirement-item ${passwordValidation.minLength ? 'valid' : 'pending'}`}>
                      <div className="requirement-icon"></div>
                      Mínimo 6 caracteres
                    </li>
                  </ul>
                </div>
              )}
            </div>

            {/* Confirmar nueva contraseña */}
            <div className="form-group">
              <label>
                <i className="fas fa-lock"></i>
                Confirmar nueva contraseña *
              </label>
              <div className="password-input">
                <input
                  type={showPasswords.confirm ? 'text' : 'password'}
                  name="new_password_confirmation"
                  value={formData.new_password_confirmation}
                  onChange={handleInputChange}
                  required
                  className="form-control"
                  placeholder="Confirma la nueva contraseña"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => togglePasswordVisibility('confirm')}
                >
                  <i className={`fas ${showPasswords.confirm ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
              {formData.new_password_confirmation && formData.new_password !== formData.new_password_confirmation && (
                <small className="text-danger">
                  <i className="fas fa-exclamation-triangle"></i>
                  Las contraseñas no coinciden
                </small>
              )}
            </div>

            <div className="modal-actions">
              <button type="button" onClick={onClose} className="btn btn-secondary">
                Cancelar
              </button>
              <button 
                type="submit" 
                disabled={loading || !passwordValidation.isValid || formData.new_password !== formData.new_password_confirmation} 
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Cambiando...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save"></i>
                    Cambiar Contraseña
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ModalCambiarPassword;
