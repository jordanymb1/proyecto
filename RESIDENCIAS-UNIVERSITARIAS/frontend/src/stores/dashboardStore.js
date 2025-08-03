// src/stores/dashboardStore.js
import { create } from 'zustand';

export const useDashboardStore = create((set, get) => ({
  // Estado compartido entre dashboards
  loading: false,
  error: null,
  success: null,
  
  // Datos generales
  departamentos: [],
  aplicaciones: [],
  usuarios: [],
  estadisticas: {},

  // UI State
  modalConfirmacion: {
    show: false,
    type: 'info',
    titulo: '',
    mensaje: '',
    onConfirm: null
  },
  
  modalInput: {
    show: false,
    titulo: '',
    mensaje: '',
    placeholder: '',
    value: '',
    onConfirm: null,
    required: false,
    multiline: false
  },

  // Acciones
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setSuccess: (success) => set({ success }),
  
  setDepartamentos: (departamentos) => set({ departamentos }),
  setAplicaciones: (aplicaciones) => set({ aplicaciones }),
  setUsuarios: (usuarios) => set({ usuarios }),
  setEstadisticas: (estadisticas) => set({ estadisticas }),

  // Modal actions
  showModalConfirmacion: (config) => set({ 
    modalConfirmacion: { show: true, ...config } 
  }),
  hideModalConfirmacion: () => set({ 
    modalConfirmacion: { show: false, type: 'info', titulo: '', mensaje: '', onConfirm: null } 
  }),

  showModalInput: (config) => set({ 
    modalInput: { show: true, ...config } 
  }),
  hideModalInput: () => set({ 
    modalInput: { 
      show: false, 
      titulo: '', 
      mensaje: '', 
      placeholder: '', 
      value: '', 
      onConfirm: null, 
      required: false, 
      multiline: false 
    } 
  }),

  // Limpiar mensajes después de un tiempo
  clearMessages: () => {
    setTimeout(() => {
      set({ error: null, success: null });
    }, 5000);
  },

  // Reset store
  reset: () => set({
    loading: false,
    error: null,
    success: null,
    departamentos: [],
    aplicaciones: [],
    usuarios: [],
    estadisticas: {},
    modalConfirmacion: { show: false, type: 'info', titulo: '', mensaje: '', onConfirm: null },
    modalInput: { show: false, titulo: '', mensaje: '', placeholder: '', value: '', onConfirm: null, required: false, multiline: false }
  })
}));
