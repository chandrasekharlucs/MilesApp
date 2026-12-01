import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";

export default function useStationPolling(
  refresh,
  {
    enabled = true,
    label = "Stations",
    refreshKey = "",
  } = {},
) {
  const refreshRef = useRef(refresh);
  const inFlightRef = useRef(false);

  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;

      let active = true;

      const run = async (reason) => {
        if (!active || inFlightRef.current) return;

        inFlightRef.current = true;
        console.log(`[${label}] station refresh (${reason})`, { refreshKey });
        try {
          await refreshRef.current(reason);
        } catch (error) {
          console.warn(
            `[${label}] station refresh failed`,
            error?.message || error,
          );
        } finally {
          inFlightRef.current = false;
        }
      };

      run("focus");


      return () => {
        active = false;
      };
    }, [enabled, label, refreshKey]),
  );
}
