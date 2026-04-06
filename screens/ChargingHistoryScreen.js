// src/screens/ChargingHistoryScreen.js
// Full charging history with:
//   - Month filter chips (horizontal scroll)
//   - Filter bottom sheet (Last 30 days / 3 months / 6 months / This Year / All time)
//   - Stats bento (total energy + wallet balance)
//   - Session list
//   - "Coming Soon" banner

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import { colors, fonts } from "../constants/colors";

const { height: SCREEN_H } = Dimensions.get("window");

// ─── Data ─────────────────────────────────────────────────────────────────────
const MONTH_FILTERS = [
  "Oct 2023",
  "Sep 2023",
  "Aug 2023",
  "Jul 2023",
  "Jun 2023",
  "May 2023",
];

const TIME_FILTERS = [
  { id: "l30", label: "Last 30 days" },
  { id: "l3m", label: "Last 3 months" },
  { id: "l6m", label: "Last 6 months" },
  { id: "ytd", label: "This year" },
  { id: "ly", label: "Last year" },
  { id: "all", label: "All time" },
];

const SESSIONS = [
  {
    id: 1,
    icon: "ev-station",
    name: "Downtown Supercharger",
    date: "Oct 24 • 04:32 PM",
    kwh: "42.5 kWh",
    cost: "-$18.42",
  },
  {
    id: 2,
    icon: "electric-bolt",
    name: "Westside Mall Plugs",
    date: "Oct 21 • 11:15 AM",
    kwh: "28.1 kWh",
    cost: "-$12.10",
  },
  {
    id: 3,
    icon: "bolt",
    name: "Highway Service A1",
    date: "Oct 18 • 09:44 PM",
    kwh: "65.8 kWh",
    cost: "-$28.30",
  },
  {
    id: 4,
    icon: "ev-station",
    name: "Central Parking Lot",
    date: "Oct 15 • 01:20 PM",
    kwh: "15.2 kWh",
    cost: "-$6.54",
  },
  {
    id: 5,
    icon: "electric-bolt",
    name: "South Hub Station",
    date: "Oct 12 • 06:10 AM",
    kwh: "48.9 kWh",
    cost: "-$21.02",
  },
  {
    id: 6,
    icon: "bolt",
    name: "Kinetic Hub - Downtown",
    date: "Oct 09 • 02:45 PM",
    kwh: "38.4 kWh",
    cost: "-$16.13",
  },
  {
    id: 7,
    icon: "ev-station",
    name: "Volt Reserve Elite",
    date: "Oct 05 • 08:20 AM",
    kwh: "72.1 kWh",
    cost: "-$34.61",
  },
];

// ─── Session row ──────────────────────────────────────────────────────────────
function SessionRow({ session }) {
  return (
    <TouchableOpacity style={sStyles.row} activeOpacity={0.8}>
      <View style={sStyles.iconCircle}>
        <MaterialIcons name={session.icon} size={22} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={sStyles.name}>{session.name}</Text>
        <Text style={sStyles.date}>{session.date}</Text>
      </View>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={sStyles.kwh}>{session.kwh}</Text>
        <Text style={sStyles.cost}>{session.cost}</Text>
      </View>
    </TouchableOpacity>
  );
}

const sStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 20,
    padding: 16,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurface,
  },
  date: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  kwh: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurface,
  },
  cost: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 13,
    color: colors.error,
    marginTop: 2,
  },
});

// ─── Filter bottom sheet ──────────────────────────────────────────────────────
function FilterSheet({ visible, selected, onSelect, onClose }) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 1 : 0,
      tension: 80,
      friction: 12,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [400, 0],
  });

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={fStyles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <Animated.View
        style={[
          fStyles.sheet,
          { paddingBottom: insets.bottom + 16, transform: [{ translateY }] },
        ]}
      >
        {/* Handle */}
        <View style={fStyles.handle} />
        <Text style={fStyles.sheetTitle}>Filter by Period</Text>
        {TIME_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[
              fStyles.filterRow,
              selected === f.id && fStyles.filterRowActive,
            ]}
            onPress={() => {
              onSelect(f.id);
              onClose();
            }}
            activeOpacity={0.8}
          >
            <Text
              style={[
                fStyles.filterLabel,
                selected === f.id && fStyles.filterLabelActive,
              ]}
            >
              {f.label}
            </Text>
            {selected === f.id && (
              <MaterialIcons name="check" size={18} color={colors.secondary} />
            )}
          </TouchableOpacity>
        ))}
      </Animated.View>
    </Modal>
  );
}

const fStyles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceContainerHigh,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 4,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: colors.outlineVariant,
    alignSelf: "center",
    marginBottom: 16,
  },
  sheetTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 20,
    color: colors.onSurface,
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(64,72,93,0.08)",
  },
  filterRowActive: {},
  filterLabel: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.onSurfaceVariant,
  },
  filterLabelActive: {
    fontFamily: fonts.headlineExtraBold,
    color: colors.secondary,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ChargingHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [activeMonth, setActiveMonth] = useState(0);
  const [timeFilter, setTimeFilter] = useState("l30");
  const [filterVisible, setFilterVisible] = useState(false);

  const activeLabel =
    TIME_FILTERS.find((f) => f.id === timeFilter)?.label || "Last 30 days";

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
        <Text style={styles.headerTitle}>charging history</Text>
        <TouchableOpacity
          style={styles.tuneBtn}
          onPress={() => setFilterVisible(true)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="tune" size={20} color={colors.onSurface} />
          {timeFilter !== "l30" && <View style={styles.tuneDot} />}
        </TouchableOpacity>
      </View>

      {/* Active filter pill */}
      {timeFilter !== "l30" && (
        <View style={styles.activeFilterRow}>
          <View style={styles.activeFilterPill}>
            <MaterialIcons
              name="filter-list"
              size={13}
              color={colors.secondary}
            />
            <Text style={styles.activeFilterText}>{activeLabel}</Text>
          </View>
          <TouchableOpacity
            onPress={() => setTimeFilter("l30")}
            activeOpacity={0.7}
          >
            <Text style={styles.clearFilter}>Clear</Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Month filter chips ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.monthChips}
        >
          {MONTH_FILTERS.map((m, i) => (
            <TouchableOpacity
              key={m}
              style={[
                styles.monthChip,
                activeMonth === i && styles.monthChipActive,
              ]}
              onPress={() => setActiveMonth(i)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.monthChipText,
                  activeMonth === i && styles.monthChipTextActive,
                ]}
              >
                {m}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* ── Stats bento ── */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardGlass]}>
            <MaterialIcons name="bolt" size={30} color={colors.secondary} />
            <View style={{ marginTop: "auto" }}>
              <Text style={styles.statLabel}>Total Energy</Text>
              <View style={styles.statValueRow}>
                <Text style={styles.statValue}>1,284</Text>
                <Text style={styles.statUnit}>kWh</Text>
              </View>
            </View>
          </View>
          <View
            style={[
              styles.statCard,
              { backgroundColor: colors.surfaceContainerHigh },
            ]}
          >
            <MaterialIcons
              name="account-balance-wallet"
              size={30}
              color={colors.primary}
            />
            <View style={{ marginTop: "auto" }}>
              <Text style={styles.statLabel}>Wallet Balance</Text>
              <View style={styles.statValueRow}>
                <Text style={styles.statValue}>$142</Text>
                <Text style={[styles.statUnit, { color: colors.primaryFixed }]}>
                  .50
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Session count row ── */}
        <View style={styles.activityHeader}>
          <Text style={styles.activityTitle}>recent activity</Text>
          <View style={styles.sessionCountBadge}>
            <Text style={styles.sessionCountText}>32 sessions</Text>
          </View>
        </View>

        {/* ── Session list ── */}
        <View style={styles.sessionList}>
          {SESSIONS.map((s) => (
            <SessionRow key={s.id} session={s} />
          ))}
        </View>

        {/* ── Coming Soon banner ── */}
        <View style={styles.banner}>
          <AppImage
            source={{
              uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuCnYdImF74-0lTLgCwDgT4MqRmb7l3lFkkd7dr8gtEc8KUgbCvUWipuEQCTEInSyIhB-Z41jrgjFSoFlQ4oM3O8B6gCUgE6xWDYvv0NnUO2JXFlKsPHlM2HOPd2m8Z1m96oRjb6rXXUrTNmlGXykmFC6mz7tQh4IsIxfvdSQ9lox-h9md-UCIPvwuJ8qsZj_cadT5SH8z7M_LFkZ1SCvePneRG2qathCnYHxBPcSfZ2EoQhx46Di4wSk7oJY5OHnw1_-xcnAM-HX5g",
            }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
          <LinearGradient
            colors={[`${colors.surface}00`, colors.surface]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.bannerContent}>
            <Text style={styles.bannerSub}>Coming Soon</Text>
            <Text style={styles.bannerTitle}>Autonomous Charging Hubs</Text>
          </View>
        </View>
      </ScrollView>

      {/* Filter bottom sheet */}
      <FilterSheet
        visible={filterVisible}
        selected={timeFilter}
        onSelect={setTimeFilter}
        onClose={() => setFilterVisible(false)}
      />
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
    fontSize: 18,
    color: colors.onSurface,
    textTransform: "lowercase",
  },
  tuneBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  tuneDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.secondary,
    borderWidth: 2,
    borderColor: colors.surface,
  },

  activeFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  activeFilterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: `${colors.secondary}15`,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  activeFilterText: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
    color: colors.secondary,
  },
  clearFilter: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.outline,
  },

  scroll: { paddingHorizontal: 20, gap: 20 },

  // Month chips
  monthChips: { gap: 8, paddingHorizontal: 2 },
  monthChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
  },
  monthChipActive: { backgroundColor: colors.primary },
  monthChipText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 13,
    color: colors.onSurfaceVariant,
  },
  monthChipTextActive: { color: colors.onPrimaryFixed },

  // Stats
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 20,
    height: 160,
    gap: 0,
  },
  statCardGlass: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: `${colors.primary}20`,
    backgroundImage: `linear-gradient(135deg, rgba(163,166,255,0.1) 0%, rgba(163,166,255,0.05) 100%)`,
  },
  statLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 4,
  },
  statValueRow: { flexDirection: "row", alignItems: "baseline", gap: 3 },
  statValue: {
    fontFamily: fonts.headlineBlack,
    fontSize: 30,
    color: colors.onSurface,
  },
  statUnit: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 13,
    color: colors.secondary,
  },

  // Activity
  activityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  activityTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
    textTransform: "lowercase",
  },
  sessionCountBadge: {
    backgroundColor: `${colors.secondary}20`,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sessionCountText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 10,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  sessionList: { gap: 10 },

  // Banner
  banner: {
    height: 180,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: colors.surfaceContainerHigh,
  },
  bannerContent: { position: "absolute", bottom: 20, left: 20, right: 20 },
  bannerSub: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 4,
    marginBottom: 4,
  },
  bannerTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 19,
    color: colors.onSurface,
  },
});
