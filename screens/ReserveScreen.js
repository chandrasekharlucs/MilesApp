// src/screens/ReserveScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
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
import ConnectorIcon from "../components/ConnectorIcon";
import StatusPill from "../components/StatusPill";
import { fonts } from "../constants/colors";
import { useLocation } from "../hooks/useLocation";
import useStationPolling from "../hooks/useStationPolling";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";
import { useStationStore } from "../store/stationStore";
import {
  connectorModeLabel,
  connectorPower,
  getAvailabilityLabel,
  getConnectorTypes,
  getPrimaryConnectorType,
  getPublishedChargerCount,
  getStationStatus,
  readAmenities,
} from "../utils/stationDisplay";

const SORTS = [
  { id: "nearest", label: "Nearest", icon: "near-me" },
  { id: "fastest", label: "Fastest", icon: "bolt" },
  { id: "rating", label: "Top rated", icon: "star" },
];

const FILTERS = [
  { id: "all", label: "All", icon: "ev-station" },
  { id: "available", label: "Available now", icon: "check-circle" },
  { id: "fast", label: "Fast", icon: "bolt" },
  { id: "ultra", label: "Ultra fast", icon: "flash-on" },
];

// Providers use different rating/review field names. Accept the ones we map
// into `stations` plus raw Relux aliases, so the card can show both together.
function readRating(station) {
  const ratingValues = [
    station?.rating,
    station?.avg_rating,
    station?.google_rating,
  ].map(Number);
  const value = ratingValues.find((n) => Number.isFinite(n) && n > 0);
  if (value == null) return null;

  const reviewValues = [
    station?.review_count,
    station?.total_reviews,
    station?.google_reviews_count,
  ].map(Number);
  const count = reviewValues.find((n) => Number.isFinite(n) && n >= 0) ?? 0;

  return { value: Math.min(5, value), count };
}

function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function stationPower(s) {
  const connectors = Array.isArray(s.connectors) ? s.connectors : [];
  return (
    Number(s.max_power_kw) || Math.max(0, ...connectors.map(connectorPower))
  );
}

function StationCard({ styles, station, onPress, colors }) {
  const connectors = Array.isArray(station.connectors)
    ? station.connectors
    : [];
  const primaryType = getPrimaryConnectorType(connectors);
  const connectorTypes = getConnectorTypes(connectors).slice(0, 3);
  const power = stationPower(station);
  const status = getStationStatus(station);
  const mode = primaryType ? connectorModeLabel(primaryType) : "Charge point";
  const distance =
    station.distance_m != null ? formatDistance(station.distance_m) : "";
  const rating = readRating(station);
  const chargerCount = getPublishedChargerCount(station);
  const amenities = readAmenities(station);
  const shownAmenities = amenities.slice(0, 4);
  const extraAmenities = amenities.length - shownAmenities.length;

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {/* header */}
      <View style={styles.cardHeader}>
        <View style={styles.cardIconTile}>
          <ConnectorIcon type={primaryType} size={34} colors={colors} />
        </View>
        <View style={styles.cardTitleBlock}>
          <Text style={styles.cardName} numberOfLines={1}>
            {station.name || "Unnamed station"}
          </Text>
          <Text style={styles.cardArea} numberOfLines={1}>
            {station.operator || "Independent"}
            {distance ? `  •  ${distance}` : ""}
          </Text>
        </View>
        {rating && (
          <View style={styles.ratingChip}>
            <MaterialIcons name="star" size={13} color={colors.warning} />
            <Text style={styles.ratingText}>{rating.value.toFixed(1)}</Text>
            {rating.count > 0 && (
              <Text style={styles.ratingCount}>({rating.count})</Text>
            )}
          </View>
        )}
      </View>

      {/* power + status */}
      <View style={styles.cardInfoRow}>
        <View style={styles.powerChip}>
          <MaterialIcons name="bolt" size={14} color={colors.accent} />
          <Text style={styles.powerText}>
            {power > 0 ? `${power} kW` : "Power n/a"}
          </Text>
        </View>
        <Text style={styles.modeText} numberOfLines={1}>
          {mode}
        </Text>
        <View style={styles.pillWrap}>
          <StatusPill status={status} colors={colors} compact />
        </View>
      </View>

      {/* connector types */}
      {connectorTypes.length > 0 && (
        <View style={styles.connectorChips}>
          {connectorTypes.map((type) => (
            <View key={type} style={styles.connectorChip}>
              <ConnectorIcon type={type} size={18} colors={colors} />
              <Text style={styles.connectorChipText} numberOfLines={1}>
                {type}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* amenities (only when the API provides them) */}
      {shownAmenities.length > 0 && (
        <View style={styles.amenityRow}>
          {shownAmenities.map((a) => (
            <View key={a.key} style={styles.amenityDot}>
              <MaterialIcons name={a.icon} size={15} color={colors.accent} />
            </View>
          ))}
          {extraAmenities > 0 && (
            <Text style={styles.amenityMore}>+{extraAmenities}</Text>
          )}
        </View>
      )}

      {/* address */}
      {!!station.address && (
        <View style={styles.addressRow}>
          <MaterialIcons name="place" size={14} color={colors.textTertiary} />
          <Text style={styles.addressText} numberOfLines={1}>
            {station.address}
          </Text>
        </View>
      )}

      {/* footer */}
      <View style={styles.cardFooter}>
        <View style={styles.availability}>
          <MaterialIcons
            name="power"
            size={14}
            color={status.tone === "busy" ? colors.error : colors.textTertiary}
          />
          <Text style={styles.availabilityText} numberOfLines={1}>
            {chargerCount
              ? `${chargerCount} chargers · ${getAvailabilityLabel(station)}`
              : getAvailabilityLabel(station)}
          </Text>
        </View>
        <View style={styles.reserveBtn}>
          <Text style={styles.reserveBtnText}>View & reserve</Text>
          <MaterialIcons
            name="arrow-forward"
            size={14}
            color={colors.accentText}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function ReserveScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const onScroll = useHideOnScroll();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { location, loading: locationLoading } = useLocation();
  const stations = useStationStore((s) => s.stations);
  const stationsLoading = useStationStore((s) => s.loading);
  const stationsError = useStationStore((s) => s.error);
  const loadNearbyStations = useStationStore((s) => s.loadNearbyStations);

  const [search, setSearch] = useState("");
  const [speedFilter, setSpeedFilter] = useState("all");
  const [sortBy, setSortBy] = useState("nearest");

  const hasValidLocation =
    location?.coords?.lat != null && location?.coords?.lng != null;

  const refreshStations = useCallback(
    async (reason) => {
      if (
        locationLoading ||
        location?.coords?.lat == null ||
        location?.coords?.lng == null
      ) {
        return;
      }
      const params = {
        lat: location.coords.lat,
        lng: location.coords.lng,
        radius: 10000,
      };
      console.log("[Charge] nearby station query", params);
      const result = await loadNearbyStations({
        ...params,
        force: reason !== "focus",
        debugLabel: "Charge",
      });
      console.log("[Charge] nearby station result", {
        reason,
        count: result?.stations?.length ?? 0,
        skipped: !!result?.skipped,
        result: JSON.stringify(result.stations),
      });
    },
    [location, locationLoading, loadNearbyStations],
  );

  useStationPolling(refreshStations, {
    enabled: !locationLoading && hasValidLocation,
    label: "Charge",
    refreshKey: `${location?.coords?.lat},${location?.coords?.lng}`,
  });

  const filteredStations = useMemo(() => {
    let list = Array.isArray(stations) ? [...stations] : [];

    if (speedFilter !== "all") {
      list = list.filter((s) => {
        if (speedFilter === "available") {
          return (
            Number(s.available_connectors) > 0 ||
            getStationStatus(s, { allowDerived: false }).tone === "available"
          );
        }
        const p = stationPower(s);
        if (speedFilter === "fast") return p >= 22 && p < 100;
        if (speedFilter === "ultra") return p >= 100;
        return true;
      });
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.address?.toLowerCase().includes(q) ||
          s.operator?.toLowerCase().includes(q),
      );
    }

    if (sortBy === "nearest") {
      list.sort((a, b) => (a.distance_m ?? 1e9) - (b.distance_m ?? 1e9));
    } else if (sortBy === "fastest") {
      list.sort((a, b) => stationPower(b) - stationPower(a));
    } else if (sortBy === "rating") {
      list.sort(
        (a, b) => (readRating(b)?.value ?? 0) - (readRating(a)?.value ?? 0),
      );
    }

    return list;
  }, [stations, speedFilter, search, sortBy]);

  const hasActiveFilters = speedFilter !== "all" || search.trim().length > 0;
  const currentSort = SORTS.find((s) => s.id === sortBy) || SORTS[0];

  const cycleSort = () => {
    const i = SORTS.findIndex((s) => s.id === sortBy);
    setSortBy(SORTS[(i + 1) % SORTS.length].id);
  };

  const clearAll = () => {
    setSpeedFilter("all");
    setSearch("");
  };

  // Pass the station we already loaded. The backend has no /stations/:id
  // endpoint, so relying on the id alone made every card open an error.
  const goToStation = (s) =>
    router.push({
      pathname: "/station-detail",
      params: { id: s.id, station: JSON.stringify(s) },
    });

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
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.headerBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.pageTitle}>Find a charger</Text>
            <TouchableOpacity
              style={styles.sortBtn}
              onPress={cycleSort}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={currentSort.icon}
                size={15}
                color={colors.accent}
              />
              <Text style={styles.sortText}>{currentSort.label}</Text>
            </TouchableOpacity>
          </View>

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
            {FILTERS.map((t) => {
              const active = speedFilter === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  onPress={() => setSpeedFilter(t.id)}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name={t.icon}
                    size={14}
                    color={active ? colors.accentText : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.filterChipText,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View style={styles.list}>
          <View style={styles.listHeader}>
            <Text style={styles.sectionLabel}>
              {stationsLoading && stations.length === 0
                ? "Loading…"
                : `${filteredStations.length} ${filteredStations.length === 1 ? "station" : "stations"}${hasActiveFilters ? " found" : " nearby"}`}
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
              <Text style={styles.emptyTitle}>Couldn&apos;t load chargers</Text>
              <Text style={styles.emptySub}>{stationsError}</Text>
            </View>
          ) : filteredStations.length === 0 ? (
            <View style={styles.emptyState}>
              <MaterialIcons
                name="search-off"
                size={32}
                color={colors.textTertiary}
              />
              <Text style={styles.emptyTitle}>
                {hasActiveFilters ? "No stations match" : "No stations nearby"}
              </Text>
              <Text style={styles.emptySub}>
                {hasActiveFilters
                  ? "Try a different filter or clear your search"
                  : "No charging stations found within 10 km"}
              </Text>
            </View>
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
    scroll: { paddingHorizontal: 20, gap: 20 },
    headerBlock: { gap: 16 },
    titleRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    pageTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 26,
      color: colors.textPrimary,
      letterSpacing: -0.8,
    },
    sortBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingVertical: 7,
      paddingHorizontal: 12,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      borderRadius: 999,
    },
    sortText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 12,
      color: colors.accent,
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
    filtersRow: { gap: 8 },
    filterChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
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

    list: { gap: 14 },
    listHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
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

    // Card
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
      gap: 14,
    },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
    cardIconTile: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.tileGreen,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    cardTitleBlock: { flex: 1, gap: 3 },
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
    },
    ratingChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 3,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: colors.tileAmber,
    },
    ratingText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 12,
      color: colors.textPrimary,
    },
    ratingCount: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
    },
    cardInfoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    powerChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 8,
    },
    powerText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 12,
      color: colors.accent,
    },
    modeText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    pillWrap: { marginLeft: "auto", maxWidth: 130 },
    connectorChips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    connectorChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      maxWidth: "48%",
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },
    connectorChipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textPrimary,
    },
    amenityRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    amenityDot: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    amenityMore: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
      marginLeft: 2,
    },
    addressRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    addressText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      flexShrink: 1,
    },
    cardFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    availability: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    availabilityText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    reserveBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: colors.accent,
    },
    reserveBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 12,
      color: colors.accentText,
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
