// hooks/PaymentContext.js
import { createContext, useContext, useMemo, useState } from "react";

const PaymentContext = createContext(null);

export function PaymentProvider({ children }) {
  const [selectedMethod, setSelectedMethod] = useState(null);

  const value = useMemo(
    () => ({ selectedMethod, setSelectedMethod }),
    [selectedMethod],
  );

  return (
    <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
  );
}

export function usePayment() {
  const ctx = useContext(PaymentContext);
  if (!ctx) throw new Error("usePayment must be used within PaymentProvider");
  return ctx;
}
