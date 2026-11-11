// src/screens/ChargingHistoryScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import { fonts } from "../constants/colors";
import { CHARGING_SESSIONS } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

// ─────────────────────────────────────────────────────────────────────────────
// Filter definitions
// Each filter has an `id` and a `getStartDate(now)` function that returns the
// earliest timestamp to include, or null for "everything".
// ─────────────────────────────────────────────────────────────────────────────
const FILTERS = [
  {
    id: "month",
    label: "This month",
    // First day of the current month at 00:00
    getStartDate: (now) => new Date(now.getFullYear(), now.getMonth(), 1),
  },
  {
    id: "3months",
    label: "3 months",
    // First day of the month 2 months back — spans 3 calendar months total
    getStartDate: (now) => new Date(now.getFullYear(), now.getMonth() - 2, 1),
  },
  {
    id: "year",
    label: "This year",
    // First day of the current year
    getStartDate: (now) => new Date(now.getFullYear(), 0, 1),
  },
  {
    id: "all",
    label: "All time",
    getStartDate: () => null,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Session row
// ─────────────────────────────────────────────────────────────────────────────
function SessionRow({ item, isLast, colors, styles }) {
  return (
    <View style={[styles.sessionRow, !isLast && styles.rowDivider]}>
      <View style={styles.sessionIcon}>
        <MaterialIcons name="bolt" size={20} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.sessionName} numberOfLines={1}>
          {item.stationName}
        </Text>
        <Text style={styles.sessionDate}>{item.date}</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={styles.sessionKwh}>{item.energy} kWh</Text>
        <Text style={styles.sessionCost}>₹{item.cost}</Text>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────────────────────
function EmptyState({ onClear, colors, styles }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <MaterialIcons name="history" size={26} color={colors.textTertiary} />
      </View>
      <Text style={styles.emptyTitle}>No sessions in this range</Text>
      <Text style={styles.emptySub}>
        Try a wider time range to see your history
      </Text>
      <TouchableOpacity
        style={styles.emptyBtn}
        onPress={onClear}
        activeOpacity={0.85}
      >
        <Text style={styles.emptyBtnText}>Show all time</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function ChargingHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [filterIndex, setFilterIndex] = useState(0);
  const activeFilter = FILTERS[filterIndex];

  // ── Filter pipeline ─────────────────────────────────────────────────────
  const filteredSessions = useMemo(() => {
    const now = new Date();
    const start = activeFilter.getStartDate(now);

    if (!start) return CHARGING_SESSIONS;

    return CHARGING_SESSIONS.filter((s) => {
      const t = new Date(s.timestamp);
      return t >= start && t <= now;
    });
  }, [activeFilter]);

  // ── Summary reflects filtered sessions only ─────────────────────────────
  const totalEnergy = useMemo(
    () => filteredSessions.reduce((sum, s) => sum + s.energy, 0),
    [filteredSessions],
  );
  const totalSpent = useMemo(
    () => filteredSessions.reduce((sum, s) => sum + s.cost, 0),
    [filteredSessions],
  );

  const handleClear = () => {
    const allTimeIndex = FILTERS.findIndex((f) => f.id === "all");
    setFilterIndex(allTimeIndex);
  };

  return (
    <View style={styles.screen}>
      <BackHeader title="Charging history" onBack={() => router.back()} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Summary ──────────────────────────────────────────────────── */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>TOTAL ENERGY</Text>
            <View style={styles.summaryValueRow}>
              <Text style={styles.summaryValue}>{totalEnergy.toFixed(1)}</Text>
              <Text style={styles.summaryUnit}>kWh</Text>
            </View>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>TOTAL SPENT</Text>
            <View style={styles.summaryValueRow}>
              <Text style={styles.summaryValue}>₹{totalSpent.toFixed(0)}</Text>
            </View>
          </View>
        </View>

        {/* ── Filters ──────────────────────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
        >
          {FILTERS.map((f, i) => {
            const active = filterIndex === i;
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilterIndex(i)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Session count ────────────────────────────────────────────── */}
        <Text style={styles.countLabel}>
          {filteredSessions.length}{" "}
          {filteredSessions.length === 1 ? "session" : "sessions"}
        </Text>

        {/* ── List ─────────────────────────────────────────────────────── */}
        {filteredSessions.length === 0 ? (
          <EmptyState onClear={handleClear} colors={colors} styles={styles} />
        ) : (
          <View style={styles.sessionCard}>
            {filteredSessions.map((s, i) => (
              <SessionRow
                key={s.id}
                item={s}
                isLast={i === filteredSessions.length - 1}
                colors={colors}
                styles={styles}
              />
            ))}
          </View>
        )}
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
    scroll: { paddingHorizontal: 20, gap: 16 },

    // Summary
    summaryCard: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    summaryItem: { flex: 1, gap: 6 },
    summaryDivider: {
      width: 1,
      backgroundColor: colors.border,
      marginHorizontal: 12,
    },
    summaryLabel: {
      fontFamily: fonts.body,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1,
    },
    summaryValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 3,
    },
    summaryValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },
    summaryUnit: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },

    // Filters
    filtersRow: { gap: 8 },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterChipActive: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    filterChipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
    },
    filterChipTextActive: {
      color: colors.accentText,
      fontFamily: fonts.bodySemiBold,
    },

    // Count label
    countLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
      marginTop: 4,
    },

    // Session card
    sessionCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    sessionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    sessionIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    sessionName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    sessionDate: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    sessionKwh: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textPrimary,
    },
    sessionCost: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },

    emptyState: {
      alignItems: "center",
      gap: 8,
      paddingVertical: 40,
      paddingHorizontal: 24,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    emptyTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
      marginTop: 4,
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 18,
    },
    emptyBtn: {
      marginTop: 12,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    emptyBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
    },
  });
