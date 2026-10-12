// hooks/useCharging.js
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const ChargingContext = createContext(null);

// ── Dev-only simulator ──────────────────────────────────────────────────────
// Set to false to disable automatic progress. Useful for testing the
// static UI without the ring animating.
const SIMULATE_PROGRESS = __DEV__;

// Battery size used to convert percent → kWh for the demo
const DEMO_BATTERY_KWH = 60;

// Tick every 2 seconds
const TICK_MS = 2000;

// Power curve — realistic taper as battery fills up
function powerForPercent(percent, maxKw) {
  if (percent < 50) return maxKw;
  if (percent < 70) return Math.round(maxKw * 0.8);
  if (percent < 80) return Math.round(maxKw * 0.5);
  return 0;
}

// ── Provider ────────────────────────────────────────────────────────────────
export function ChargingProvider({ children }) {
  const [session, setSession] = useState(null);

  const startSession = useCallback((data) => {
    const now = Date.now();
    setSession({
      // Identity
      id: `s_${now}`,
      startedAt: new Date(now).toISOString(),

      // What's charging
      stationId: data.stationId || "s1",
      vehicleId: data.vehicleId || "v1",
      connectorType: data.connectorType || "CCS2",

      // Progress
      startPercent: data.startPercent ?? 30,
      percent: data.startPercent ?? 30,
      targetPercent: data.targetPercent ?? 80,

      // Energy + cost
      energyAdded: 0,
      cost: 0,

      // Power (kW). Starts at max, will taper via simulator
      maxPower: data.maxPower ?? 148,
      power: data.maxPower ?? 148,

      // Pricing locked in at session start
      pricePerKwh: data.pricePerKwh ?? 22,

      // Derived/display
      estimatedMinsRemaining: 22,

      // Lifecycle
      status: "charging", // 'charging' | 'paused' | 'complete'
    });
  }, []);

  const endSession = useCallback(() => setSession(null), []);

  const updateSession = useCallback((patch) => {
    setSession((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  // ── Simulator: tick the session forward every TICK_MS ────────────────────
  useEffect(() => {
    if (!session || !SIMULATE_PROGRESS) return;
    if (session.status !== "charging") return;
    if (session.percent >= session.targetPercent) return;

    const interval = setInterval(() => {
      setSession((prev) => {
        if (!prev) return prev;

        const nextPercent = Math.min(prev.percent + 1, prev.targetPercent);

        // Energy added in this tick = power(kW) × (seconds / 3600)
        const energyThisTick = (prev.power * TICK_MS) / 1000 / 3600;
        const nextEnergy = prev.energyAdded + energyThisTick;
        const nextCost = nextEnergy * prev.pricePerKwh;

        // Recompute power for the new SoC
        const nextPower = powerForPercent(nextPercent, prev.maxPower);

        // Simple ETA: percent remaining ÷ (percent gained per tick) × tickMs
        const remainingTicks = Math.max(
          1,
          Math.ceil((prev.targetPercent - nextPercent) / 1),
        );
        const etaMins = Math.max(
          0,
          Math.round((remainingTicks * TICK_MS) / 60000),
        );

        // Session complete?
        const isComplete = nextPercent >= prev.targetPercent;

        return {
          ...prev,
          percent: nextPercent,
          energyAdded: nextEnergy,
          cost: nextCost,
          power: nextPower,
          estimatedMinsRemaining: etaMins,
          status: isComplete ? "complete" : "charging",
        };
      });
    }, TICK_MS);

    return () => clearInterval(interval);
  }, [session?.id, session?.status]);

  // ── Auto-end session when complete (after a short pause) ─────────────────
  useEffect(() => {
    if (session?.status !== "complete") return;
    const timer = setTimeout(() => setSession(null), 4000);
    return () => clearTimeout(timer);
  }, [session?.status]);

  const value = useMemo(
    () => ({
      session,
      isCharging: !!session && session.status === "charging",
      startSession,
      endSession,
      updateSession,
    }),
    [session, startSession, endSession, updateSession],
  );

  return (
    <ChargingContext.Provider value={value}>
      {children}
    </ChargingContext.Provider>
  );
}

export function useCharging() {
  const ctx = useContext(ChargingContext);
  if (!ctx) throw new Error("useCharging must be used inside ChargingProvider");
  return ctx;
}
