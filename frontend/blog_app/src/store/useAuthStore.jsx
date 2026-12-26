import { create } from "zustand";
import { usePostStore } from "./usePostStore";

const API_URL = "http://localhost:5000/api";

const savedToken = localStorage.getItem("token");

export const useAuthStore = create((set, get) => ({
  token: savedToken,
  loading: !!savedToken,
  user: null,
  authorProfile: null,

  register: async (name, email, password) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem("token", data.token);
    set({ user: data.user, token: data.token });
    return data.user;
  },
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem("token", data.token);
    set({ user: data.user, token: data.token });
    return data.user;
  },
  loginWithGoogle: async (credential) => {
    const res = await fetch(`${API_URL}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    localStorage.setItem("token", data.token);
    set({ user: data.user, token: data.token });
    return data.user;
  },
  changePassword: async (password, newPassword, confirmPassword) => {
    const token = get().token;
    const res = await fetch(`${API_URL}/auth/change-password`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password, newPassword, confirmPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    return data;
  },
  forgotPassword: async (email) => {
    const res = await fetch(`${API_URL}/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    return data;
  },
  resetPassword: async (token, newPassword, confirmPassword) => {
    const res = await fetch(`${API_URL}/auth/reset-password/${token}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ newPassword, confirmPassword }),
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message);

    return data;
  },
  logout: () => {
    localStorage.removeItem("token");
    set({ user: null, token: null });
  },
  loadUser: async () => {
    const token = get().token;
    if (!token) {
      set({ loading: false });
      return;
    }
    set({ loading: true });

    try {
      const res = await fetch(`${API_URL}/auth/me`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        get().logout();
        return;
      }

      if (!res.ok) {
        console.error("Error al cargar el usuario", res.status);
        return;
      }
      const data = await res.json();
      set({ user: data });
    } catch (error) {
      console.error("No se pudo conectar con el servidor", error);
    } finally {
      set({ loading: false });
    }
  },

  toggleFollow: async (authorId) => {
    const token = useAuthStore.getState().token;
    try {
      const res = await fetch(`${API_URL}/auth/${authorId}/follow`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al dar seguir al author");

      const user = get().user;
      const following = user?.following || [];
      const id = authorId.toString();

      set({
        user: user
          ? {
              ...user,
              following: data.isFollowing
                ? [...following, id]
                : following.filter((f) => f.toString() !== id),
            }
          : user,
      });

      const updateAuthor = (p) => {
        if (p.author?._id?.toString() !== id) return p;
        const followers = p.author.followers || [];
        return {
          ...p,
          author: {
            ...p.author,
            followers: data.isFollowing
              ? [...followers, user._id]
              : followers.filter((f) => f.toString() !== user._id.toString()),
          },
        };
      };

      const postStore = usePostStore.getState();
      usePostStore.setState({
        posts: postStore.posts.map(updateAuthor),
        sidebarPosts: postStore.sidebarPosts.map(updateAuthor),
        post: postStore.post ? updateAuthor(postStore.post) : postStore.post,
      });

      if (get().authorProfile) {
        await get().fetchAuthorProfile(get().authorProfile._id);
      }

      return data;
    } catch (error) {
      set({ error: error.message });
      throw error;
    }
  },

  fetchAuthorProfile: async (id) => {
    const res = await fetch(`${API_URL}/auth/author/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Error al obtener el autor");
    set({ authorProfile: data });
    return data;
  },
}));
