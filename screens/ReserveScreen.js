// screens/ReserveScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import { colors, fonts } from "../constants/colors";
import { useLocation } from "../hooks/useLocation";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";
import { useStationStore } from "../store/stationStore";

// ── Helpers ─────────────────────────────────────────────────────────────────
function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function maxPowerOf(connectors) {
  if (!Array.isArray(connectors) || connectors.length === 0) return 0;
  return Math.max(...connectors.map((c) => Number(c.power_kw) || 0));
}

function shortConnectorLabel(type) {
  if (!type || typeof type !== "string") return "";
  // "CCS (Type 2)" → "CCS"
  // "Type 2 (Tethered Connector)" → "Type 2"
  return type.replace(/\s*\(.*\)\s*$/, "").trim();
}

// ── Station card ────────────────────────────────────────────────────────────
function StationCard({ styles, station, onPress, colors }) {
  const maxPower = maxPowerOf(station.connectors);
  const connectorCount = Array.isArray(station.connectors)
    ? station.connectors.length
    : 0;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.cardImage}>
        <MaterialIcons name="ev-station" size={40} color={colors.accent} />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardName} numberOfLines={1}>
              {station.name}
            </Text>
            <Text style={styles.cardArea} numberOfLines={1}>
              {station.operator || "Operator not listed"}
              {station.distance_m != null
                ? `  •  ${formatDistance(station.distance_m)}`
                : ""}
            </Text>
          </View>
          {maxPower > 0 && (
            <View style={styles.availPill}>
              <Text style={styles.availText}>{maxPower} kW</Text>
            </View>
          )}
        </View>

        <View style={styles.cardStats}>
          <View style={styles.stat}>
            <MaterialIcons name="power" size={14} color={colors.accent} />
            <Text style={styles.statText}>
              {connectorCount}{" "}
              {connectorCount === 1 ? "connector" : "connectors"}
            </Text>
          </View>
          {station.address && (
            <>
              <View style={styles.statDot} />
              <View style={styles.stat}>
                <MaterialIcons
                  name="place"
                  size={14}
                  color={colors.textSecondary}
                />
                <Text style={styles.statText} numberOfLines={1}>
                  {station.address.split(",")[0]}
                </Text>
              </View>
            </>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ── Empty state ─────────────────────────────────────────────────────────────
function EmptyState({ styles, onClear, hasFilters }) {
  return (
    <View style={styles.emptyState}>
      <MaterialIcons name="search-off" size={32} color={colors.textTertiary} />
      <Text style={styles.emptyTitle}>
        {hasFilters ? "No stations match" : "No stations nearby"}
      </Text>
      <Text style={styles.emptySub}>
        {hasFilters
          ? "Try a different filter or clear your search"
          : "No charging stations found within 5 km"}
      </Text>
      {hasFilters && (
        <TouchableOpacity
          style={styles.emptyBtn}
          onPress={onClear}
          activeOpacity={0.85}
        >
          <Text style={styles.emptyBtnText}>Clear filters</Text>
        </TouchableOpacity>
      )}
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

  const { location, loading: locationLoading } = useLocation();

  const stations = useStationStore((s) => s.stations);
  const backendConnectors = useStationStore((s) => s.connectors);
  const stationsLoading = useStationStore((s) => s.loading);
  const stationsError = useStationStore((s) => s.error);
  const loadNearbyStations = useStationStore((s) => s.loadNearbyStations);
  const loadConnectors = useStationStore((s) => s.loadConnectors);

  const [search, setSearch] = useState("");
  const [filterId, setFilterId] = useState("all");

  // Load connectors once
  useEffect(() => {
    loadConnectors();
  }, [loadConnectors]);

  // Load stations if list is empty (e.g. user opened Reserve before Flash)
  useEffect(() => {
    if (
      !locationLoading &&
      location?.coords?.lat != null &&
      stations.length === 0
    ) {
      loadNearbyStations({
        lat: location.coords.lat,
        lng: location.coords.lng,
        radius: 5000,
      });
    }
  }, [
    locationLoading,
    location?.coords?.lat,
    location?.coords?.lng,
    stations.length,
    loadNearbyStations,
  ]);

  // ── Filter chips: derived from real connector types in DB ──────────────
  const filterChips = useMemo(() => {
    const base = [{ id: "all", label: "All" }];
    const types = (backendConnectors || [])
      .filter((c) => c?.type)
      .slice(0, 6)
      .map((c) => ({
        id: c.type,
        label: shortConnectorLabel(c.type),
      }))
      .filter((c) => c.label);

    return [...base, ...types];
  }, [backendConnectors]);

  // ── Filter + search pipeline ────────────────────────────────────────────
  const filteredStations = useMemo(() => {
    let list = Array.isArray(stations) ? [...stations] : [];

    // 1. Connector filter
    if (filterId !== "all") {
      list = list.filter((s) =>
        Array.isArray(s.connectors)
          ? s.connectors.some((c) => c.type === filterId)
          : false,
      );
    }

    // 2. Search
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.address?.toLowerCase().includes(q) ||
          s.operator?.toLowerCase().includes(q),
      );
    }

    // 3. Sort by distance (already sorted from backend, but stable for filters)
    list.sort((a, b) => (a.distance_m ?? 1e9) - (b.distance_m ?? 1e9));

    return list;
  }, [stations, filterId, search]);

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
              placeholder="Station, area or operator"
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

          {filterChips.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filtersRow}
            >
              {filterChips.map((f) => {
                const active = filterId === f.id;
                return (
                  <TouchableOpacity
                    key={f.id}
                    style={[
                      styles.filterChip,
                      active && styles.filterChipActive,
                    ]}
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
          )}
        </View>

        {/* List */}
        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text style={styles.sectionLabel}>
              {stationsLoading && stations.length === 0
                ? "Loading…"
                : `${filteredStations.length} ${
                    filteredStations.length === 1 ? "station" : "stations"
                  }${hasActiveFilters ? " found" : " nearby"}`}
            </Text>
            {hasActiveFilters && (
              <TouchableOpacity onPress={clearAll} activeOpacity={0.7}>
                <Text style={styles.clearLink}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          {stationsLoading && stations.length === 0 ? (
            <View style={styles.loadingBlock}>
              <ActivityIndicator size="large" color={colors.accent} />
              <Text style={styles.loadingText}>Finding chargers…</Text>
            </View>
          ) : stationsError && stations.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons
                name="cloud-off"
                size={32}
                color={colors.textTertiary}
              />
              <Text style={styles.emptyTitle}>Couldn't load chargers</Text>
              <Text style={styles.emptySub}>{stationsError}</Text>
              {location?.coords && (
                <TouchableOpacity
                  style={styles.emptyBtn}
                  onPress={() =>
                    loadNearbyStations({
                      lat: location.coords.lat,
                      lng: location.coords.lng,
                      radius: 5000,
                      force: true,
                    })
                  }
                  activeOpacity={0.85}
                >
                  <Text style={styles.emptyBtnText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : filteredStations.length === 0 ? (
            <EmptyState
              onClear={clearAll}
              styles={styles}
              hasFilters={hasActiveFilters}
            />
          ) : (
            filteredStations.map((s) => (
              <StationCard
                key={s.id}
                station={s}
                onPress={() => goToStation(s)}
                colors={colors}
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
    cardImage: {
      width: "100%",
      height: 100,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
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
    availText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    cardStats: { flexDirection: "row", alignItems: "center", gap: 10 },
    stat: { flexDirection: "row", alignItems: "center", gap: 5, flexShrink: 1 },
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

    loadingBlock: {
      alignItems: "center",
      gap: 12,
      paddingVertical: 40,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    loadingText: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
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
