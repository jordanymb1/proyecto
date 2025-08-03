// Debug temporal - src/components/DebugAplicaciones.js
import React, { useState } from 'react';
import api from '../Api';

const DebugAplicaciones = () => {
  const [debugData, setDebugData] = useState(null);
  const [loading, setLoading] = useState(false);

  const ejecutarDebug = async () => {
    setLoading(true);
    try {
      console.log('🔍 Ejecutando debug de aplicaciones...');
      
      // 1. Debug endpoint
      const debugResponse = await api.get('/debug/aplicaciones');
      console.log('📊 Debug data:', debugResponse.data);
      
      // 2. Endpoint normal
      const normalResponse = await api.get('/mis-aplicaciones');
      console.log('📋 Aplicaciones normales:', normalResponse.data);
      
      setDebugData({
        debug: debugResponse.data,
        normal: normalResponse.data
      });
      
    } catch (error) {
      console.error('❌ Error en debug:', error);
      setDebugData({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', border: '2px solid #ccc', margin: '20px' }}>
      <h3>🔧 Debug de Aplicaciones</h3>
      
      <button 
        onClick={ejecutarDebug} 
        disabled={loading}
        style={{
          padding: '10px 20px',
          backgroundColor: '#007bff',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: loading ? 'not-allowed' : 'pointer'
        }}
      >
        {loading ? 'Ejecutando...' : 'Ejecutar Debug'}
      </button>

      {debugData && (
        <div style={{ marginTop: '20px' }}>
          <h4>📊 Resultados:</h4>
          <pre style={{ 
            backgroundColor: '#f8f9fa', 
            padding: '15px', 
            borderRadius: '5px',
            overflow: 'auto',
            maxHeight: '400px'
          }}>
            {JSON.stringify(debugData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default DebugAplicaciones;
