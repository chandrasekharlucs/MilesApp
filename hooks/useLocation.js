// hooks/useLocation.js
import { useEffect, useState } from "react";
import {
  clearLocation as clearPersisted,
  getLocation,
  saveLocation as persistLocation,
} from "../utils/auth";

export function useLocation() {
  const [location, setLocationState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const saved = await getLocation();
      setLocationState(saved);
      setLoading(false);
    })();
  }, []);

  const saveLocation = async (loc) => {
    setLocationState(loc);
    await persistLocation(loc);
  };

  const clearLocation = async () => {
    setLocationState(null);
    await clearPersisted();
  };

  return { location, loading, saveLocation, clearLocation };
}
