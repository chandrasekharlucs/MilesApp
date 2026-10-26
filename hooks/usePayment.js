// hooks/usePayment.js
import { useShallow } from "zustand/react/shallow";
import { usePaymentStore } from "../store/paymentStore";

export function usePayment() {
  return usePaymentStore(
    useShallow((s) => ({
      selectedMethod: s.selectedMethod,
      setSelectedMethod: s.setSelectedMethod,
      clearSelectedMethod: s.clearSelectedMethod,
    })),
  );
}
