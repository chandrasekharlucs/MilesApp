// src/screens/ChargingScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { fonts } from "../constants/colors";
import { STATIONS, VEHICLES } from "../constants/mockData";
import { useCharging } from "../hooks/ChargingContext";
import { useTheme } from "../hooks/useTheme";

const RING_SIZE = 220;
const RADIUS = 92;
const STROKE_WIDTH = 10;
const CENTER = RING_SIZE / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// ─────────────────────────────────────────────────────────────────────────────
// ChargingRing
// ─────────────────────────────────────────────────────────────────────────────
function ChargingRing({ percent, colors, styles }) {
  const dashOffset = CIRCUMFERENCE * (1 - percent / 100);

  return (
    <View style={styles.ringContainer}>
      <Svg
        width={RING_SIZE}
        height={RING_SIZE}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="transparent"
          stroke={colors.surfaceElevated}
          strokeWidth={STROKE_WIDTH}
        />
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="transparent"
          stroke={colors.accent}
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <View style={styles.ringPercentRow}>
          <Text style={styles.ringPercent}>{percent}</Text>
          <Text style={styles.ringPercentSign}>%</Text>
        </View>
        <Text style={styles.ringSubtitle}>charged</Text>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// StatCard
// ─────────────────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, unit, colors, styles }) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIconWrap}>
        <MaterialIcons name={icon} size={16} color={colors.accent} />
      </View>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statValueRow}>
        <Text style={styles.statValue}>{value}</Text>
        {unit && <Text style={styles.statUnit}>{unit}</Text>}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function ChargingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session, endSession, updateSession } = useCharging();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // ── WebSocket subscription for live session updates ────────────────────
  useEffect(() => {
    if (!session?.id) return;
    const ws = new WebSocket(`wss://api.miles.app/sessions/${session.id}`);
    ws.onmessage = (e) => {
      try {
        const update = JSON.parse(e.data);
        updateSession(update); // { percent, power, energyAdded, cost }
      } catch (err) {
        console.warn("[charging] ws message parse failed:", err);
      }
    };
    return () => ws.close();
  }, [session?.id, updateSession]);

  // ── Safety guard: no session, redirect home ────────────────────────────
  if (!session) {
    return (
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => router.replace("/(tabs)")}
            activeOpacity={0.7}
          >
            <MaterialIcons name="close" size={20} color={colors.textPrimary} />
          </TouchableOpacity>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.emptyState}>
          <MaterialIcons
            name="ev-station"
            size={40}
            color={colors.textTertiary}
          />
          <Text style={styles.emptyTitle}>No active session</Text>
          <Text style={styles.emptySub}>
            Scan a charger to start a new session
          </Text>
        </View>
      </View>
    );
  }

  const station =
    STATIONS.find((s) => s.id === session.stationId) || STATIONS[0];
  const vehicle =
    VEHICLES.find((v) => v.id === session.vehicleId) ||
    VEHICLES.find((v) => v.isPrimary) ||
    VEHICLES[0];

  const handleClose = () => router.replace("/(tabs)");

  const handleStop = () => {
    endSession();
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={handleClose}
          activeOpacity={0.7}
        >
          <MaterialIcons name="close" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>Charging</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.stationBlock}>
          <Text style={styles.stationName} numberOfLines={1}>
            {station.name}
          </Text>
          <Text style={styles.stationSub}>
            {vehicle.name} • {station.area}
          </Text>
        </View>

        <ChargingRing
          percent={session.percent}
          colors={colors}
          styles={styles}
        />

        <View style={styles.statsGrid}>
          <View style={styles.statsRow}>
            <StatCard
              icon="schedule"
              label="Remaining"
              value={session.estimatedMinsRemaining?.toString() || "—"}
              unit="min"
              colors={colors}
              styles={styles}
            />
            <StatCard
              icon="payments"
              label="Cost so far"
              value={`₹${session.cost.toFixed(0)}`}
              colors={colors}
              styles={styles}
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              icon="bolt"
              label="Added"
              value={session.energyAdded.toFixed(1)}
              unit="kWh"
              colors={colors}
              styles={styles}
            />
            <StatCard
              icon="speed"
              label="Power"
              value={session.power.toString()}
              unit="kW"
              colors={colors}
              styles={styles}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.stopBtn}
          onPress={handleStop}
          activeOpacity={0.9}
        >
          <MaterialIcons
            name="power-settings-new"
            size={20}
            color={colors.error}
          />
          <Text style={styles.stopBtnText}>Stop charging</Text>
        </TouchableOpacity>

        <Text style={styles.note}>
          Session ends automatically at {session.targetPercent || 80}% to
          protect battery health
        </Text>
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles factory
// ─────────────────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },

    // Header
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    headerBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    liveBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    liveDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },
    liveText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.accent,
    },

    scroll: { paddingHorizontal: 24, gap: 28, paddingTop: 8 },

    // Station block
    stationBlock: { alignItems: "center", gap: 4 },
    stationName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
      letterSpacing: -0.5,
      textAlign: "center",
      paddingHorizontal: 20,
    },
    stationSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
    },

    // Charging ring
    ringContainer: {
      width: RING_SIZE,
      height: RING_SIZE,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
    },
    ringCenter: { position: "absolute", alignItems: "center" },
    ringPercentRow: { flexDirection: "row", alignItems: "flex-end" },
    ringPercent: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 62,
      color: colors.textPrimary,
      letterSpacing: -2,
      lineHeight: 66,
    },
    ringPercentSign: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: colors.textSecondary,
      marginBottom: 8,
      marginLeft: 2,
    },
    ringSubtitle: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      letterSpacing: 1,
    },

    // Stats
    statsGrid: { gap: 10 },
    statsRow: { flexDirection: "row", gap: 10 },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    statLabel: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 0.5,
    },
    statValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 4,
    },
    statValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
    },
    statUnit: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },

    // Stop button
    stopBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      height: 54,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: "rgba(255, 90, 95, 0.3)",
      marginTop: 8,
    },
    stopBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.error,
    },
    note: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      textAlign: "center",
      lineHeight: 18,
    },

    // Empty state (no active session)
    emptyState: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 40,
    },
    emptyTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
      marginTop: 8,
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
