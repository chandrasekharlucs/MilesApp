// src/screens/ChargingScreen.js
// ─────────────────────────────────────────────────────────────────────────────
// SCREEN 5 — Active Charging Session
// Converted from: Miles - Active Charging HTML
//
// Sections:
//   1. Header (shared Header.js component)
//   2. Session title — "Supercharger V3", station info
//   3. Large circular progress ring — 65% charged (SVG donut + pulse ring)
//   4. 2×2 bento stats grid — Remaining / Cost / Added / Rate
//   5. Stop Charging CTA button + disclaimer text
//
// NAVIGATION:
//   Reached via: router.push('/charging') from FlashScreen RESERVE button
//   Exit via:    router.back() on Stop button, or device back gesture
// ─────────────────────────────────────────────────────────────────────────────

import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import { colors, fonts } from "../constants/colors";

// ─── Constants ───────────────────────────────────────────────────────────────
const PERCENT = 65; // current charge %
const RING_SIZE = 240; // outer diameter of the SVG ring
const RADIUS = 88; // circle radius  (cx = cy = RING_SIZE/2 = 120)
const STROKE_WIDTH = 14;
const CENTER = RING_SIZE / 2; // 120
const CIRCUMFERENCE = 2 * Math.PI * RADIUS; // ≈ 552.9
// dashOffset: how much of the circumference to "skip" (the unfilled portion)
// At 65%: skip 35% → dashOffset = 0.35 × 552.9 ≈ 193.5
const DASH_OFFSET = CIRCUMFERENCE * (1 - PERCENT / 100);

// ─── Sub-component: Stat Card ─────────────────────────────────────────────────
// Each of the four bento grid cards in the stats section.
//
// Props:
//   icon        — MaterialIcons icon name
//   iconColor   — icon tint (colors.primary or colors.secondary)
//   label       — small uppercase label, e.g. "REMAINING"
//   value       — large bold number/string, e.g. "22"
//   unit        — smaller unit text, e.g. "mins" (optional)
//   valueColor  — override for the value text colour (optional)
function StatCard({ icon, iconColor, label, value, unit, valueColor }) {
  return (
    <View style={statStyles.card}>
      {/* Header row: icon + label */}
      <View style={statStyles.headerRow}>
        <MaterialIcons name={icon} size={18} color={iconColor} />
        <Text style={statStyles.label}>{label}</Text>
      </View>

      {/* Value row */}
      <View style={statStyles.valueRow}>
        <Text style={[statStyles.value, valueColor && { color: valueColor }]}>
          {value}
        </Text>
        {unit && <Text style={statStyles.unit}>{unit}</Text>}
      </View>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 20,
    padding: 20,
    // Mimics .bento-glow — subtle radial gradient from HTML
    // RN doesn't support radial gradients natively; we approximate
    // with a soft border on the top-left edges
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderTopColor: "rgba(163, 166, 255, 0.08)",
    borderLeftColor: "rgba(163, 166, 255, 0.08)",
    // iOS shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  label: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  value: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 24,
    color: colors.onSurface,
    lineHeight: 28,
  },
  unit: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
});

// ─── Sub-component: Charging Ring ─────────────────────────────────────────────
// Large SVG donut ring showing charge percentage.
// Includes an animated pulsing outer ring (mimics the HTML animate-ping class).
function ChargingRing({ percent }) {
  // ── Pulse animation ─────────────────────────────────────────────────────
  // The HTML uses Tailwind's `animate-ping` which scales + fades a ring
  // infinitely. We replicate this with Animated.loop on scale + opacity.
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  // Interpolate scale: 1.0 → 1.15 (subtle outward pulse)
  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });
  // Interpolate opacity: 0.15 → 0 (fade out as it expands)
  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.15, 0.1, 0],
  });

  return (
    <View style={ringStyles.container}>
      {/* ── Animated pulse ring (behind the SVG) ── */}
      <Animated.View
        style={[
          ringStyles.pulse,
          {
            transform: [{ scale: pulseScale }],
            opacity: pulseOpacity,
          },
        ]}
      />

      {/* ── SVG donut ring ── */}
      <Svg
        width={RING_SIZE}
        height={RING_SIZE}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        {/* Track ring — grey background */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="transparent"
          stroke={colors.surfaceVariant}
          strokeWidth={STROKE_WIDTH}
        />

        {/* Progress arc — primary colour with glow effect via shadow on wrapper */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="transparent"
          stroke={colors.primary}
          strokeWidth={STROKE_WIDTH}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={DASH_OFFSET}
          strokeLinecap="round"
        />
      </Svg>

      {/* ── Centre label (absolute overlay, not rotated) ── */}
      <View style={ringStyles.label}>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <Text style={ringStyles.percent}>{percent}</Text>
          <Text style={ringStyles.percentSign}>%</Text>
        </View>
        <Text style={ringStyles.subtitle}>Charged</Text>
      </View>
    </View>
  );
}

const ringStyles = StyleSheet.create({
  container: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  // Pulse ring — same size as the SVG, absolutely positioned behind it
  pulse: {
    position: "absolute",
    width: RING_SIZE,
    height: RING_SIZE,
    borderRadius: RING_SIZE / 2,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  // Centre text — absolute so it ignores the SVG rotation
  label: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  percent: {
    fontFamily: fonts.headlineBlack,
    fontSize: 72,
    color: colors.onSurface,
    lineHeight: 76,
  },
  percentSign: {
    fontFamily: fonts.headline,
    fontSize: 24,
    fontWeight: "300",
    color: colors.onSurfaceVariant,
    marginBottom: 8,
    marginLeft: 2,
  },
  subtitle: {
    fontFamily: fonts.label,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 3,
    marginTop: 4,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ChargingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // Stop charging: in a real app this would call an API.
  // Here we just navigate back to the previous screen.
  const handleStop = () => {
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            // Clear fixed header (status bar + header height)
            paddingTop: insets.top + 80,
            // Provide space above the bottom edge — no tab bar on this screen
            paddingBottom: insets.bottom + 32,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 1. Session Header ── */}
        {/* Mimics: <section class="text-center space-y-2"> */}
        <View style={styles.sessionHeader}>
          <Text style={styles.sessionBadge}>Active Session</Text>
          <Text style={styles.sessionTitle}>Supercharger V3</Text>
          <Text style={styles.sessionSub}>Station #04 • Downtown Circuit</Text>
        </View>

        {/* ── 2. Circular Progress Ring ── */}
        {/* Mimics: <section class="relative flex flex-col items-center"> */}
        <View style={styles.ringSection}>
          <ChargingRing percent={PERCENT} />
        </View>

        {/* ── 3. Stats Bento Grid ── */}
        {/* Mimics: <section class="grid grid-cols-2 gap-4"> */}
        {/* RN has no CSS Grid — we use two flex rows instead */}
        <View style={styles.statsGrid}>
          {/* Row 1 */}
          <View style={styles.statsRow}>
            <StatCard
              icon="schedule"
              iconColor={colors.primary}
              label="Remaining"
              value="22"
              unit="mins"
            />
            <StatCard
              icon="payments"
              iconColor={colors.secondary}
              label="Cost"
              value="$14.20"
              valueColor={colors.secondary}
            />
          </View>
          {/* Row 2 */}
          <View style={styles.statsRow}>
            <StatCard
              icon="ev-station"
              iconColor={colors.primary}
              label="Added"
              value="42.5"
              unit="kWh"
            />
            <StatCard
              icon="bolt"
              iconColor={colors.secondary}
              label="Rate"
              value="148"
              unit="kW"
              valueColor={colors.secondary}
            />
          </View>
        </View>

        {/* ── 4. Stop CTA ── */}
        {/* Mimics: <section class="flex flex-col gap-4"> */}
        <View style={styles.ctaSection}>
          <TouchableOpacity
            style={styles.stopBtn}
            activeOpacity={0.85}
            onPress={handleStop}
          >
            <MaterialIcons
              name="power-off"
              size={22}
              color={colors.onSecondary}
            />
            <Text style={styles.stopBtnText}>Stop Charging Session</Text>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            Session ends automatically at 80% to protect battery health.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    gap: 32,
    maxWidth: 600, // matches HTML max-w-2xl
    alignSelf: "center",
    width: "100%",
  },

  // ── Session header ──
  sessionHeader: {
    alignItems: "center",
    gap: 6,
  },
  sessionBadge: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 10,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 3,
  },
  sessionTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 36,
    color: colors.onSurface,
    letterSpacing: -1,
    lineHeight: 40,
  },
  sessionSub: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },

  // ── Ring section ──
  ringSection: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    // Glow effect behind the ring — approximates the HTML progress-glow filter
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
  },

  // ── Stats grid ──
  statsGrid: {
    gap: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },

  // ── CTA section ──
  ctaSection: {
    gap: 16,
  },
  stopBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.secondary,
    paddingVertical: 20,
    borderRadius: 20,
    // Lime shadow — matches HTML shadow-[0_10px_30px_rgba(206,238,147,0.3)]
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  stopBtnText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 17,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    textAlign: "center",
    opacity: 0.6,
    lineHeight: 18,
  },
});
