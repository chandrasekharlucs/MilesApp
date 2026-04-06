// src/screens/FlashScreen.js
// Screen 1 — "Flash": AI-powered charger finder with map, nearby hubs

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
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

// ─── Circular Battery SVG ───────────────────────────────────────────────────
// Converts the <svg> battery ring from the HTML into react-native-svg.
// RADIUS=58, CIRCUMFERENCE≈364.4  →  at 60% charge: dashOffset≈145.7
function BatteryRing({ percent = 60, size = 128 }) {
  const RADIUS = 48;
  const STROKE_WIDTH = 10;
  const CENTER = size / 2;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const dashOffset = CIRCUMFERENCE * (1 - percent / 100);

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Rotate -90° so the arc starts from the top */}
      <Svg
        width={size}
        height={size}
        style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}
      >
        {/* Track ring */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={colors.surfaceVariant}
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
        />
        {/* Progress ring */}
        <Circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={colors.primary}
          strokeWidth={STROKE_WIDTH}
          fill="transparent"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </Svg>

      {/* Center label — inline styles since batteryPercent/Miles moved to cardStyles */}
      <View style={{ alignItems: "center" }}>
        <Text
          style={{
            fontFamily: fonts.headlineBlack,
            fontSize: 28,
            color: colors.onSurface,
            textAlign: "center",
          }}
        >
          {percent}%
        </Text>
        <Text
          style={{
            fontFamily: fonts.label,
            fontSize: 10,
            color: colors.outline,
            textTransform: "uppercase",
            textAlign: "center",
            letterSpacing: 0.8,
          }}
        >
          142 mi
        </Text>
      </View>
    </View>
  );
}

// ─── Quick Filter Chip ───────────────────────────────────────────────────────
function FilterChip({ icon, label, active = false, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <MaterialIcons
        name={icon}
        size={18}
        color={active ? colors.onSecondary : colors.onSurfaceVariant}
      />
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Nearby Station Row ──────────────────────────────────────────────────────
function StationRow({ name, distance, power, available, status, iconColor }) {
  const isAvailable = status === "available";
  return (
    <TouchableOpacity style={styles.stationRow} activeOpacity={0.8}>
      {/* Icon badge */}
      <View style={styles.stationIcon}>
        <MaterialIcons name="ev-station" size={24} color={iconColor} />
      </View>

      {/* Info */}
      <View style={{ flex: 1 }}>
        <Text style={styles.stationName}>{name}</Text>
        <Text style={styles.stationMeta}>
          {distance} • {power}
        </Text>
      </View>

      {/* Status */}
      <View style={{ alignItems: "flex-end" }}>
        <Text
          style={[
            styles.stationAvailable,
            !isAvailable && { color: colors.errorDim },
          ]}
        >
          {available}
        </Text>
        <Text style={styles.stationType}>
          {status === "available" ? "Fast Charge" : "Wait 15m"}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

// ─── Car Connection States ───────────────────────────────────────────────────
//
// In a real app these values come from your API / WebSocket.
// Three states the card handles:
//
//   'idle'     — car not connected. Show plain battery ring + range note.
//   'connected'— car connected but not charging. Show live driving stats:
//                speed, estimated range, battery temp, trip energy.
//   'charging' — car actively charging at a station. Show charge progress,
//                time to full, distance unlocked so far, current power rate.
//
// Toggle CAR_STATE here to preview each mode during development.
const CAR_STATE = "charging"; // 'idle' | 'connected' | 'charging'

// Mock live data — replace with real API payloads
const CAR_DATA = {
  batteryPercent: 65,
  rangeKm: 284,
  // connected (driving) stats
  speedKmh: 0,
  tempC: 28,
  tripKwh: 12.4,
  // charging stats
  chargePercent: 65,
  minsToFull: 38,
  distanceAdded: 142,
  powerKw: 148,
  costSoFar: 14.2,
};

// ─── SmartBatteryCard ─────────────────────────────────────────────────────────
//
// The single card that replaces the old static battery ring.
// Renders one of three layouts based on carState prop.
function SmartBatteryCard({ carState = "idle", data, onRingPress }) {
  // Pulse animation for the charging state glow ring
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (carState !== "charging") return;
    const loop = Animated.loop(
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
    );
    loop.start();
    return () => loop.stop();
  }, [carState]);

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });
  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.18, 0.08, 0],
  });

  // Ring geometry
  const RING_SZ = 140;
  const R = 55;
  const SW = 11;
  const CX = RING_SZ / 2;
  const CIRC = 2 * Math.PI * R;
  const pct =
    carState === "charging" ? data.chargePercent : data.batteryPercent;
  const offset = CIRC * (1 - pct / 100);
  const ringColor = carState === "charging" ? colors.secondary : colors.primary;

  return (
    <View style={cardStyles.card}>
      {/* Gradient glow — always present */}
      <LinearGradient
        colors={["rgba(163,166,255,0.12)", "transparent"]}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Header row: status badge ── */}
      <View style={cardStyles.headerRow}>
        <View
          style={[
            cardStyles.statusDot,
            {
              backgroundColor:
                carState === "idle"
                  ? colors.outline
                  : carState === "charging"
                    ? colors.secondary
                    : colors.primary,
            },
          ]}
        />
        <Text style={cardStyles.statusLabel}>
          {carState === "idle" && "Vehicle Battery"}
          {carState === "connected" && "Car Connected"}
          {carState === "charging" && "Charging Active"}
        </Text>
        {carState !== "idle" && (
          <View style={cardStyles.liveBadge}>
            <Text style={cardStyles.liveBadgeText}>LIVE</Text>
          </View>
        )}
      </View>

      {/* ── Ring + centre info ── */}
      <Pressable style={cardStyles.ringWrapper} onPress={onRingPress}>
        {/* Pulse ring — only visible when charging */}
        {carState === "charging" && (
          <Animated.View
            style={[
              cardStyles.pulseRing,
              {
                width: RING_SZ,
                height: RING_SZ,
                borderRadius: RING_SZ / 2,
                borderColor: colors.secondary,
                transform: [{ scale: pulseScale }],
                opacity: pulseOpacity,
              },
            ]}
          />
        )}

        {/* SVG donut */}
        <Svg
          width={RING_SZ}
          height={RING_SZ}
          style={{ transform: [{ rotate: "-90deg" }] }}
        >
          <Circle
            cx={CX}
            cy={CX}
            r={R}
            fill="transparent"
            stroke={colors.surfaceVariant}
            strokeWidth={SW}
          />
          <Circle
            cx={CX}
            cy={CX}
            r={R}
            fill="transparent"
            stroke={ringColor}
            strokeWidth={SW}
            strokeDasharray={CIRC}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </Svg>

        {/* Centre text */}
        <View style={cardStyles.ringCentre}>
          <Text style={[cardStyles.ringPct, { color: ringColor }]}>{pct}%</Text>
          <Text style={cardStyles.ringUnit}>
            {carState === "charging" ? "charged" : `${data.rangeKm} km`}
          </Text>
        </View>
      </Pressable>

      {/* ── State-specific stats row ── */}
      {carState === "idle" && (
        <Text style={cardStyles.idleNote}>
          You have enough charge to reach{" "}
          <Text
            style={{ color: colors.onSurface, fontFamily: fonts.bodySemiBold }}
          >
            Downtown
          </Text>
          .
        </Text>
      )}

      {carState === "connected" && (
        <View style={cardStyles.statsGrid}>
          <StatPill
            icon="speed"
            label="Speed"
            value={`${data.speedKmh} km/h`}
            color={colors.primary}
          />
          <StatPill
            icon="thermostat"
            label="Battery"
            value={`${data.tempC}°C`}
            color={colors.primary}
          />
          <StatPill
            icon="bolt"
            label="Trip"
            value={`${data.tripKwh} kWh`}
            color={colors.secondary}
          />
          <StatPill
            icon="route"
            label="Range"
            value={`${data.rangeKm} km`}
            color={colors.secondary}
          />
        </View>
      )}

      {carState === "charging" && (
        <View style={cardStyles.statsGrid}>
          <StatPill
            icon="schedule"
            label="To Full"
            value={`${data.minsToFull} min`}
            color={colors.primary}
          />
          <StatPill
            icon="add-road"
            label="Added"
            value={`${data.distanceAdded} km`}
            color={colors.primary}
          />
          <StatPill
            icon="bolt"
            label="Power"
            value={`${data.powerKw} kW`}
            color={colors.secondary}
          />
          <StatPill
            icon="payments"
            label="Cost"
            value={`$${data.costSoFar.toFixed(2)}`}
            color={colors.secondary}
          />
        </View>
      )}
    </View>
  );
}

// ─── StatPill ─────────────────────────────────────────────────────────────────
// Small icon + label + value chip used in the connected / charging stats grid.
function StatPill({ icon, label, value, color }) {
  return (
    <View style={pillStyles.pill}>
      <MaterialIcons name={icon} size={15} color={color} />
      <View>
        <Text style={pillStyles.label}>{label}</Text>
        <Text style={[pillStyles.value, { color }]}>{value}</Text>
      </View>
    </View>
  );
}

const pillStyles = StyleSheet.create({
  pill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 14,
    padding: 10,
    minWidth: "44%",
  },
  label: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  value: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 13,
    lineHeight: 16,
  },
});

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 28,
    padding: 22,
    overflow: "hidden",
    gap: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    flex: 1,
  },
  liveBadge: {
    backgroundColor: "rgba(163,166,255,0.12)",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: "rgba(163,166,255,0.2)",
  },
  liveBadgeText: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    color: colors.primary,
    letterSpacing: 1.5,
  },
  ringWrapper: {
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    position: "relative",
    width: 140,
    height: 140,
  },
  pulseRing: {
    position: "absolute",
    borderWidth: 1.5,
  },
  ringCentre: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  ringPct: {
    fontFamily: fonts.headlineBlack,
    fontSize: 30,
    lineHeight: 34,
  },
  ringUnit: {
    fontFamily: fonts.label,
    fontSize: 10,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 2,
  },
  idleNote: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function FlashScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeFilter, setActiveFilter] = useState(0);
  const [searchText, setSearchText] = useState("");

  const handleReserve = () => {
    router.push({
      pathname: "/station-detail",
      params: {
        name: "Volt-Hub North",
        address: "123 Main St, Springfield",
        image:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuACy6urbz3ENrenJZ8B9iq0LWdbBR0eEEUUsPYjbJqyRUEr0vS1vXfLra-ia5Jv4nwkNZU76XzCKTNaaib0-o8CeWbl00VXFz0DJZ0uzsC2VMsw0ZWtSTodUmjWh164qEkriZZRiQLMg46seJZ8gtJ8QdPGM7Iyg6ida2VbMEy5LU4bNynYMkYfgoetz9yeGXEUMU9O28lm0FwzY0vntR8UhJTAQI6u5yJ6j1H7LqNu9ecPIzgPxWILcYwd6XIREDA7yKD3Dpsk8h8",
        price: 0.32,
        speed: 350,
        speedLabel: "Ultra-Fast",
        available: true,
      },
    });
  };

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
        {/* ── Search Bar ── */}
        <View style={styles.searchWrapper}>
          <MaterialIcons
            name="search"
            size={22}
            color={colors.outline}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Where are we charging?"
            placeholderTextColor={colors.outline}
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        {/* ── Quick Filters ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginTop: 20 }}
          contentContainerStyle={{ gap: 12, paddingHorizontal: 2 }}
        >
          <FilterChip
            icon="bolt"
            label="Available Now"
            active={activeFilter === 0}
            onPress={() => setActiveFilter(0)}
          />
          <FilterChip
            icon="speed"
            label="Ultra-Fast"
            active={activeFilter === 1}
            onPress={() => setActiveFilter(1)}
          />
          <FilterChip
            icon="star"
            label="Top Rated"
            active={activeFilter === 2}
            onPress={() => setActiveFilter(2)}
          />
        </ScrollView>

        {/* ── Hero: Best Match Card ── */}
        {/* Mimics: md:col-span-8 bento card with kinetic gradient overlay */}
        <View style={styles.heroCard}>
          {/* Gradient overlay */}
          <LinearGradient
            colors={["rgba(163,166,255,0.12)", "rgba(96,99,238,0.12)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />

          {/* Top row: name + match score */}
          <View style={styles.heroTopRow}>
            <View>
              <Text style={styles.aiLabel}>AI RECOMMENDATION</Text>
              <Text style={styles.heroTitle}>Volt-Hub North</Text>
              <Text style={styles.heroSubtitle}>
                2.4 miles away • On your route
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.matchScore}>98%</Text>
              <Text style={styles.matchLabel}>MATCH SCORE</Text>
            </View>
          </View>

          {/* Bottom row: stats + reserve button */}
          <View style={styles.heroStatsRow}>
            <View>
              <Text style={styles.statLabel}>OUTPUT</Text>
              <Text style={styles.statValue}>350 kW</Text>
            </View>
            <View>
              <Text style={styles.statLabel}>PRICE</Text>
              <Text style={styles.statValue}>$0.32/kWh</Text>
            </View>
            <View>
              <Text style={styles.statLabel}>AVAILABLE</Text>
              <Text style={[styles.statValue, { color: colors.secondary }]}>
                4/6
              </Text>
            </View>
            <TouchableOpacity activeOpacity={0.85} onPress={handleReserve}>
              <LinearGradient
                colors={[colors.primary, colors.primaryDim]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.reserveBtn}
              >
                <MaterialIcons
                  name="near-me"
                  size={18}
                  color={colors.onPrimaryFixed}
                />
                <Text style={styles.reserveBtnText}>RESERVE</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Smart Battery / Connection Card ── */}
        {/*
          SmartBatteryCard renders one of three layouts:
            carState='idle'      → plain ring + range note (no car connected)
            carState='connected' → ring + 4 driving stats (car connected, not charging)
            carState='charging'  → ring + 4 charging stats + pulse animation (active charge)

          In production, replace CAR_STATE / CAR_DATA with real API/WebSocket data.
        */}
        <SmartBatteryCard
          carState={CAR_STATE}
          data={CAR_DATA}
          onRingPress={() => router.push("/charging")}
        />

        {/* ── Map Placeholder ── */}
        {/* 
          In production, replace this with:
            import MapView from 'react-native-maps';
            <MapView style={styles.map} initialRegion={...} />
          
          react-native-maps is not included in this demo to keep
          dependencies minimal, but the container sizing is identical.
        */}
        <View style={styles.mapContainer}>
          <AppImage
            source={{
              uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuC6Uto__yipScIbWfsfhLm-PVzGqnSYXGn80UUPMwjMzdXhmZLmvgxiuUDTxuBfOl-x1C4sJsoOyQLuqthVDKroc7wHP978-Rdnlga1wGHY43XD5OHJWrmHTWubiv5LEvbWDg3mR-mmMgLiuzRFtRofCp04m5GFfDja8yd2QAFEMg_SMyoOPBjw_ZS0nQn8uKysj4KRguUVxXCQ9htABOFaD8RdueiZvFT77Of4nWSNUvPuexu2rSICcDUNqmJMpEHZz6WImQkpiIg",
            }}
            style={styles.mapImage}
            resizeMode="cover"
          />
          {/* Dark overlay */}
          <LinearGradient
            colors={["transparent", "rgba(6,14,32,0.6)"]}
            style={StyleSheet.absoluteFill}
          />

          {/* Map pin: READY */}
          <View style={[styles.mapPin, { left: "30%", top: "40%" }]}>
            <View style={styles.pinBubbleReady}>
              <MaterialIcons
                name="electric-bolt"
                size={22}
                color={colors.onSecondary}
              />
            </View>
            <View style={styles.pinLabel}>
              <Text style={styles.pinLabelText}>READY</Text>
            </View>
          </View>

          {/* Map pin: 12 MIN */}
          <View style={[styles.mapPin, { right: "22%", top: "30%" }]}>
            <View style={styles.pinBubbleWait}>
              <MaterialIcons
                name="hourglass-empty"
                size={16}
                color={colors.outline}
              />
            </View>
            <View style={styles.pinLabel}>
              <Text style={[styles.pinLabelText, { color: colors.outline }]}>
                12 MIN
              </Text>
            </View>
          </View>

          {/* Map controls */}
          <View style={styles.mapControls}>
            <TouchableOpacity style={styles.mapControlBtn} activeOpacity={0.8}>
              <MaterialIcons
                name="my-location"
                size={20}
                color={colors.onSurface}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.mapControlBtn} activeOpacity={0.8}>
              <MaterialIcons name="layers" size={20} color={colors.onSurface} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Nearby Hubs List ── */}
        <View style={styles.nearbyHeader}>
          <Text style={styles.nearbyTitle}>Nearby hubs</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <StationRow
          name="Eco-Charge East"
          distance="0.8 mi"
          power="150 kW Max"
          available="3 Available"
          status="available"
          iconColor={colors.secondary}
        />
        <StationRow
          name="Ion-X Downtown"
          distance="1.2 mi"
          power="350 kW Max"
          available="In Use"
          status="busy"
          iconColor={colors.primary}
        />
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 24,
    paddingBottom: 16,
  },

  // Search
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    height: 56,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.3)",
  },
  searchIcon: { marginRight: 10 },
  searchInput: {
    flex: 1,
    color: colors.onSurface,
    fontFamily: fonts.body,
    fontSize: 16,
  },

  // Filter chips
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 999,
    gap: 6,
  },
  chipActive: {
    backgroundColor: colors.secondary,
  },
  chipLabel: {
    fontFamily: fonts.label,
    fontSize: 13,
    color: colors.onSurfaceVariant,
  },
  chipLabelActive: {
    color: colors.onSecondary,
    fontFamily: fonts.labelBold,
  },

  // Hero card
  heroCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 28,
    padding: 24,
    overflow: "hidden",
  },
  heroTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  aiLabel: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 11,
    color: colors.secondary,
    letterSpacing: 2,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 28,
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 4,
  },
  matchScore: {
    fontFamily: fonts.headlineBlack,
    fontSize: 36,
    color: colors.primary,
    lineHeight: 40,
  },
  matchLabel: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.outline,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  heroStatsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: 20,
    marginTop: 32,
  },
  statLabel: {
    fontFamily: fonts.label,
    fontSize: 10,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 22,
    color: colors.onSurface,
  },
  reserveBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
    gap: 6,
    // shadow
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  reserveBtnText: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 14,
    color: colors.onPrimaryFixed,
    letterSpacing: 0.5,
  },

  // Battery card styles moved to cardStyles / pillStyles objects
  // above the main component (co-located with SmartBatteryCard component).

  // Map
  mapContainer: {
    height: 240,
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: colors.surfaceContainer,
  },
  mapImage: {
    width: "100%",
    height: "100%",
    opacity: 0.5,
  },
  mapPin: {
    position: "absolute",
    alignItems: "center",
  },
  pinBubbleReady: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 4,
  },
  pinBubbleWait: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceBright,
    alignItems: "center",
    justifyContent: "center",
  },
  pinLabel: {
    marginTop: 6,
    backgroundColor: colors.surfaceContainerHighest,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pinLabelText: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 10,
    color: colors.onSurface,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  mapControls: {
    position: "absolute",
    right: 16,
    top: 16,
    gap: 10,
  },
  mapControlBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(163,166,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  // Nearby
  nearbyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  nearbyTitle: {
    fontFamily: fonts.headline,
    fontSize: 17,
    color: colors.onSurface,
  },
  viewAll: {
    fontFamily: fonts.label,
    fontSize: 13,
    color: colors.primary,
  },
  stationRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 18,
    gap: 16,
  },
  stationIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  stationName: {
    fontFamily: fonts.headline,
    fontSize: 15,
    color: colors.onSurface,
  },
  stationMeta: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 3,
  },
  stationAvailable: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 13,
    color: colors.secondary,
  },
  stationType: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.outline,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 2,
  },
});
