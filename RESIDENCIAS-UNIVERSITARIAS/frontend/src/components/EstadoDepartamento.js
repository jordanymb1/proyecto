import React from 'react';

const EstadoDepartamento = ({ estado, showText = true, size = 'normal' }) => {
  const getEstadoConfig = (estado) => {
    switch (estado) {
      case 'disponible':
        return {
          class: 'badge-success',
          icon: 'fas fa-check-circle',
          text: 'Disponible',
          color: '#10b981'
        };
      case 'alquilado':
        return {
          class: 'badge-info',
          icon: 'fas fa-user-check',
          text: 'Alquilado',
          color: '#3b82f6'
        };
      case 'no_disponible':
        return {
          class: 'badge-warning',
          icon: 'fas fa-pause-circle',
          text: 'No Disponible',
          color: '#f59e0b'
        };
      case 'mantenimiento':
        return {
          class: 'badge-secondary',
          icon: 'fas fa-tools',
          text: 'Mantenimiento',
          color: '#6b7280'
        };
      case 'eliminado':
        return {
          class: 'badge-danger',
          icon: 'fas fa-trash',
          text: 'Eliminado',
          color: '#ef4444'
        };
      default:
        return {
          class: 'badge-info',
          icon: 'fas fa-question-circle',
          text: estado || 'Desconocido',
          color: '#6b7280'
        };
    }
  };

  const config = getEstadoConfig(estado);
  const sizeClass = size === 'small' ? 'badge-sm' : size === 'large' ? 'badge-lg' : '';

  return (
    <span 
      className={`badge ${config.class} ${sizeClass}`}
      style={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        gap: '4px',
        color: 'white',
        backgroundColor: config.color
      }}
    >
      <i className={config.icon} style={{ fontSize: size === 'small' ? '10px' : '12px' }}></i>
      {showText && <span>{config.text}</span>}
    </span>
  );
};

export default EstadoDepartamento;
