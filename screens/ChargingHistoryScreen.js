// src/screens/ChargingHistoryScreen.js
import { MaterialIcons } from "@expo/vector-icons";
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
import { colors, fonts } from "../constants/colors";
import { CHARGING_SESSIONS } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

const FILTERS = ["This month", "3 months", "This year", "All time"];

function SessionRow({ styles, item, isLast }) {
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

export default function ChargingHistoryScreen() {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState(0);
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const totalEnergy = CHARGING_SESSIONS.reduce((s, x) => s + x.energy, 0);
  const totalSpent = CHARGING_SESSIONS.reduce((s, x) => s + x.cost, 0);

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

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
        >
          {FILTERS.map((f, i) => (
            <TouchableOpacity
              key={f}
              style={[
                styles.filterChip,
                filter === i && styles.filterChipActive,
              ]}
              onPress={() => setFilter(i)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filter === i && styles.filterChipTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.sessionCard}>
          {CHARGING_SESSIONS.map((s, i) => (
            <SessionRow
              key={s.id}
              item={s}
              isLast={i === CHARGING_SESSIONS.length - 1}
              styles={styles}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 20 },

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
    summaryValueRow: { flexDirection: "row", alignItems: "baseline", gap: 3 },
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
  });
