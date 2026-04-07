// src/screens/RouteScreen.js
// Screen 2 — "Route": Journey planner with segment breakdown and charging stops

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import AppImage from "../components/AppImage";
import Header from "../components/Header";
import { colors, fonts } from "../constants/colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Small SoC Ring (used inside route summary card) ─────────────────────────
function SmallRing({ percent = 75, size = 48 }) {
  const RADIUS = 18;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const dashOffset = CIRCUMFERENCE * (1 - percent / 100);
  const CENTER = size / 2;
  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={colors.surfaceVariant}
          strokeWidth={4}
          fill="transparent"
        />
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={colors.secondary}
          strokeWidth={4}
          fill="transparent"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </Svg>
      <Text style={smallRingStyles.label}>{percent}%</Text>
    </View>
  );
}
const smallRingStyles = StyleSheet.create({
  label: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 9,
    color: colors.onSurface,
  },
});

// ─── Charging Stop Card ───────────────────────────────────────────────────────
function ChargingCard({
  imageUri,
  name,
  badge,
  speed,
  distance,
  wait,
  total,
  isPrimary,
}) {
  return (
    <View style={[chargeStyles.card, !isPrimary && chargeStyles.cardDimmed]}>
      {/* Station image */}
      <View style={chargeStyles.imageWrap}>
        <AppImage
          source={{ uri: imageUri }}
          style={chargeStyles.image}
          resizeMode="cover"
        />
        <LinearGradient
          colors={["rgba(163,166,255,0.25)", "transparent"]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Station details */}
      <View style={{ flex: 1, gap: 6 }}>
        {/* Name + badge */}
        <View style={chargeStyles.nameRow}>
          <Text style={chargeStyles.name} numberOfLines={2}>
            {name}
          </Text>
          <View
            style={[
              chargeStyles.badge,
              isPrimary
                ? chargeStyles.badgePrimary
                : chargeStyles.badgeSecondary,
            ]}
          >
            <Text
              style={[
                chargeStyles.badgeText,
                isPrimary
                  ? chargeStyles.badgeTextPrimary
                  : chargeStyles.badgeTextSecondary,
              ]}
            >
              {badge}
            </Text>
          </View>
        </View>

        {/* Speed + distance */}
        <View style={chargeStyles.statsRow}>
          <View style={chargeStyles.stat}>
            <MaterialIcons name="speed" size={14} color={colors.outline} />
            <Text style={chargeStyles.statText}>{speed}</Text>
          </View>
          <View style={chargeStyles.stat}>
            <MaterialIcons name="place" size={14} color={colors.outline} />
            <Text style={chargeStyles.statText}>{distance}</Text>
          </View>
        </View>

        {/* Wait + total */}
        <View style={chargeStyles.bottomRow}>
          <Text style={chargeStyles.wait}>
            Est. wait: <Text style={{ color: colors.onSurface }}>{wait}</Text>
          </Text>
          <Text
            style={[
              chargeStyles.total,
              { color: isPrimary ? colors.primary : colors.outline },
            ]}
          >
            {total}
          </Text>
        </View>
      </View>
    </View>
  );
}
const chargeStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.surfaceContainer,
    borderRadius: 20,
    padding: 16,
    gap: 14,
    marginBottom: 12,
  },
  cardDimmed: {
    opacity: 0.75,
    backgroundColor: colors.surfaceContainerLow,
  },
  imageWrap: {
    width: 80,
    height: 80,
    borderRadius: 14,
    overflow: "hidden",
    flexShrink: 0,
  },
  image: { width: "100%", height: "100%" },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  name: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 14,
    color: colors.onSurface,
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgePrimary: { backgroundColor: "rgba(206,238,147,0.12)" },
  badgeSecondary: { backgroundColor: colors.surfaceBright },
  badgeText: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  badgeTextPrimary: { color: colors.secondary },
  badgeTextSecondary: { color: colors.onSurfaceVariant },
  statsRow: { flexDirection: "row", gap: 16 },
  stat: { flexDirection: "row", alignItems: "center", gap: 4 },
  statText: { fontFamily: fonts.body, fontSize: 12, color: colors.outline },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  wait: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },
  total: { fontFamily: fonts.headline, fontSize: 13 },
});

// ─── Segment Row ──────────────────────────────────────────────────────────────
function SegmentRow({ title, route, consumption, endSoc, dotColor, isLast }) {
  return (
    <View style={segStyles.row}>
      {/* Dot + vertical line */}
      <View style={segStyles.timelineCol}>
        <View
          style={[
            segStyles.dot,
            { shadowColor: dotColor, borderColor: dotColor },
          ]}
        >
          <View style={[segStyles.dotInner, { backgroundColor: dotColor }]} />
        </View>
        {!isLast && <View style={segStyles.line} />}
      </View>

      {/* Content */}
      <View style={segStyles.content}>
        <Text style={segStyles.segTitle}>{title}</Text>
        <Text style={segStyles.segRoute}>{route}</Text>
        <View style={segStyles.segStats}>
          <View style={segStyles.segStat}>
            <Text style={segStyles.segStatLabel}>CONSUMPTION</Text>
            <Text style={segStyles.segStatValue}>
              {consumption} <Text style={segStyles.segStatUnit}>Wh/mi</Text>
            </Text>
          </View>
          <View style={segStyles.segStat}>
            <Text style={segStyles.segStatLabel}>END SOC</Text>
            <Text style={[segStyles.segStatValue, { color: colors.secondary }]}>
              {endSoc}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
const segStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 14,
    paddingBottom: 32,
  },
  timelineCol: {
    alignItems: "center",
    width: 24,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 3,
  },
  dotInner: {
    width: 8,
    height: 8,
    borderRadius: 999,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: "rgba(163,166,255,0.2)",
    marginTop: 4,
  },
  content: { flex: 1 },
  segTitle: {
    fontFamily: fonts.headlineMedium,
    fontSize: 16,
    color: colors.onSurface,
  },
  segRoute: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.outline,
    marginTop: 2,
  },
  segStats: {
    flexDirection: "row",
    gap: 28,
    marginTop: 10,
  },
  segStat: {},
  segStatLabel: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  segStatValue: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 20,
    color: colors.primary,
  },
  segStatUnit: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurface,
  },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function RouteScreen() {
  const insets = useSafeAreaInsets();
  const [origin, setOrigin] = useState("San Francisco, CA");
  const [destination, setDestination] = useState("");

  return (
    <View style={styles.container}>
      <Header />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero Header ── */}
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>
            Route{"\n"}
            <Text style={{ color: colors.primary }}>Intelligence</Text>
          </Text>
        </View>

        {/* ── Journey Inputs ── */}
        <View style={styles.inputCard}>
          <Text style={styles.sectionLabel}>JOURNEY DETAILS</Text>

          {/* Origin */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>ORIGIN</Text>
            <View style={styles.inputRow}>
              <MaterialIcons
                name="my-location"
                size={20}
                color={colors.outline}
              />
              <TextInput
                style={styles.input}
                value={origin}
                onChangeText={setOrigin}
                placeholderTextColor={colors.outline}
              />
            </View>
          </View>

          {/* Divider dot */}
          <View style={styles.inputDivider}>
            <View style={styles.inputDot} />
          </View>

          {/* Destination */}
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>DESTINATION</Text>
            <View style={styles.inputRow}>
              <MaterialIcons
                name="location-on"
                size={20}
                color={colors.secondary}
              />
              <TextInput
                style={styles.input}
                value={destination}
                onChangeText={setDestination}
                placeholder="Enter destination..."
                placeholderTextColor={colors.outline}
              />
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity activeOpacity={0.85} style={{ marginTop: 20 }}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDim]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.calcBtn}
            >
              <Text style={styles.calcBtnText}>Calculate Optimal Route</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* ── Route Summary ── */}
        <View style={styles.summaryCard}>
          {/* Dot grid background */}
          <View style={styles.dotGrid} />

          {/* Top: distance + SoC ring */}
          <View style={styles.summaryTop}>
            <Text style={styles.summaryDist}>
              428 <Text style={styles.summaryDistUnit}>mi</Text>
            </Text>
            <View style={styles.socPill}>
              <SmallRing percent={75} size={52} />
              <View>
                <Text style={styles.socLabel}>CURRENT SOC</Text>
                <Text style={styles.socValue}>Optimal Range</Text>
              </View>
            </View>
          </View>
          <View>
            <Text style={styles.summaryTime}>
              Estimated Travel Time: 6h 12m
            </Text>
          </View>

          {/* Progress bar */}
          <View style={styles.progressWrapper}>
            <View style={styles.progressTrack}>
              {/* Filled segment 1 */}
              <LinearGradient
                colors={[colors.primary, colors.primaryDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: "100%" }]}
              />
              {/* Stop dot */}
              <View style={styles.stopDot} />
            </View>
            {/* Remaining */}
            <View style={styles.progressRemaining} />
          </View>

          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>SF Start (82%)</Text>
            <Text style={[styles.progressLabel, { color: colors.secondary }]}>
              Stop 1: Harris Ranch (18%)
            </Text>
            <Text style={styles.progressLabel}>Destination (22%)</Text>
          </View>
        </View>

        {/* ── Recommended Stops ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended Stops</Text>
        </View>
        <View style={{ marginBottom: 12 }}>
          <Text style={styles.sectionBadge}>2 Optimized Chargers Found</Text>
        </View>

        <ChargingCard
          imageUri="https://lh3.googleusercontent.com/aida-public/AB6AXuBcuELDjCbW1PsR3EIPxuKyt17vL6R47WY7M-N_AKeGP8KxWu3pVNHLvGTOkg0Y9IwHsIGwBCGC3f4aBS7aIdt9Nn3MSjMTnW-WK3B-cvKWjfUzrILMfWH4e4pAh2iaj9rDga-OpQvCLCSLix1NTous6-4aRyzlOKeBeZs77BrKQV33aUkYEpPKzhxU1MAinilyIBdH7cKLgqtGG9RHko07gxpxQJXRdhPBmksByXMUCLz555NoyqeYEer9xaI9YFIchEy0l2IrUrA"
          name="Harris Ranch Tesla Supercharger"
          badge="Verified"
          speed="250 kW"
          distance="184 mi"
          wait="None"
          total="128.5 kWh total"
          isPrimary
        />
        <ChargingCard
          imageUri="https://lh3.googleusercontent.com/aida-public/AB6AXuAWKPUYfIhpY_a3hFVuyde6tHKbnA5CCLSpSeNz5BvVr_fDbvOQqpN-T-yfgAXp7LMBVXhXV9KuZomexZmK-yw7eXYaY0yo6JFiit0Hv3zKRQsS45jH-hjDPNRq1Eoxez8sUITMeIAlUvGAU5CmhRyo0XqjS7CdA9t6ObEb7YU9t2u6q3R7p-jQPtT7mmt3HLpOfrMuJPxZd9LxJhuSeUdpl5hpoq_EiAYVgkr8sJx4xPcqWUq7hjc0hhkhIomRBMph_j-TZ-SyFQQ"
          name="Tejon Ranch Electrify America"
          badge="Backup"
          speed="350 kW"
          distance="292 mi"
          wait="5 mins"
          total="94.2 kWh total"
          isPrimary={false}
        />

        {/* ── Segment Breakdown ── */}
        <View style={styles.segmentCard}>
          <Text style={styles.segmentCardTitle}>Segment Estimation</Text>

          <View style={{ marginTop: 24 }}>
            <SegmentRow
              title="Segment 1: Urban Flow"
              route="San Francisco to Kettleman City"
              consumption="284"
              endSoc="18%"
              dotColor={colors.primary}
              isLast={false}
            />
            <SegmentRow
              title="Segment 2: Highway Cruising"
              route="Kettleman City to Los Angeles"
              consumption="312"
              endSoc="22%"
              dotColor={colors.secondary}
              isLast
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { paddingHorizontal: 20 },

  heroSection: { marginBottom: 24, position: "relative" },
  heroTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 48,
    color: colors.onSurface,
    letterSpacing: -2,
    lineHeight: 52,
  },

  // Inputs
  inputCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 28,
    padding: 28,
    marginBottom: 16,
  },
  sectionLabel: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 11,
    color: colors.primary,
    letterSpacing: 2.5,
    textTransform: "uppercase",
    marginBottom: 20,
  },
  inputGroup: { marginBottom: 4 },
  inputLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.outline,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 8,
    marginLeft: 16,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.onSurface,
  },
  inputDivider: {
    paddingLeft: 20,
    marginVertical: 6,
  },
  inputDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: colors.outlineVariant,
  },
  calcBtn: {
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 5,
  },
  calcBtnText: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 15,
    color: colors.onPrimaryFixed,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  // Summary card
  summaryCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 28,
    padding: 24,
    marginBottom: 24,
    overflow: "hidden",
  },
  dotGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.4,
    // Note: React Native doesn't support CSS background-image,
    // so we use a lightweight approximation with opacity overlay.
    // For a real dot grid, render an SVG pattern via react-native-svg.
  },
  summaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  summaryDist: {
    fontFamily: fonts.headlineBlack,
    fontSize: 36,
    color: colors.onSurface,
  },
  summaryDistUnit: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.outline,
  },
  summaryTime: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.outlineVariant,
    marginBottom: 12,
  },
  socPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(31,43,73,0.7)",
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  socLabel: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  socValue: {
    fontFamily: fonts.headline,
    fontSize: 13,
    color: colors.secondary,
  },

  // Progress bar
  progressWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 8,
  },
  progressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 999,
    overflow: "visible",
    flexDirection: "row",
    alignItems: "center",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  stopDot: {
    width: 4,
    height: 16,
    backgroundColor: colors.secondary,
    borderRadius: 2,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  progressRemaining: {
    width: 40,
    height: 8,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 999,
    opacity: 0.4,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  progressLabel: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    flex: 1,
    textAlign: "center",
  },

  // Section header
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 22,
    color: colors.onSurface,
  },
  sectionBadge: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 12,
    color: colors.secondary,
  },

  // Segment card
  segmentCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.1)",
    marginBottom: 16,
  },
  segmentCardTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 19,
    color: colors.onSurface,
  },
});
