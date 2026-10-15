// screens/StationDetailScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import { fonts } from "../constants/colors";
import { STATIONS } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

const STICKY_BAR_HEIGHT = 54 + 12 + 12;

const AMENITY_ICONS = {
  Parking: "local-parking",
  Restroom: "wc",
  Café: "local-cafe",
  "Wi-Fi": "wifi",
  "24/7": "schedule",
};

// ─────────────────────────────────────────────────────────────────────────────
// Connector row
// ─────────────────────────────────────────────────────────────────────────────
function ConnectorRow({ type, power, status, isLast, colors, styles }) {
  const isFree = status === "Free";
  const isBusy = status === "In Use";

  const statusColor = isFree
    ? colors.accent
    : isBusy
      ? colors.warning
      : colors.error;

  return (
    <View style={[styles.connectorRow, !isLast && styles.rowDivider]}>
      <View style={styles.connectorIcon}>
        <MaterialIcons name="ev-station" size={18} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.connectorType}>{type}</Text>
        <Text style={styles.connectorPower}>{power}</Text>
      </View>
      <View
        style={[styles.statusPill, { backgroundColor: `${statusColor}14` }]}
      >
        <View
          style={[styles.statusPillDot, { backgroundColor: statusColor }]}
        />
        <Text style={[styles.statusPillText, { color: statusColor }]}>
          {status}
        </Text>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Live availability panel
// ─────────────────────────────────────────────────────────────────────────────
function LiveAvailability({ station, colors, styles }) {
  // Simulate a freshness timestamp — in production, from the network sync
  const minutesAgo = 2;
  const isStale = minutesAgo > 10;

  return (
    <View style={styles.availabilityCard}>
      <View style={styles.availabilityHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.availabilityTitle}>
            {station.availableLabel} available
          </Text>
          <View style={styles.freshnessRow}>
            <View
              style={[
                styles.freshnessDot,
                { backgroundColor: isStale ? colors.warning : colors.accent },
              ]}
            />
            <Text style={styles.freshnessText}>
              Updated {minutesAgo} min ago
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.refreshBtn} activeOpacity={0.7}>
          <MaterialIcons
            name="refresh"
            size={16}
            color={colors.textSecondary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function StationDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const station = STATIONS.find((s) => s.id === params.id) || STATIONS[0];

  const [isFavorite, setIsFavorite] = useState(false);
  const [reported, setReported] = useState(false);

  // ── Navigate: opens Google Maps / Apple Maps with directions ────────────
  const handleNavigate = () => {
    const query = encodeURIComponent(`${station.name}, ${station.area}`);

    const url = Platform.select({
      ios: `maps://?q=${query}`,
      android: `geo:0,0?q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
    });

    Linking.openURL(url).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${query}`,
      );
    });
  };

  // ── Check in ────────────────────────────────────────────────────────────
  const handleCheckIn = () => {
    Alert.alert(
      "Check in at this station?",
      "This starts a charging session and notifies the operator.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Check in", onPress: () => router.push("/scan") },
      ],
    );
  };

  // ── Report ──────────────────────────────────────────────────────────────
  const handleReport = () => {
    Alert.alert(
      "Report an issue",
      "Help other drivers by reporting a problem at this station.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Charger not working", onPress: () => setReported(true) },
        { text: "Wrong location", onPress: () => setReported(true) },
        { text: "Other issue", onPress: () => setReported(true) },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + STICKY_BAR_HEIGHT + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <View style={styles.hero}>
          <AppImage
            source={{ uri: station.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay} />

          <View style={[styles.heroTop, { top: insets.top + 8 }]}>
            <TouchableOpacity
              style={styles.heroBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.white} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity style={styles.heroBtn} activeOpacity={0.8}>
                <MaterialIcons name="share" size={18} color={colors.white} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => setIsFavorite((f) => !f)}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={isFavorite ? "favorite" : "favorite-border"}
                  size={18}
                  color={isFavorite ? colors.accent : colors.white}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.heroBottom}>
            <View style={styles.availBadge}>
              <View style={styles.availDot} />
              <Text style={styles.availText}>
                {station.availableLabel} available
              </Text>
            </View>
            <Text style={styles.heroName}>{station.name}</Text>
            <Text style={styles.heroAddress}>
              {station.area} • {station.distance}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          {/* ── Quick stats ────────────────────────────────────────────── */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <MaterialIcons name="bolt" size={16} color={colors.accent} />
              <Text style={styles.statValue}>{station.power}</Text>
              <Text style={styles.statLabel}>Speed</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="payments" size={16} color={colors.accent} />
              <Text style={styles.statValue}>₹{station.pricePerKwh}</Text>
              <Text style={styles.statLabel}>per kWh</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="star" size={16} color={colors.warning} />
              <Text style={styles.statValue}>{station.rating}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          {/* ── Live availability ──────────────────────────────────────── */}
          <LiveAvailability station={station} colors={colors} styles={styles} />

          {/* ── Connectors ─────────────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Connectors</Text>
            <View style={styles.connectorCard}>
              <ConnectorRow
                type={station.connectorTypes[0] || "CCS2"}
                power={`Max ${station.power}`}
                status={station.isAvailable ? "Free" : "In Use"}
                colors={colors}
                styles={styles}
              />
              <ConnectorRow
                type={station.connectorTypes[1] || "Type 2"}
                power="Max 22 kW"
                status="In Use"
                colors={colors}
                styles={styles}
              />
              <ConnectorRow
                type="CCS2"
                power="Max 60 kW"
                status="Offline"
                isLast
                colors={colors}
                styles={styles}
              />
            </View>
          </View>

          {/* ── Amenities ──────────────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenitiesRow}>
              {station.amenities.map((a) => (
                <View key={a} style={styles.amenityPill}>
                  <MaterialIcons
                    name={AMENITY_ICONS[a] || "check"}
                    size={14}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.amenityText}>{a}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Secondary actions ──────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsCard}>
              <TouchableOpacity
                style={[styles.actionRow, styles.rowDivider]}
                onPress={handleCheckIn}
                activeOpacity={0.85}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name="check-circle-outline"
                    size={18}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Check in here</Text>
                  <Text style={styles.actionSub}>
                    Start a session and let others know you're charging
                  </Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={18}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={handleReport}
                activeOpacity={0.85}
                disabled={reported}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name={reported ? "check-circle" : "report-problem"}
                    size={18}
                    color={reported ? colors.accent : colors.warning}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    {reported ? "Thanks for reporting" : "Report an issue"}
                  </Text>
                  <Text style={styles.actionSub}>
                    {reported
                      ? "Other drivers will be warned about this station"
                      : "Charger not working, wrong location, etc."}
                  </Text>
                </View>
                {!reported && (
                  <MaterialIcons
                    name="chevron-right"
                    size={18}
                    color={colors.textTertiary}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* ── Operating hours ────────────────────────────────────────── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Hours</Text>
            <View style={styles.hoursCard}>
              <MaterialIcons name="schedule" size={18} color={colors.accent} />
              <View style={{ flex: 1 }}>
                <Text style={styles.hoursTitle}>Open 24 hours</Text>
                <Text style={styles.hoursSub}>All days including holidays</Text>
              </View>
              <View style={styles.openPill}>
                <Text style={styles.openPillText}>Open</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* ── Sticky bottom bar — NAVIGATE as primary ──────────────────── */}
      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={styles.navigateBtn}
          onPress={handleNavigate}
          activeOpacity={0.9}
        >
          <MaterialIcons
            name="navigation"
            size={20}
            color={colors.accentText}
          />
          <Text style={styles.navigateBtnText}>
            Navigate • {station.distance}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles factory
// ─────────────────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },

    // Hero
    hero: { height: 300, position: "relative" },
    heroImage: { width: "100%", height: "100%" },
    heroOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.35)",
    },
    heroTop: {
      position: "absolute",
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      zIndex: 10,
    },
    heroBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroBottom: {
      position: "absolute",
      bottom: 24,
      left: 20,
      right: 20,
      gap: 6,
    },
    availBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      alignSelf: "flex-start",
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    availDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },
    availText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    heroName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: colors.white,
      letterSpacing: -0.8,
      marginTop: 4,
    },
    heroAddress: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: "rgba(255,255,255,0.75)",
    },

    body: { padding: 20, gap: 20, marginTop: 4 },

    // Stats
    statsRow: { flexDirection: "row", gap: 10 },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
    },
    statLabel: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },

    // Availability
    availabilityCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    availabilityHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
    },
    availabilityTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 17,
      color: colors.textPrimary,
    },
    freshnessRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      marginTop: 4,
    },
    freshnessDot: { width: 6, height: 6, borderRadius: 3 },
    freshnessText: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
    },
    refreshBtn: {
      width: 34,
      height: 34,
      borderRadius: 12,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },

    // Sections
    section: { gap: 10 },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
    },

    // Connectors
    connectorCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    connectorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    connectorIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    connectorType: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textPrimary,
    },
    connectorPower: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    statusPillDot: { width: 5, height: 5, borderRadius: 3 },
    statusPillText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
    },

    // Amenities
    amenitiesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    amenityPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    amenityText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },

    // Actions
    actionsCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
    },
    actionIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    actionTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    actionSub: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },

    // Hours
    hoursCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    hoursTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    hoursSub: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    openPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.accentMuted,
    },
    openPillText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: colors.accent,
    },

    // Sticky bar
    stickyBar: {
      paddingHorizontal: 20,
      paddingTop: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    navigateBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      height: 54,
      borderRadius: 16,
      backgroundColor: colors.accent,
    },
    navigateBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
  });
