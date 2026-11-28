// hooks/useStationPolling.js
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";

/**
 * Run `refresh` once when the screen becomes visible, and again only when
 * `refreshKey` changes (for example location or filters).
 *
 * Periodic polling is intentionally disabled. API operators may rate-limit
 * repeated calls, so we avoid background/foreground timers. If it is needed
 * again later, add a setInterval here with a conservative cadence.
 */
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

      // Periodic/foreground polling is deliberately commented out to avoid
      // hitting the station APIs every 1-2 minutes:
      //
      // const timer = setInterval(() => run("interval"), 30000);
      // const subscription = AppState.addEventListener("change", (state) => {
      //   if (state === "active") run("foreground");
      // });
      //
      // return () => {
      //   active = false;
      //   clearInterval(timer);
      //   subscription.remove();
      // };

      return () => {
        active = false;
      };
    }, [enabled, label, refreshKey]),
  );
}
