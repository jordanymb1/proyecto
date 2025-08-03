import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../Api';

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "estudiante",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
    // Limpiar mensajes al escribir
    if (error) setError("");
    if (success) setSuccess("");
  };

  const validateForm = () => {
    if (formData.nombre.trim().length < 2) {
      setError("El nombre debe tener al menos 2 caracteres");
      return false;
    }
    
    if (formData.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Por favor ingresa un email válido");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/register", {
        nombre: formData.nombre.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        rol: formData.rol,
      });

      setSuccess("¡Registro exitoso! Redirigiendo...");
      
      // Guardar token y datos del usuario
      localStorage.setItem("token", response.data.access_token);
      localStorage.setItem("usuario", JSON.stringify(response.data.usuario));
      
      // Redirigir después de un breve delay
      setTimeout(() => {
        navigate("/home");
      }, 1500);
      
    } catch (error) {
      console.error("Error de registro:", error);
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.data?.errors) {
        const errores = Object.values(error.response.data.errors).flat();
        setError(errores.join(", "));
      } else {
        setError("Error en el registro. Por favor, intenta de nuevo.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        
        {/* Header/Logo */}
        <div className="register-header">
          <div className="register-logo">
            <h1>Residencias Universitarias</h1>
            <p>Sistema de Gestión de Alojamiento</p>
          </div>
        </div>

        {/* Formulario de Registro */}
        <div className="register-card">
          <h2 className="register-title">Crear Nueva Cuenta</h2>
          <p className="register-subtitle">Completa el formulario para comenzar</p>

          {/* Mensajes de estado */}
          {error && (
            <div className="register-alert alert-error">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </div>
          )}
          
          {success && (
            <div className="register-alert alert-success">
              <i className="fas fa-check-circle"></i>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="register-form">
            
            {/* Grid de campos principales */}
            <div className="register-form-grid">
              <div className="form-group">
                <label className="form-label">Nombre Completo</label>
                <input
                  type="text"
                  name="nombre"
                  className="form-input"
                  placeholder="Tu nombre completo"
                  value={formData.nombre}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  autoComplete="name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Correo Electrónico</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  placeholder="tu@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Tipo de Usuario</label>
              <select 
                name="rol" 
                className="form-select"
                value={formData.rol} 
                onChange={handleChange}
                disabled={loading}
              >
                <option value="estudiante">👨‍🎓 Estudiante</option>
                <option value="arrendador">🏠 Arrendador</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="Mínimo 6 caracteres"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                minLength="6"
                autoComplete="new-password"
              />
            </div>

            {/* Información del rol seleccionado */}
            <div className="alert alert-info">
              {formData.rol === 'estudiante' ? (
                <>
                  <i className="fas fa-graduation-cap"></i>
                  <span><strong>Como Estudiante:</strong> Podrás buscar y aplicar a departamentos disponibles.</span>
                </>
              ) : (
                <>
                  <i className="fas fa-home"></i>
                  <span><strong>Como Arrendador:</strong> Podrás publicar departamentos y gestionar aplicaciones.</span>
                </>
              )}
            </div>

            <button 
              type="submit" 
              className="register-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner"></div>
                  Creando cuenta...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus"></i>
                  Crear Cuenta
                </>
              )}
            </button>
          </form>

          <div className="register-divider">
            <p>¿Ya tienes una cuenta?</p>
            <Link to="/login" className="register-login-link">
              <i className="fas fa-sign-in-alt"></i>
              Iniciar Sesión
            </Link>
          </div>
        </div>

        {/* Footer info */}
        <div className="register-footer">
          <p>Sistema seguro y confiable para estudiantes y arrendadores</p>
        </div>
      </div>
    </div>
  );
}
