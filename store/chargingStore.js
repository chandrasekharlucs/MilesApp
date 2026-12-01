import { create } from "zustand";

export const useChargingStore = create((set, get) => ({
  session: null,
  isCharging: false,

  startSession: (sessionData) =>
    set({ session: sessionData, isCharging: true }),

  updateSession: (patch) =>
    set((state) => ({
      session: state.session ? { ...state.session, ...patch } : patch,
    })),

  stopSession: () => set({ session: null, isCharging: false }),
}));
