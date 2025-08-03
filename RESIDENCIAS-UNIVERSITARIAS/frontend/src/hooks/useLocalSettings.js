// src/hooks/useLocalSettings.js
import { useState, useEffect } from 'react';

const useLocalSettings = () => {
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    hidden_sections: []
  });

  // Cargar configuraciones desde localStorage al inicializar
  useEffect(() => {
    const loadSettings = () => {
      const theme = localStorage.getItem('theme') || 'light';
      const notifications = localStorage.getItem('notifications') !== 'false';
      const hidden_sections = JSON.parse(localStorage.getItem('hidden_sections') || '[]');
      
      const loadedSettings = {
        theme,
        notifications,
        hidden_sections
      };
      
      console.log('🔧 useLocalSettings - Loading settings:', loadedSettings);
      
      setSettings(loadedSettings);
      
      // Aplicar tema al cargar
      applyTheme(theme);
    };

    loadSettings();
    
    // Escuchar cambios en localStorage (solo funciona entre pestañas)
    const handleStorageChange = (e) => {
      if (e.key === 'hidden_sections' || e.key === 'theme' || e.key === 'notifications') {
        console.log('🔄 localStorage changed, reloading settings');
        loadSettings();
      }
    };
    
    // Escuchar evento personalizado para actualizaciones en la misma pestaña
    const handleSettingsUpdate = () => {
      console.log('🔄 Custom settings update event');
      loadSettings();
    };
    
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localSettingsUpdated', handleSettingsUpdate);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localSettingsUpdated', handleSettingsUpdate);
    };
  }, []);

  // Aplicar tema al DOM
  const applyTheme = (theme) => {
    const root = document.documentElement;
    // Solo tema claro disponible
    root.classList.add('light-theme');
    root.classList.remove('dark-theme');
  };

  // Actualizar configuración específica
  const updateSetting = (key, value) => {
    const newSettings = {
      ...settings,
      [key]: value
    };
    
    setSettings(newSettings);
    localStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value.toString());
    
    // Aplicar tema si se cambió
    if (key === 'theme') {
      applyTheme(value);
    }
  };

  // Actualizar múltiples configuraciones
  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    
    // Guardar cada configuración en localStorage
    Object.entries(newSettings).forEach(([key, value]) => {
      localStorage.setItem(key, typeof value === 'object' ? JSON.stringify(value) : value.toString());
    });
    
    // Aplicar tema si se cambió
    if (newSettings.theme) {
      applyTheme(newSettings.theme);
    }
  };

  // Obtener configuración específica
  const getSetting = (key) => {
    return settings[key];
  };

  // Verificar si una sección está oculta
  const isSectionHidden = (sectionKey) => {
    return settings.hidden_sections.includes(sectionKey);
  };

  // Alternar visibilidad de una sección
  const toggleSection = (sectionKey) => {
    const updatedSections = settings.hidden_sections.includes(sectionKey)
      ? settings.hidden_sections.filter(s => s !== sectionKey)
      : [...settings.hidden_sections, sectionKey];
    
    updateSetting('hidden_sections', updatedSections);
  };

  // Función para forzar la recarga de configuraciones
  const reloadSettings = () => {
    const theme = localStorage.getItem('theme') || 'light';
    const notifications = localStorage.getItem('notifications') !== 'false';
    const hidden_sections = JSON.parse(localStorage.getItem('hidden_sections') || '[]');
    
    const loadedSettings = {
      theme,
      notifications,
      hidden_sections
    };
    
    console.log('🔄 Forced reload settings:', loadedSettings);
    setSettings(loadedSettings);
    applyTheme(theme);
    
    // Disparar evento personalizado para notificar a otros componentes
    window.dispatchEvent(new CustomEvent('localSettingsUpdated'));
  };

  return {
    settings,
    updateSetting,
    updateSettings,
    getSetting,
    isSectionHidden,
    toggleSection,
    reloadSettings,
    applyTheme
  };
};

export default useLocalSettings;
