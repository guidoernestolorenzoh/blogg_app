import { create } from "zustand";

const API_URL = "http://localhost:5000/api";

export const useContactStore = create((set) => ({
  contact: null,
  contacts: [],
  loading: false,
  error: null,

//   fetchContact: async (contactId) => {
//     set({ loading: true, error: null });
// lleva token y protect y autorize siendo admin
//     try {
//       const res = await fetch(`${API_URL}/contact/${contactId}`, {
//         method: "GET",
//       });
//       const data = await res.json();
//       if (!res.ok)
//         throw new Error(data.message || "Error al cargar el contact");

//       set({ contact: data });
//     } catch (error) {
//       set({ error: error.message });
//     } finally {
//       set({ loading: false });
//     }
//   },
  
//   fetchContacts: async () => {
//     set({ loading: true, error: null });
//     try {
//       const res = await fetch(`${API_URL}/contact`, {
//         method: "GET",
//       });
//       const data = await res.json();
//       if (!res.ok)
//         throw new Error(data.message || "Error al cargar los contacts");

//       set({ contacts: data });
//     } catch (error) {
//       set({ error: error.message });
//     } finally {
//       set({ loading: false });
//     }
//   },

  createContact: async (name, email, message) => {
    set({ loading: true, error: null });
    try {
      const res = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.message || "Error al crear el contact");

      return data.contactUs;
    } catch (error) {
      set({ error: error.message });
      throw error;
    } finally {
      set({ loading: false });
    }
  },
}));
