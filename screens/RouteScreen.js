// src/screens/RouteScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import { fonts } from "../constants/colors";
import { ROUTE_DATA } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

// ─────────────────────────────────────────────────────────────────────────────
// Segment sub-component
// Receives colors + styles as props (can't access parent's hook result)
// ─────────────────────────────────────────────────────────────────────────────
function Segment({ item, isLast, colors, styles }) {
  return (
    <View style={styles.segRow}>
      <View style={styles.segCol}>
        <View style={styles.segDot} />
        {!isLast && <View style={styles.segLine} />}
      </View>
      <View style={styles.segContent}>
        <Text style={styles.segTitle}>{item.title}</Text>
        <Text style={styles.segRoute}>{item.route}</Text>
        <View style={styles.segStatsRow}>
          <View>
            <Text style={styles.segStatLabel}>CONSUMPTION</Text>
            <Text style={styles.segStatValue}>{item.consumption} Wh/km</Text>
          </View>
          <View>
            <Text style={styles.segStatLabel}>END SOC</Text>
            <Text style={[styles.segStatValue, { color: colors.accent }]}>
              {item.endSoc}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function RouteScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [origin, setOrigin] = useState(ROUTE_DATA.origin);
  const [destination, setDestination] = useState(ROUTE_DATA.destination);

  return (
    <View style={styles.screen}>
      <BackHeader title="Route" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>Plan your route</Text>

        {/* ── Inputs ─────────────────────────────────────────────────── */}
        <View style={styles.inputCard}>
          <View style={styles.inputGroup}>
            <View style={styles.inputDot} />
            <TextInput
              style={styles.input}
              value={origin}
              onChangeText={setOrigin}
              placeholder="Origin"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
          <View style={styles.inputDivider} />
          <View style={styles.inputGroup}>
            <MaterialIcons name="location-on" size={16} color={colors.accent} />
            <TextInput
              style={styles.input}
              value={destination}
              onChangeText={setDestination}
              placeholder="Where to?"
              placeholderTextColor={colors.textTertiary}
            />
          </View>

          <TouchableOpacity style={styles.primaryBtn} activeOpacity={0.9}>
            <Text style={styles.primaryBtnText}>Calculate route</Text>
          </TouchableOpacity>
        </View>

        {/* ── Summary ────────────────────────────────────────────────── */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryValue}>
                {ROUTE_DATA.totalDistance}
              </Text>
              <Text style={styles.summaryUnit}>km total</Text>
            </View>
            <View style={styles.summaryTimeBlock}>
              <Text style={styles.summaryTimeLabel}>TRAVEL TIME</Text>
              <Text style={styles.summaryTime}>{ROUTE_DATA.estimatedTime}</Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressLabel}>
              Start • {ROUTE_DATA.startSoc}%
            </Text>
            <Text style={[styles.progressLabel, { color: colors.accent }]}>
              {ROUTE_DATA.stops.length} stop
            </Text>
            <Text style={styles.progressLabel}>End • {ROUTE_DATA.endSoc}%</Text>
          </View>
        </View>

        {/* ── Recommended stops ──────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Recommended stops</Text>

        {ROUTE_DATA.stops.map((stop) => (
          <View key={stop.id} style={styles.stopCard}>
            <View style={styles.stopIcon}>
              <MaterialIcons
                name="ev-station"
                size={20}
                color={colors.accent}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stopName} numberOfLines={1}>
                {stop.name}
              </Text>
              <Text style={styles.stopMeta}>
                {stop.distance} km away • {stop.power} • ₹{stop.pricePerKwh}/kWh
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.textTertiary}
            />
          </View>
        ))}

        {/* ── Segment breakdown ──────────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Segment breakdown</Text>
        <View style={styles.segmentCard}>
          {ROUTE_DATA.segments.map((seg, i) => (
            <Segment
              key={seg.id}
              item={seg}
              isLast={i === ROUTE_DATA.segments.length - 1}
              colors={colors}
              styles={styles}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles factory — rebuilt whenever colors change
// ─────────────────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 20 },

    pageTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 26,
      color: colors.textPrimary,
      letterSpacing: -0.8,
    },

    // Input card
    inputCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 4,
    },
    inputGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      height: 48,
    },
    inputDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.textSecondary,
    },
    input: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textPrimary,
    },
    inputDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginLeft: 24,
    },
    primaryBtn: {
      height: 50,
      borderRadius: 14,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 12,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },

    // Summary card
    summaryCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 16,
    },
    summaryTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    summaryValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 36,
      color: colors.textPrimary,
      letterSpacing: -1.5,
      lineHeight: 40,
    },
    summaryUnit: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    summaryTimeBlock: { alignItems: "flex-end" },
    summaryTimeLabel: {
      fontFamily: fonts.body,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1,
    },
    summaryTime: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
      marginTop: 3,
    },
    progressTrack: {
      height: 6,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 999,
      overflow: "hidden",
    },
    progressFill: {
      width: "70%",
      height: "100%",
      backgroundColor: colors.accent,
      borderRadius: 999,
    },
    progressLabels: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    progressLabel: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },

    // Section title
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
      marginTop: 4,
    },

    // Stop card
    stopCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    stopIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    stopName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    stopMeta: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },

    // Segment card + rows
    segmentCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    segRow: { flexDirection: "row", gap: 14 },
    segCol: { alignItems: "center", width: 16 },
    segDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.accent,
      marginTop: 6,
    },
    segLine: {
      flex: 1,
      width: 2,
      backgroundColor: colors.border,
      marginTop: 4,
    },
    segContent: { flex: 1, paddingBottom: 24 },
    segTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    segRoute: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    segStatsRow: { flexDirection: "row", gap: 32, marginTop: 10 },
    segStatLabel: {
      fontFamily: fonts.body,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1,
      marginBottom: 3,
    },
    segStatValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
  });
