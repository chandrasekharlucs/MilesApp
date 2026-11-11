import { create } from "zustand";
import { api } from "../services/api";

export const useRfidStore = create((set, get) => ({
  card: null,
  loading: true,
  processing: false,

  fetchCard: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get("/rfid");
      set({ card: data, loading: false });
    } catch (e) {
      set({ card: null, loading: false });
    }
  },

  applyDigital: async () => {
    set({ processing: true });
    try {
      const { data } = await api.post("/rfid/apply-digital");
      set({ card: data });
      return data;
    } finally {
      set({ processing: false });
    }
  },

  // 👈 Backend handles the mock payment verification
  requestPhysical: async (paymentId) => {
    set({ processing: true });
    try {
      const { data } = await api.post("/rfid/request-physical", { paymentId });
      set({ card: data });
      return data;
    } finally {
      set({ processing: false });
    }
  },

  updateStatus: async (status) => {
    set({ processing: true });
    try {
      const { data } = await api.patch("/rfid/status", { status });
      set({ card: data });
      return data;
    } finally {
      set({ processing: false });
    }
  },

  toggleAutoTopUp: async (autoTopUp) => {
    // Optimistic UI update
    set((state) => ({ card: { ...state.card, autoTopUp } }));
    try {
      await api.patch("/rfid/auto-topup", { autoTopUp });
    } catch (e) {
      // Revert on failure
      set((state) => ({ card: { ...state.card, autoTopUp: !autoTopUp } }));
    }
  },

  clearCard: () => set({ card: null, loading: false, processing: false }),
}));
