// src/screens/GarageScreen.js
// Pushed from Account → Garage link

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import { colors, fonts } from "../constants/colors";

// Vehicle image from the HTML doc
const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDAPZPBmP5IUxTB0Ldm7ZIap9etSL2hxZPOtuGa8rd5ODBgJKWl_wYxom2zLkEfIUCHtRzOVuCA-e21WAFCc1ocTC2gpz-yq7DrjIniIVEMYbN5e-89b_Lf65JKcz8dWOAXLeNRdZzyI7NxASsPHpBHguwzA_YaQNSW-RFRYsrn4qK3S519p9Ome9akfs_O4cw8uTVlWNxNkWyALt362H6ZagMTOOHgmK5aMn4GHciHqDz_W-l6ZNz3qev9i_P8oTeev171i2YMmPg";

const FLEET = [
  { id: 1, type: "Sedan", name: "Tesla Model 3", soc: "84%", primary: true },
  {
    id: 2,
    type: "Motorcycle",
    name: "Livewire One",
    soc: "84%",
    primary: false,
  },
  { id: 3, type: "Bicycle", name: "VanMoof S5", soc: "84%", primary: false },
];

const DIAGNOSTICS = [
  {
    icon: "speed",
    label: "Odometer",
    value: "12,482 mi",
    extra: null,
    iconColor: colors.primary,
  },
  {
    icon: "tire-repair",
    label: "Tire Pressure",
    value: "36 PSI",
    extra: "Normal",
    iconColor: colors.secondary,
  },
  {
    icon: "terminal",
    label: "Software",
    value: "v11.4.2",
    extra: "latest",
    iconColor: colors.primary,
  },
];

// ─── Fleet card ───────────────────────────────────────────────────────────────
function FleetCard({ vehicle, onEdit, onDelete }) {
  return (
    <View style={[fcStyles.card, vehicle.primary && fcStyles.cardPrimary]}>
      {vehicle.primary && (
        <View style={fcStyles.primaryBadge}>
          <Text style={fcStyles.primaryBadgeText}>Primary</Text>
        </View>
      )}
      <View style={{ gap: 2 }}>
        <Text style={fcStyles.type}>{vehicle.type}</Text>
        <Text style={fcStyles.name}>{vehicle.name}</Text>
      </View>
      <View style={fcStyles.bottom}>
        <View style={fcStyles.actions}>
          <TouchableOpacity
            style={fcStyles.actionBtn}
            onPress={onEdit}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name="edit"
              size={14}
              color={colors.onSurfaceVariant}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={fcStyles.actionBtnDanger}
            onPress={onDelete}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name="delete"
              size={14}
              color={`${colors.error}99`}
            />
          </TouchableOpacity>
        </View>
        <Text
          style={[
            fcStyles.soc,
            !vehicle.primary && { color: `${colors.onSurface}40` },
          ]}
        >
          {vehicle.soc} SoC
        </Text>
      </View>
    </View>
  );
}

const fcStyles = StyleSheet.create({
  card: {
    minWidth: 220,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 18,
    padding: 20,
    gap: 32,
    justifyContent: "space-between",
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  cardPrimary: {
    borderColor: `${colors.primary}60`,
    backgroundColor: colors.surfaceContainerHighest,
  },
  primaryBadge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomLeftRadius: 12,
  },
  primaryBadgeText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 9,
    color: colors.onPrimaryFixed,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  type: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    color: `${colors.onSurface}40`,
    textTransform: "uppercase",
    letterSpacing: 3,
  },
  name: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.onSurface,
    marginTop: 4,
  },
  bottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  actions: { flexDirection: "row", gap: 8 },
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnDanger: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  soc: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 13,
    color: colors.secondary,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function GarageScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Garage</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Section heading ── */}
        <View style={styles.sectionHeadRow}>
          <View>
            <Text style={styles.sectionHeadSub}>Garage</Text>
            <Text style={styles.sectionHeadTitle}>Your fleet</Text>
          </View>
          <TouchableOpacity style={styles.editBtn} activeOpacity={0.8}>
            <MaterialIcons name="edit" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* ── Hero vehicle card ── */}
        <View style={styles.heroCard}>
          {/* Glow blob */}
          <View style={styles.heroGlow} pointerEvents="none" />

          <View style={styles.heroTop}>
            <View>
              <Text style={styles.heroName}>Tesla Model 3</Text>
              <Text style={styles.heroSub}>Long Range AWD • 2023</Text>
            </View>
            <View style={styles.connectedBadge}>
              <Text style={styles.connectedBadgeText}>Connected</Text>
            </View>
          </View>

          {/* Vehicle image */}
          <View style={styles.heroImageWrapper}>
            <LinearGradient
              colors={["transparent", `${colors.surfaceContainerLow}CC`]}
              style={StyleSheet.absoluteFill}
            />
            <AppImage
              source={{ uri: HERO_IMAGE }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>

          {/* Stat cards */}
          <View style={styles.statGrid}>
            {/* Battery */}
            <View style={styles.statCard}>
              <View style={styles.statCardTop}>
                <MaterialIcons name="bolt" size={24} color={colors.secondary} />
                <Text style={styles.statCardLabel}>Battery</Text>
              </View>
              <Text style={styles.statCardValueGreen}>84%</Text>
              <Text style={styles.statCardSub}>242 mi estimated</Text>
              <View style={styles.statBar}>
                <View
                  style={[
                    styles.statBarFill,
                    { width: "84%", backgroundColor: colors.secondary },
                  ]}
                />
              </View>
            </View>
            {/* Health */}
            <View style={styles.statCard}>
              <View style={styles.statCardTop}>
                <MaterialIcons
                  name="monitor-heart"
                  size={24}
                  color={colors.primary}
                />
                <Text style={styles.statCardLabel}>Health</Text>
              </View>
              <Text style={styles.statCardValueBlue}>98/100</Text>
              <Text style={styles.statCardSub}>Status: Optimal</Text>
            </View>
          </View>
        </View>

        {/* ── System diagnostics ── */}
        <Text style={styles.diagTitle}>System diagnostics</Text>
        <View style={styles.diagList}>
          {DIAGNOSTICS.map((d) => (
            <TouchableOpacity
              key={d.label}
              style={styles.diagRow}
              activeOpacity={0.8}
            >
              <View style={styles.diagIconBox}>
                <MaterialIcons name={d.icon} size={24} color={d.iconColor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.diagLabel}>{d.label}</Text>
                <View style={styles.diagValueRow}>
                  <Text style={styles.diagValue}>{d.value}</Text>
                  {d.extra && (
                    <View
                      style={[
                        styles.diagExtra,
                        d.extra === "latest"
                          ? styles.diagExtraBlue
                          : styles.diagExtraGreen,
                      ]}
                    >
                      <Text
                        style={[
                          styles.diagExtraText,
                          d.extra === "latest"
                            ? { color: colors.primary }
                            : { color: colors.secondary },
                        ]}
                      >
                        {d.extra}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={colors.outlineVariant}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* ── My Garage fleet section ── */}
        <View style={styles.garageHeader}>
          <Text style={styles.garageTitle}>My Garage</Text>
          <TouchableOpacity activeOpacity={0.7}>
            <Text style={styles.viewFleet}>View Fleet</Text>
          </TouchableOpacity>
        </View>

        {/* Add vehicle button */}
        <TouchableOpacity
          style={styles.addVehicleBtn}
          onPress={() => router.push("/add-vehicle")}
          activeOpacity={0.85}
        >
          <MaterialIcons name="add" size={22} color={colors.onSecondary} />
          <Text style={styles.addVehicleBtnText}>Add New Vehicle</Text>
        </TouchableOpacity>

        {/* Horizontal fleet scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.fleetScroll}
        >
          {FLEET.map((v) => (
            <FleetCard
              key={v.id}
              vehicle={v}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          ))}
        </ScrollView>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: colors.surface,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 20,
    color: colors.onSurface,
  },

  scroll: { paddingHorizontal: 20, gap: 20 },

  // Section heading
  sectionHeadRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  sectionHeadSub: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 12,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 4,
  },
  sectionHeadTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 28,
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  editBtn: {
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },

  // Hero card
  heroCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 24,
    overflow: "hidden",
    gap: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  heroGlow: {
    position: "absolute",
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 999,
    backgroundColor: `${colors.primary}18`,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 24,
    paddingBottom: 0,
  },
  heroName: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 22,
    color: colors.onSurface,
  },
  heroSub: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  connectedBadge: {
    backgroundColor: `${colors.secondary}18`,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: `${colors.secondary}30`,
  },
  connectedBadgeText: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  heroImageWrapper: { height: 180, width: "100%", overflow: "hidden" },
  heroImage: { width: "100%", height: "100%" },
  statGrid: { flexDirection: "row", padding: 16, gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 18,
    padding: 16,
    gap: 4,
  },
  statCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  statCardLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  statCardValueGreen: {
    fontFamily: fonts.headlineBlack,
    fontSize: 32,
    color: colors.secondary,
    lineHeight: 36,
  },
  statCardValueBlue: {
    fontFamily: fonts.headlineBlack,
    fontSize: 32,
    color: colors.primary,
    lineHeight: 36,
  },
  statCardSub: {
    fontFamily: fonts.body,
    fontSize: 10,
    color: colors.onSurfaceVariant,
  },
  statBar: {
    height: 4,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 999,
    overflow: "hidden",
    marginTop: 8,
  },
  statBarFill: { height: "100%", borderRadius: 999 },

  // Diagnostics
  diagTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.onSurface,
    textTransform: "lowercase",
  },
  diagList: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: 20,
    overflow: "hidden",
    gap: 0,
  },
  diagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(64,72,93,0.08)",
  },
  diagIconBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.surfaceVariant,
    alignItems: "center",
    justifyContent: "center",
  },
  diagLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginBottom: 2,
  },
  diagValueRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  diagValue: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
  },
  diagExtra: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  diagExtraBlue: { backgroundColor: `${colors.primary}20` },
  diagExtraGreen: { backgroundColor: `${colors.secondary}20` },
  diagExtraText: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  // Garage section
  garageHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  garageTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.onSurface,
    textTransform: "lowercase",
  },
  viewFleet: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 12,
    color: colors.primary,
  },

  addVehicleBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.secondary,
    borderRadius: 20,
    paddingVertical: 16,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
  },
  addVehicleBtnText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 13,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 2,
  },

  fleetScroll: { gap: 12, paddingBottom: 4 },
});
