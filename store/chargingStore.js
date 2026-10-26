// store/chargingStore.js
import { create } from "zustand";

export const useChargingStore = create((set, get) => ({
  session: null,
  isCharging: false,

  // Rename these to match your existing ChargingContext API
  startSession: (sessionData) =>
    set({ session: sessionData, isCharging: true }),

  updateSession: (patch) =>
    set((state) => ({
      session: state.session ? { ...state.session, ...patch } : patch,
    })),

  stopSession: () => set({ session: null, isCharging: false }),
}));
