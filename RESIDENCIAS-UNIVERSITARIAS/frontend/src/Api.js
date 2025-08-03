// src/Api.js
import axios from "axios";

// Usa la URL desde las variables de entorno definidas en frontend/.env
const api = axios.create({
  baseURL: (process.env.REACT_APP_API_URL || "http://localhost:8000") + "/api",
  timeout: 30000, // 30 segundos de timeout (aumentado desde 10)
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  }
});

// Agrega automáticamente el token (si existe) en cada petición
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    
    // Configurar headers básicos
    config.headers = config.headers || {};
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    
    // NO tocar Content-Type si es FormData - axios lo manejará automáticamente
    if (config.data instanceof FormData) {
      console.log('🔥 FormData detectado - dejando que axios maneje Content-Type');
      // Eliminar cualquier Content-Type que pueda interferir
      delete config.headers['Content-Type'];
    } else {
      // Solo para requests normales (JSON)
      config.headers['Content-Type'] = 'application/json';
      config.headers['Accept'] = 'application/json';
    }
    
    console.log('🔑 Request interceptor:', {
      url: config.url,
      method: config.method,
      hasToken: !!token,
      isFormData: config.data instanceof FormData,
      headers: config.headers
    });
    
    return config;
  },
  (error) => {
    console.error('❌ Error en interceptor de request:', error);
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas y errores
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', {
      url: response.config.url,
      method: response.config.method,
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    // Si es error 401 (no autorizado), limpiar token y redirigir
    if (error.response?.status === 401) {
      console.warn('🚨 Token inválido o expirado. Limpiando sesión...');
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/login";
    }
    
    // Si es error de conexión
    if (error.code === 'ECONNREFUSED' || error.message.includes('Network Error')) {
      console.error('🔌 Error de conexión con el backend. Verifica que esté ejecutándose en localhost:8000');
    }
    
    return Promise.reject(error);
  }
);

export default api;
