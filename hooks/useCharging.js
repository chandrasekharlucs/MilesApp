// hooks/useCharging.js
import { create } from "zustand";

export const useCharging = create((set, get) => ({
  session: null,
  lastSession: null, // 👈 Stores the result of the most recent charge
  isCharging: false,
  intervalId: null,

  startSession: (stationId, vehicleId, startPercent = 18) => {
    const existingInterval = get().intervalId;
    if (existingInterval) clearInterval(existingInterval);

    set({
      isCharging: true,
      session: {
        id: "sess_" + Date.now(),
        stationId,
        vehicleId,
        percent: startPercent,
        targetPercent: 80,
        power: 146, // kW
        energyAdded: 0,
        cost: 0,
        estimatedMinsRemaining: 32,
        rangeAdded: 0,
      },
    });

    get()._startPolling();
  },

  _startPolling: () => {
    const interval = setInterval(() => {
      const { session, isCharging } = get();

      if (!session || !isCharging) {
        clearInterval(interval);
        return;
      }

      if (session.percent >= session.targetPercent) {
        clearInterval(interval);
        get().stopSession();
        return;
      }

      const newPercent = Math.min(session.percent + 1, session.targetPercent);
      const energyAdded = session.energyAdded + (session.power / 60) * 0.05;

      set({
        session: {
          ...session,
          percent: newPercent,
          energyAdded: Number(energyAdded.toFixed(2)),
          cost: Number((energyAdded * 18).toFixed(2)),
          estimatedMinsRemaining: Math.max(
            0,
            session.estimatedMinsRemaining - 0.8,
          ),
          rangeAdded: Math.round(energyAdded * 6.5),
        },
      });
    }, 2000);

    set({ intervalId: interval });
  },

  stopSession: () => {
    const { intervalId, session } = get();
    if (intervalId) clearInterval(intervalId);

    set({
      isCharging: false,
      lastSession: session, // 👈 Save the final state before clearing
      session: null,
      intervalId: null,
    });
  },
}));
