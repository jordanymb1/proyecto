import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [localError, setLocalError] = useState("");
  const navigate = useNavigate();
  
  // Usar el store de autenticación
  const { login, loading, clearError } = useAuthStore();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Limpiar errores al escribir
    if (localError) setLocalError("");
    clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");

    const result = await login(formData);
    
    if (result.success) {
      navigate("/home");
    } else {
      setLocalError(result.error);
    }
  };

  return (
    <div className="login-container">
      <div className="login-wrapper">
          <div className="login-header">
            <div className="login-logo">
              <h1>🏠 Residencias Universitarias</h1>
            <p>Tu hogar perfecto te está esperando</p>
          </div>
        </div>
        
        <div className="login-card">
          <h2 className="login-title">Bienvenido de Nuevo</h2>

          {localError && (
            <div className="login-alert alert-error">
              <i className="fas fa-exclamation-triangle"></i>
              <span>{localError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-envelope"></i>
                Correo Electrónico
              </label>
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="estudiante@universidad.edu"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                <i className="fas fa-lock"></i>
                Contraseña
              </label>
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner small"></div>
                  Iniciando Sesión...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-in-alt"></i>
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>

          <div className="login-divider">
            <p>¿No tienes una cuenta?</p>
            <Link to="/register" className="login-register-link">
              <i className="fas fa-user-plus"></i>
              Regístrate aquí
            </Link>
          </div>
        </div>
        
        {/* Footer info */}
        <div className="login-footer">
          <p>Sistema seguro y confiable para estudiantes y arrendadores</p>
        </div>
      </div>
    </div>
  );
}

export default Login;