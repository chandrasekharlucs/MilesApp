// screens/ReserveScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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
import AppImage from "../components/AppImage";
import BackHeader from "../components/BackHeader";
import { colors, fonts } from "../constants/colors";
import { STATIONS } from "../constants/mockData";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";

// ── Filter definitions ──────────────────────────────────────────────────────
// Each filter has an id (used in state) and a `test(station)` predicate.
// "All" is a no-op — its predicate always returns true.
const FILTERS = [
  { id: "all", label: "All", test: () => true },
  {
    id: "ccs2",
    label: "CCS2",
    test: (s) => s.connectorTypes?.includes("CCS2"),
  },
  {
    id: "type2",
    label: "Type 2",
    test: (s) => s.connectorTypes?.includes("Type 2"),
  },
  {
    id: "chademo",
    label: "CHAdeMO",
    test: (s) => s.connectorTypes?.includes("CHAdeMO"),
  },
  {
    id: "available",
    label: "Available",
    test: (s) => s.isAvailable === true,
  },
  {
    id: "24_7",
    label: "24/7",
    // Works if "24/7" is listed in station.amenities
    test: (s) => s.amenities?.includes("24/7"),
  },
];

// ── Station card ────────────────────────────────────────────────────────────
function StationCard({ styles, station, onPress }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <AppImage
        source={{ uri: station.image }}
        style={styles.cardImage}
        resizeMode="cover"
      />
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardName} numberOfLines={1}>
              {station.name}
            </Text>
            <Text style={styles.cardArea}>
              {station.area} • {station.distance}
            </Text>
          </View>
          <View
            style={[
              styles.availPill,
              !station.isAvailable && styles.availPillBusy,
            ]}
          >
            <Text
              style={[
                styles.availText,
                !station.isAvailable && { color: colors.error },
              ]}
            >
              {station.availableLabel}
            </Text>
          </View>
        </View>

        <View style={styles.cardStats}>
          <View style={styles.stat}>
            <MaterialIcons name="bolt" size={14} color={colors.accent} />
            <Text style={styles.statText}>{station.power}</Text>
          </View>
          <View style={styles.statDot} />
          <View style={styles.stat}>
            <MaterialIcons
              name="payments"
              size={14}
              color={colors.textSecondary}
            />
            <Text style={styles.statText}>₹{station.pricePerKwh}/kWh</Text>
          </View>
          <View style={styles.statDot} />
          <View style={styles.stat}>
            <MaterialIcons name="star" size={14} color={colors.warning} />
            <Text style={styles.statText}>{station.rating}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ── Empty state ─────────────────────────────────────────────────────────────
function EmptyState({ styles, onClear }) {
  return (
    <View style={styles.emptyState}>
      <MaterialIcons name="search-off" size={32} color={colors.textTertiary} />
      <Text style={styles.emptyTitle}>No stations found</Text>
      <Text style={styles.emptySub}>
        Try a different filter or clear your search
      </Text>
      <TouchableOpacity
        style={styles.emptyBtn}
        onPress={onClear}
        activeOpacity={0.85}
      >
        <Text style={styles.emptyBtnText}>Clear filters</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Screen ──────────────────────────────────────────────────────────────────
export default function ReserveScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const onScroll = useHideOnScroll();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [search, setSearch] = useState("");
  const [filterId, setFilterId] = useState("all");

  const activeFilter = FILTERS.find((f) => f.id === filterId) || FILTERS[0];

  // ── Filter + search pipeline ─────────────────────────────────────────────
  const filteredStations = useMemo(() => {
    let list = STATIONS;

    // 1. Apply chip filter
    list = list.filter(activeFilter.test);

    // 2. Apply search
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.area?.toLowerCase().includes(q) ||
          s.network?.toLowerCase().includes(q),
      );
    }

    return list;
  }, [activeFilter, search]);

  const hasActiveFilters = filterId !== "all" || search.trim().length > 0;

  const clearAll = () => {
    setFilterId("all");
    setSearch("");
  };

  const goToStation = (s) =>
    router.push({ pathname: "/station-detail", params: { id: s.id } });

  return (
    <View style={styles.screen}>
      <BackHeader title="Charge" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        {/* Sticky header block */}
        <View style={styles.stickyBlock}>
          <Text style={styles.pageTitle}>Find a charger</Text>

          <View style={styles.searchBar}>
            <MaterialIcons
              name="search"
              size={20}
              color={colors.textTertiary}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Station, area or network"
              placeholderTextColor={colors.textTertiary}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
            {search.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearch("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.7}
              >
                <MaterialIcons
                  name="close"
                  size={18}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersRow}
          >
            {FILTERS.map((f) => {
              const active = filterId === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setFilterId(f.id)}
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
        </View>

        {/* List */}
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text style={styles.sectionLabel}>
              {filteredStations.length}{" "}
              {filteredStations.length === 1 ? "station" : "stations"}
              {hasActiveFilters ? " found" : " nearby"}
            </Text>
            {hasActiveFilters && (
              <TouchableOpacity onPress={clearAll} activeOpacity={0.7}>
                <Text style={styles.clearLink}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {filteredStations.length === 0 ? (
            <EmptyState onClear={clearAll} styles={styles} />
          ) : (
            filteredStations.map((s) => (
              <StationCard
                key={s.id}
                station={s}
                onPress={() => goToStation(s)}
                styles={styles}
              />
            ))
          )}
          <TouchableOpacity
            style={styles.addStationCard}
            onPress={() => router.push("/add-station")}
            activeOpacity={0.85}
          >
            <View style={styles.addStationIcon}>
              <MaterialIcons
                name="add-location-alt"
                size={24}
                color={colors.accent}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.addStationTitle}>
                Missing a charging station?
              </Text>
              <Text style={styles.addStationSub}>
                Help the community by adding it to the map.
              </Text>
            </View>
            <MaterialIcons
              name="chevron-right"
              size={20}
              color={colors.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20 },

    stickyBlock: {
      backgroundColor: colors.background,
      paddingBottom: 12,
      gap: 14,
    },
    pageTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 26,
      color: colors.textPrimary,
      letterSpacing: -0.8,
    },
    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 14,
      height: 48,
      paddingHorizontal: 14,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textPrimary,
    },
    filtersRow: { gap: 8, marginTop: 8 },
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

    list: { gap: 12, marginTop: 8 },
    listHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 4,
      paddingHorizontal: 2,
    },
    sectionLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
    },
    clearLink: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.accent,
    },

    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    cardImage: { width: "100%", height: 120 },
    cardBody: { padding: 16, gap: 12 },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 10,
    },
    cardName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
      letterSpacing: -0.3,
    },
    cardArea: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    availPill: {
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    availPillBusy: { backgroundColor: "rgba(255, 90, 95, 0.1)" },
    availText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    cardStats: { flexDirection: "row", alignItems: "center", gap: 10 },
    stat: { flexDirection: "row", alignItems: "center", gap: 5 },
    statText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    statDot: {
      width: 3,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: colors.textTertiary,
    },

    // Empty state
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
    addStationCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      borderStyle: "dashed",
      marginTop: 8,
    },
    addStationIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    addStationTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    addStationSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
  });
