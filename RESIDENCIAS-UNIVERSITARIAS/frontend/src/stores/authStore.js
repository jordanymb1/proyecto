// src/stores/authStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../Api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // Estado
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      // Acciones
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      setToken: (token) => {
        set({ token, isAuthenticated: !!token });
        if (token) {
          localStorage.setItem('token', token);
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
          localStorage.removeItem('token');
          delete api.defaults.headers.common['Authorization'];
        }
      },

      setLoading: (loading) => set({ loading }),
      
      setError: (error) => set({ error }),

      login: async (credentials) => {
        set({ loading: true, error: null });
        try {
          const response = await api.post('/login', credentials);
          const { access_token, user } = response.data;
          
          get().setToken(access_token);
          get().setUser(user);
          
          return { success: true, user };
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Error al iniciar sesión';
          set({ error: errorMessage });
          return { success: false, error: errorMessage };
        } finally {
          set({ loading: false });
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false, error: null });
        localStorage.removeItem('token');
        delete api.defaults.headers.common['Authorization'];
      },

      refreshUser: async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
          set({ loading: true });
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const response = await api.get('/user');
          
          get().setToken(token);
          get().setUser(response.data);
        } catch (error) {
          console.error('Error al refrescar usuario:', error);
          get().logout();
        } finally {
          set({ loading: false });
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        token: state.token,
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);
