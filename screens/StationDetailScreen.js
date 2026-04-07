// src/screens/StationDetailScreen.js
// Child screen — Station detail, connectors, time picker, confirm reservation
// Pushed from ReserveListScreen with station data as params

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import { colors, fonts } from "../constants/colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Time slots data ──────────────────────────────────────────────────────────
const TIME_SLOTS = [
  { id: 0, label: "Now", time: "14:15", status: "free" },
  { id: 1, label: "Selected", time: "14:45", status: "selected" },
  { id: 2, label: "Soon", time: "15:15", status: "free" },
  { id: 3, label: "Soon", time: "15:45", status: "free" },
  { id: 4, label: "Full", time: "16:15", status: "full" },
  { id: 5, label: "Later", time: "16:45", status: "free" },
];

// ─── Connector Row ────────────────────────────────────────────────────────────
function ConnectorItem({ type, maxPower, statusLabel, isOccupied }) {
  return (
    <View style={[connStyles.item, isOccupied && connStyles.itemOccupied]}>
      {/* Icon circle */}
      <View
        style={[
          connStyles.iconCircle,
          isOccupied && connStyles.iconCircleOccupied,
        ]}
      >
        <MaterialIcons
          name="ev-station"
          size={22}
          color={isOccupied ? colors.outline : colors.primary}
        />
      </View>

      {/* Info */}
      <View style={{ flex: 1 }}>
        <View style={connStyles.nameRow}>
          <Text
            style={[
              connStyles.connName,
              isOccupied && { color: colors.outline },
            ]}
          >
            {type}
          </Text>
          <Text
            style={[
              connStyles.connStatus,
              { color: isOccupied ? colors.error : colors.secondary },
            ]}
          >
            {statusLabel}
          </Text>
        </View>
        <Text style={connStyles.connPower}>{maxPower}</Text>
      </View>
    </View>
  );
}
const connStyles = StyleSheet.create({
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "transparent",
    flex: 1,
    minWidth: (SCREEN_WIDTH - 80) / 2, // two-per-row on wider screens
  },
  itemOccupied: { opacity: 0.5 },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: "rgba(163,166,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleOccupied: { backgroundColor: colors.surfaceContainer },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  connName: {
    fontFamily: fonts.headline,
    fontSize: 14,
    color: colors.onSurface,
  },
  connStatus: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
  },
  connPower: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
});

// ─── Time Slot Button ─────────────────────────────────────────────────────────
function TimeSlot({ slot, isSelected, onPress }) {
  const isFull = slot.status === "full";
  return (
    <TouchableOpacity
      style={[
        slotStyles.slot,
        isSelected && slotStyles.slotSelected,
        isFull && slotStyles.slotFull,
      ]}
      onPress={isFull ? undefined : onPress}
      activeOpacity={isFull ? 1 : 0.8}
      disabled={isFull}
    >
      <Text
        style={[
          slotStyles.slotLabel,
          isSelected && { color: colors.primary },
          isFull && { color: colors.error },
        ]}
      >
        {slot.label.toUpperCase()}
      </Text>
      <Text
        style={[
          slotStyles.slotTime,
          isSelected && { color: colors.primary },
          isFull && { color: colors.outline },
        ]}
      >
        {slot.time}
      </Text>
    </TouchableOpacity>
  );
}
const slotStyles = StyleSheet.create({
  slot: {
    flex: 1,
    minWidth: (SCREEN_WIDTH - 64) / 3 - 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    borderRadius: 16,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.2)",
    margin: 4,
  },
  slotSelected: {
    borderWidth: 2,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  slotFull: {
    backgroundColor: colors.surfaceContainer,
    borderColor: "transparent",
    opacity: 0.5,
  },
  slotLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  slotTime: {
    fontFamily: fonts.headline,
    fontSize: 15,
    color: colors.onSurface,
  },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function StationDetailScreen() {
  const insets = useSafeAreaInsets();
  const [selectedSlot, setSelectedSlot] = useState(1);
  const router = useRouter();
  const params = useLocalSearchParams();
  const stationName = params.name || "VoltHub Central";
  const stationAddress = params.address || "452 Kinetic Way, Neo-Veridia";
  const stationImage =
    params.image ||
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCQjudgXhCbXrNylGNYc9b3GBnfgb8tCAZjhT7emarMlnOYpCoCck-MXG3RMEUqihEBmH-bedaP0zEyviQasGn0cDa6DVHYvphKAw3LoZsvuIwcf28eDdQAGh1NNc2AnI4DyHITmJcsIjdWXmp7cCHGi85eZ6nvgTtbm8kTkbI1aYlBi81T5ht7mV5xNQVm-5dWY8Qjq1g4b5gAzZ6izY6qvJn0krkpDOooLFxeaXfxX-QNCTAOnGCv_KsfFBTzj3N3R8gpIJIOpVw";
  const stationDist = params.dist || "0.8 mi";
  const stationPrice = params.price || "$0.42/kWh";
  const available = params.available || true;

  return (
    <View style={styles.container}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: 0, paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero Image ── */}
        <View style={styles.heroSection}>
          {/* Back + share/fav action bar overlay */}
          <View style={[styles.heroTopBar, { top: insets.top + 8 }]}>
            <TouchableOpacity
              style={styles.heroActionBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name="arrow-back"
                size={20}
                color={colors.onSurface}
              />
            </TouchableOpacity>
            <View style={styles.heroActionRight}>
              <TouchableOpacity
                style={styles.heroActionBtn}
                activeOpacity={0.8}
              >
                <MaterialIcons name="share" size={20} color="#94a3b8" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.heroActionBtn}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name="favorite-border"
                  size={20}
                  color="#94a3b8"
                />
              </TouchableOpacity>
            </View>
          </View>
          <AppImage
            source={{ uri: stationImage }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          {/* Gradient overlay: top transparent → bottom dark */}
          <LinearGradient
            colors={["transparent", "rgba(6,14,32,0.95)"]}
            style={StyleSheet.absoluteFill}
          />

          {/* Station info overlay */}
          <View style={styles.heroOverlay}>
            {/* Available badge */}
            <View style={styles.availableBadge}>
              <Text style={styles.availableBadgeText}>
                {available ? "Available Now" : "Not Available"}
              </Text>
            </View>

            {/* Name + address */}
            <View style={styles.heroNameRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.stationName}>{stationName}</Text>
                <Text style={styles.stationAddress}>
                  {stationAddress} • {stationDist}
                </Text>
              </View>

              {/* Rating box */}
              <View style={styles.ratingBox}>
                <Text style={styles.ratingLabel}>RATING</Text>
                <View style={styles.ratingRow}>
                  <MaterialIcons
                    name="star"
                    size={14}
                    color={colors.secondary}
                  />
                  <Text style={styles.ratingValue}>4.9</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ── Bento: Pricing + Connectors ── */}

        {/* Pricing card */}
        <View style={styles.pricingCard}>
          <MaterialIcons
            name="payments"
            size={24}
            color={colors.primary}
            style={{ marginBottom: 8 }}
          />
          <Text style={styles.pricingTitle}>Pricing</Text>
          <View style={styles.pricingRow}>
            <Text style={styles.pricingValue}>{stationPrice}</Text>
            <Text style={styles.pricingUnit}>/kWh</Text>
          </View>
          <Text style={styles.pricingNote}>
            Flat rate. No hidden idling fees for the first 30 mins after charge.
          </Text>

          {/* Decorative bolt (from HTML: absolute -right-4 opacity-5) */}
          <View style={styles.pricingBolt}>
            <MaterialIcons name="bolt" size={80} color={colors.primary} />
          </View>
        </View>

        {/* Amenities card */}
        <View style={styles.amenitiesCard}>
          <View style={styles.amenitiesHeader}>
            <MaterialIcons name="apps" size={20} color={colors.primary} />
            <Text style={styles.amenitiesTitle}>Amenities</Text>
          </View>
          <View style={styles.amenitiesPills}>
            {[
              { icon: "local-parking", label: "Secure Parking" },
              { icon: "wc", label: "Restrooms" },
              { icon: "local-cafe", label: "Café" },
              { icon: "wifi", label: "WiFi" },
            ].map((a) => (
              <View key={a.label} style={styles.amenityPill}>
                <MaterialIcons
                  name={a.icon}
                  size={16}
                  color={colors.secondary}
                />
                <Text style={styles.amenityPillText}>{a.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Connectors card */}
        <View style={styles.connectorsCard}>
          <View style={styles.connHeaderRow}>
            <Text style={styles.connTitle}>Available Connectors</Text>
            <Text style={styles.connActiveCount}>3 active units</Text>
          </View>

          {/* Connectors grid — two per row */}
          <View style={styles.connGrid}>
            <ConnectorItem
              type="CCS 2"
              maxPower="Max 350 kW"
              statusLabel="Free"
              isOccupied={false}
            />
            <ConnectorItem
              type="CHAdeMO"
              maxPower="Max 150 kW"
              statusLabel="Free"
              isOccupied={false}
            />
          </View>
          <View style={styles.connGrid}>
            <ConnectorItem
              type="CCS 2"
              maxPower="Est. 12m left"
              statusLabel="In Use"
              isOccupied={true}
            />
          </View>
        </View>

        {/* ── Time Selector ── */}
        <View style={styles.timeSection}>
          <View style={styles.timeHeader}>
            <MaterialIcons name="schedule" size={22} color={colors.primary} />
            <Text style={styles.timeTitle}>Select Arrival Window</Text>
          </View>

          {/* Grid of time slots — 3 columns */}
          <View style={styles.slotsGrid}>
            {TIME_SLOTS.map((slot) => (
              <TimeSlot
                key={slot.id}
                slot={slot}
                isSelected={selectedSlot === slot.id}
                onPress={() => setSelectedSlot(slot.id)}
              />
            ))}
          </View>
        </View>

        {/* ── Reservation Summary Card ── */}
        <LinearGradient
          colors={[colors.surfaceContainerHigh, colors.surfaceContainer]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          {/* Left: icon + info */}
          <View style={styles.summaryLeft}>
            <View style={styles.summaryIcon}>
              <MaterialIcons
                name="confirmation-number"
                size={28}
                color={colors.secondary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryTitle}>Reservation Summary</Text>
              <Text style={styles.summaryDetail}>
                Stall #04 • CCS 2 (350kW) • {TIME_SLOTS[selectedSlot].time} -{" "}
                {String(
                  parseInt(TIME_SLOTS[selectedSlot].time.split(":")[0]) + 1,
                ).padStart(2, "0")}
                :{TIME_SLOTS[selectedSlot].time.split(":")[1]}
              </Text>
              <View style={styles.summaryPreCond}>
                <MaterialIcons
                  name="electric-car"
                  size={14}
                  color={colors.secondary}
                />
                <Text style={styles.summaryPreCondText}>
                  Pre-conditioning initiated for your route
                </Text>
              </View>
            </View>
          </View>

          {/* Reserve button */}
          <TouchableOpacity style={styles.reserveBtn} activeOpacity={0.85}>
            <Text style={styles.reserveBtnText}>Reserve Slot</Text>
          </TouchableOpacity>
        </LinearGradient>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { paddingTop: 0 },

  // Hero
  heroSection: {
    height: 280,
    overflow: "hidden",
  },
  heroImage: { width: "100%", height: "100%" },
  heroOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
  },
  availableBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.secondary,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  availableBadgeText: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 11,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  heroNameRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
  },
  stationName: {
    fontFamily: fonts.headlineBlack,
    fontSize: 30,
    color: colors.onBackground,
    letterSpacing: -1,
  },
  stationAddress: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  ratingBox: {
    backgroundColor: "rgba(25,37,64,0.9)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.2)",
  },
  ratingLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  ratingValue: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.secondary,
  },

  // Pricing card
  pricingCard: {
    margin: 16,
    marginBottom: 8,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    padding: 28,
    overflow: "hidden",
  },
  pricingTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.onSurface,
    marginBottom: 12,
  },
  pricingRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  pricingValue: {
    fontFamily: fonts.headlineBlack,
    fontSize: 40,
    color: colors.secondary,
  },
  pricingUnit: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    color: colors.onSurfaceVariant,
  },
  pricingNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    fontStyle: "italic",
    marginTop: 10,
    lineHeight: 18,
  },
  pricingBolt: {
    position: "absolute",
    right: -12,
    bottom: -12,
    opacity: 0.07,
  },

  // Connectors card
  connectorsCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    padding: 24,
  },
  connHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  connTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
  },
  connActiveCount: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 11,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  connGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },

  // Time section
  timeSection: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  timeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  timeTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 20,
    color: colors.onSurface,
  },
  slotsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -4,
  },

  // Summary card
  summaryCard: {
    marginTop: 75,
    borderRadius: 24,
    padding: 24,
    gap: 16,
  },
  summaryLeft: {
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
  },
  summaryIcon: {
    width: 60,
    height: 60,
    borderRadius: 999,
    backgroundColor: "rgba(163,166,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(206,238,147,0.2)",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  summaryTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
  },
  summaryDetail: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 4,
  },
  summaryPreCond: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  summaryPreCondText: {
    fontFamily: fonts.labelBold,
    fontSize: 12,
    color: colors.secondary,
  },
  // Hero top action bar
  heroTopBar: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    zIndex: 20,
  },
  heroActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroActionRight: {
    flexDirection: "row",
    gap: 8,
  },

  // Amenities
  amenitiesCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    padding: 20,
  },
  amenitiesHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  amenitiesTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.onSurface,
  },
  amenitiesPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  amenityPillText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.onSurface,
  },

  reserveBtn: {
    backgroundColor: colors.secondary,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: "center",
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  reserveBtnText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 17,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
