import { create } from "zustand";
import { api } from "../services/api";

export const useVehicleStore = create((set, get) => ({
  vehicles: [],
  loading: false,

  fetchVehicles: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get("/vehicles");
      set({ vehicles: data });
    } catch (e) {
      console.warn("fetchVehicles error:", e?.message);
    } finally {
      set({ loading: false });
    }
  },

  addVehicle: async (vehicleData) => {
    try {
      const { data } = await api.post("/vehicles", vehicleData);
      set((s) => ({ vehicles: [data, ...s.vehicles] }));
      return data;
    } catch (e) {
      throw e;
    }
  },

  deleteVehicle: async (id) => {
    // Optimistic delete
    const previous = get().vehicles;
    set((s) => ({ vehicles: s.vehicles.filter((v) => v.id !== id) }));

    try {
      await api.delete(`/vehicles/${id}`);
    } catch (e) {
      // Revert on failure
      set({ vehicles: previous });
      throw e;
    }
  },
}));
