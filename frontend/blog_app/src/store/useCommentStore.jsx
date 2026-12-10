import { create } from "zustand";
import { useAuthStore } from "./useAuthStore";
import { usePostStore } from "./usePostStore";

const API_URL = "http://localhost:5000/api";

export const useCommentStore = create((set, get) => ({
  comment: null,
  comments: [],
  receivedComments: [],
  authorReceivedComments: [],
  loading: false,
  error: null,

  fetchAuthorReceivedComments: async (authorId) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(
        `${API_URL}/comments/author/${authorId}/received`,
        {
          method: "GET",
        },
      );
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al cargar los comentarios");
      set({ authorReceivedComments: data });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

  fetchReceivedComments: async () => {
    const token = useAuthStore.getState().token;
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/comments/received`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al cargar los comentarios");

      set({ receivedComments: data });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ loading: false });
    }
  },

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

  createComment: async (postId, message, parentId) => {
    const token = useAuthStore.getState().token;
    try {
      const res = await fetch(`${API_URL}/comments/post/${postId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message, parent: parentId || null }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al crear el comentario");

      if (parentId) {
        await get().fetchComments(postId);
      } else {
        set({ comments: [data.comment, ...get().comments] });
      }

      await usePostStore.getState().fetchPostById(postId);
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

      const updateComments = (list) =>
        list.map((c) => {
          if (c._id === id) {
            return { ...data, replies: c.replies || [] };
          }
          if (c.replies?.length) {
            return { ...c, replies: updateComments(c.replies) };
          }
          return c;
        });

      set({
        comment: data,
        comments: updateComments(get().comments),
        receivedComments: get().receivedComments.map((c) =>
          c._id === id ? data : c,
        ),
        authorReceivedComments: get().authorReceivedComments.map((c) =>
          c._id === id ? data : c,
        ),
      });
      return data;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  updateComment: async (id, commentData) => {
    const token = useAuthStore.getState().token;

    try {
      const res = await fetch(`${API_URL}/comments/${id}`, {
        method: "PUT",
        headers: { 
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: commentData.message }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al actualizar el comentario");

      const updateComments = (list) =>
        list.map((c) => {
          if (c._id === id) {
            return { ...data.comment, replies: c.replies || [] };
          }
          if (c.replies?.length) {
            return { ...c, replies: updateComments(c.replies) };
          }
          return c;
        });
      
      set({
        comment: data.comment,
        comments: updateComments(get().comments),
        receivedComments: get().receivedComments.map((c) =>
          c._id === id ? data.comment : c,
        ),
        authorReceivedComments: get().authorReceivedComments.map((c) =>
          c._id === id ? data.comment : c,
        ),
      });
      return data.comment;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteComment: async (id, postId) => {
    const token = useAuthStore.getState().token;
    try {
      const res = await fetch(`${API_URL}/comments/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Error al eliminar");
      const removeComments = (list) =>
        list
          .filter((c) => c._id !== id)
          .map((c) => ({ ...c, replies: removeComments(c.replies || []) }));
  
      const removeFromFlat = (list) => {
        const children = {};
        list.forEach((c) => {
          const parentId = c.parent?.toString();
          if (parentId) {
            children[parentId] = children[parentId] || [];
            children[parentId].push(c._id.toString());
          }
        });
        const idsToDelete = [id];
        for (let i = 0; i < idsToDelete.length; i++) {
          idsToDelete.push(...(children[idsToDelete[i]] || []));
        }
        return list.filter((c) => !idsToDelete.includes(c._id.toString()));
      };
  
      set({
        comment: get().comment?._id === id ? null : get().comment,
        comments: removeComments(get().comments),
        receivedComments: removeFromFlat(get().receivedComments),
        authorReceivedComments: removeFromFlat(get().authorReceivedComments),
      });
  
      await usePostStore.getState().fetchPostById(postId);
      return data;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },
}));
