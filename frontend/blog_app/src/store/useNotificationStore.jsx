import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";

const API_URL = "http://localhost:5000/api";

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  loading: false,
  error: null,

  fetchMyNotifications: async () => {
    const token = useAuthStore.getState().token;
   
      set({ loading: true, error: null });
      try {
        const res = await fetch(`${API_URL}/notifications`, {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.message || "Error al cargar las notificaciones");

        set({ notifications: data });
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }    
  },
  
  markAllAsRead: async () => {
    const token = useAuthStore.getState().token;
   
      set({ loading: true, error: null });
      try {
        const res = await fetch(`${API_URL}/notifications/read-all`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.message || "Error al cargar las notificaciones");

        set({ notifications: get().notifications.map(n => ({ ...n, isRead: true })) });
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }    
  },
  
  markAsRead: async (id) => {
    const token = useAuthStore.getState().token;
   
      set({ loading: true, error: null });
      try {
        const res = await fetch(`${API_URL}/notifications/${id}/read`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.message || "Error al cargar las notificaciones");

        set({ notifications: get().notifications.map(n => n._id === id ? { ...n, isRead: true } : n) });
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }    
  },
  
  deleteReadNotifications: async () => {
    const token = useAuthStore.getState().token;
   
      set({ loading: true, error: null });
      try {
        const res = await fetch(`${API_URL}/notifications/read`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.message || "Error al cargar las notificaciones");

        set({ notifications: get().notifications.filter((n) => !n.isRead)});
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ loading: false });
      }    
  },
}));
