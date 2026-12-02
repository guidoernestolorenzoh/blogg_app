import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";

const API_URL = "http://localhost:5000/api";

export const useCommentStore = create((set, get) => ({
  comment: null,
  comments: [],
  loading: false,
  error: null,


  fetchComments: async (postId) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/comments/post/${postId}`, {
        method: "GET",
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al cargar los comentarios");

      set({ comments: data });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  createComment: async (postId, message) => {
    const token = useAuthStore.getState().token;
    try {
      const res = await fetch(`${API_URL}/comments/post/${postId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al crear el comentario");

      set({ comments: [data.comment, ...get().comments] });

      return data.comment;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  likeComment: async (id) => {
    const token = useAuthStore.getState().token;
    try {
      const res = await fetch(`${API_URL}/comments/${id}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al dar like");
      set({
        comment: data,
        comments: get().comments.map((p) =>
          p._id === id ? { ...data, replies: p.replies } : p
        ),
      });
      return data;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));
