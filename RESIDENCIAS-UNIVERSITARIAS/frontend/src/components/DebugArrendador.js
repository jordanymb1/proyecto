import React, { useState, useEffect } from 'react';
import api from '../Api';

const DebugArrendador = () => {
  const [debugInfo, setDebugInfo] = useState({
    token: null,
    user: null,
    misDepartamentos: null,
    aplicaciones: null,
    createTest: null
  });
  const [loading, setLoading] = useState(false);

  const ejecutarDebug = async () => {
    setLoading(true);
    const info = {};
    
    try {
      // 1. Verificar token en localStorage
      const token = localStorage.getItem('token');
      info.token = {
        exists: !!token,
        preview: token ? token.substring(0, 30) + '...' : 'NO TOKEN',
        length: token ? token.length : 0
      };

      // 2. Verificar usuario actual
      try {
        const userResponse = await api.get('/user');
        info.user = {
          success: true,
          data: userResponse.data
        };
      } catch (error) {
        info.user = {
          success: false,
          error: error.response?.data || error.message
        };
      }

      // 3. Probar /mis-departamentos
      try {
        const deptosResponse = await api.get('/mis-departamentos');
        info.misDepartamentos = {
          success: true,
          count: deptosResponse.data.length,
          data: deptosResponse.data
        };
      } catch (error) {
        info.misDepartamentos = {
          success: false,
          error: error.response?.data || error.message
        };
      }

      // 4. Probar /aplicaciones-recibidas
      try {
        const aplicacionesResponse = await api.get('/aplicaciones-recibidas');
        info.aplicaciones = {
          success: true,
          count: aplicacionesResponse.data.length,
          data: aplicacionesResponse.data
        };
      } catch (error) {
        info.aplicaciones = {
          success: false,
          error: error.response?.data || error.message
        };
      }

      // 5. Probar crear departamento
      try {
        const testDepartamento = {
          direccion: 'Debug Test Street 123',
          ciudad: 'Debug City',
          descripcion: 'Departamento de prueba desde debug',
          precio: 999.99,
          num_habitaciones: 2,
          num_banos: 1,
          cocina: true,
          nevera: true,
          muebles: false,
          otros_servicios: ['Test Service'],
          estado: 'disponible'
        };

        const createResponse = await api.post('/departamentos', testDepartamento);
        info.createTest = {
          success: true,
          data: createResponse.data
        };
      } catch (error) {
        info.createTest = {
          success: false,
          error: error.response?.data || error.message,
          status: error.response?.status
        };
      }

    } catch (globalError) {
      info.globalError = globalError.message;
    }

    setDebugInfo(info);
    setLoading(false);
  };

  useEffect(() => {
    ejecutarDebug();
  }, []);

  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h1>🔍 Debug Arrendador</h1>
      
      <button 
        onClick={ejecutarDebug} 
        disabled={loading}
        style={{ 
          padding: '10px 20px', 
          backgroundColor: '#007bff', 
          color: 'white', 
          border: 'none', 
          borderRadius: '5px',
          marginBottom: '20px'
        }}
      >
        {loading ? 'Ejecutando...' : 'Ejecutar Debug'}
      </button>

      <div style={{ backgroundColor: '#f8f9fa', padding: '15px', borderRadius: '5px' }}>
        <h3>🔑 Token Info:</h3>
        <pre>{JSON.stringify(debugInfo.token, null, 2)}</pre>

        <h3>👤 Usuario Info:</h3>
        <pre>{JSON.stringify(debugInfo.user, null, 2)}</pre>

        <h3>🏠 Mis Departamentos:</h3>
        <pre>{JSON.stringify(debugInfo.misDepartamentos, null, 2)}</pre>

        <h3>📋 Aplicaciones Recibidas:</h3>
        <pre>{JSON.stringify(debugInfo.aplicaciones, null, 2)}</pre>

        <h3>🆕 Test Crear Departamento:</h3>
        <pre>{JSON.stringify(debugInfo.createTest, null, 2)}</pre>
      </div>
    </div>
  );
};

export default DebugArrendador;
