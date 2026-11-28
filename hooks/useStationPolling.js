// hooks/useStationPolling.js
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";

// Refresh cadence while a station screen is visible. The screen also refreshes
// on focus, so users get fresh availability when they return to the tab.
export const STATION_POLL_MS = 30000;

/**
 * Run `refresh` when the screen becomes visible, when `refreshKey` changes, on
 * app foregrounding, and every `intervalMs` while visible. Work is skipped if a
 * refresh is already running and is cleaned up when the screen loses focus.
 */
export default function useStationPolling(
  refresh,
  {
    enabled = true,
    intervalMs = STATION_POLL_MS,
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
        if (AppState.currentState !== "active") return;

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

      const timer = setInterval(() => run("interval"), intervalMs);
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") run("foreground");
      });

      return () => {
        active = false;
        clearInterval(timer);
        subscription.remove();
      };
    }, [enabled, intervalMs, label, refreshKey]),
  );
}
