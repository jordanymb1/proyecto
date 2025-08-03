// src/hooks/useArrendadorData.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../Api';

// Hook para obtener departamentos del arrendador
export const useMisDepartamentos = () => {
  return useQuery({
    queryKey: ['mis-departamentos'],
    queryFn: async () => {
      const response = await api.get('/mis-departamentos');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
};

// Hook para obtener aplicaciones recibidas
export const useAplicacionesRecibidas = () => {
  return useQuery({
    queryKey: ['aplicaciones-recibidas'],
    queryFn: async () => {
      const response = await api.get('/aplicaciones-recibidas');
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutos (más frecuente para aplicaciones)
  });
};

// Hook para crear departamento
export const useCrearDepartamento = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (departamentoData) => {
      const response = await api.post('/departamentos', departamentoData);
      return response.data;
    },
    onSuccess: () => {
      // Invalidar queries relacionadas para refrescar datos
      queryClient.invalidateQueries({ queryKey: ['mis-departamentos'] });
    },
  });
};

// Hook para actualizar departamento
export const useActualizarDepartamento = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await api.put(`/departamentos/${id}`, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mis-departamentos'] });
    },
  });
};

// Hook para eliminar departamento
export const useEliminarDepartamento = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id) => {
      const response = await api.delete(`/departamentos/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mis-departamentos'] });
    },
  });
};

// Hook para responder aplicación
export const useResponderAplicacion = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ aplicacionId, estado, comentario = '' }) => {
      const response = await api.put(`/aplicaciones/${aplicacionId}/responder`, {
        estado,
        comentario
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['aplicaciones-recibidas'] });
      queryClient.invalidateQueries({ queryKey: ['mis-departamentos'] });
    },
  });
};
