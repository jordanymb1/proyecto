import React, { useState } from 'react';

const ModalCrearUsuario = ({ show, onConfirm, onCancel }) => {
  const [datos, setDatos] = useState({
    nombre: '',
    email: '',
    password: '',
    rol: 'administrador'
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatos(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error del campo al cambiar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!datos.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    }
    
    if (!datos.email.trim()) {
      newErrors.email = 'El email es requerido';
    } else if (!/\S+@\S+\.\S+/.test(datos.email)) {
      newErrors.email = 'El email no es válido';
    }
    
    if (!datos.password.trim()) {
      newErrors.password = 'La contraseña es requerida';
    } else if (datos.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      onConfirm(datos);
      // Limpiar formulario
      setDatos({
        nombre: '',
        email: '',
        password: '',
        rol: 'administrador'
      });
      setErrors({});
    }
  };

  const handleCancel = () => {
    setDatos({
      nombre: '',
      email: '',
      password: '',
      rol: 'administrador'
    });
    setErrors({});
    onCancel();
  };

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content modal-lg">
        <div className="modal-header">
          <h3>Crear Nuevo Usuario</h3>
          <button 
            type="button" 
            className="modal-close"
            onClick={handleCancel}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="nombre">Nombre Completo</label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={datos.nombre}
                onChange={handleChange}
                className={`form-control ${errors.nombre ? 'error' : ''}`}
                placeholder="Ingresa el nombre completo"
                autoFocus
              />
              {errors.nombre && <span className="error-text">{errors.nombre}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Correo Electrónico</label>
              <input
                type="email"
                id="email"
                name="email"
                value={datos.email}
                onChange={handleChange}
                className={`form-control ${errors.email ? 'error' : ''}`}
                placeholder="usuario@ejemplo.com"
              />
              {errors.email && <span className="error-text">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                type="password"
                id="password"
                name="password"
                value={datos.password}
                onChange={handleChange}
                className={`form-control ${errors.password ? 'error' : ''}`}
                placeholder="Mínimo 6 caracteres"
              />
              {errors.password && <span className="error-text">{errors.password}</span>}
            </div>

            <div className="form-info">
              <i className="fas fa-info-circle"></i>
              <p>Se creará un nuevo usuario administrador con estas credenciales.</p>
            </div>
          </div>

          <div className="modal-footer">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={handleCancel}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
            >
              <i className="fas fa-user-plus"></i>
              Crear Usuario
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalCrearUsuario;
