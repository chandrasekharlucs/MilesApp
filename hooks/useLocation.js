// hooks/useLocation.js
import { useShallow } from "zustand/react/shallow";
import { useLocationStore } from "../store/locationStore";

export function useLocation() {
  return useLocationStore(
    useShallow((s) => ({
      location: s.location,
      loading: s.loading,
      saveLocation: s.saveLocation,
      clearLocation: s.clearLocation,
    })),
  );
}
