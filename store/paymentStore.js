// store/paymentStore.js
import { create } from "zustand";

export const usePaymentStore = create((set) => ({
  selectedMethod: null,

  setSelectedMethod: (method) => set({ selectedMethod: method }),
  clearSelectedMethod: () => set({ selectedMethod: null }),
}));
