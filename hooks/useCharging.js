// hooks/useCharging.js
import { useShallow } from "zustand/react/shallow";
import { useChargingStore } from "../store/chargingStore";

export function useCharging() {
  return useChargingStore(
    useShallow((s) => ({
      session: s.session,
      isCharging: s.isCharging,
      startSession: s.startSession,
      updateSession: s.updateSession,
      stopSession: s.stopSession,
    })),
  );
}
