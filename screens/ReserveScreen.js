// src/screens/ReserveScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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
import ConnectorIcon from "../components/ConnectorIcon";
import StatusPill from "../components/StatusPill";
import { fonts } from "../constants/colors";
import { useLocation } from "../hooks/useLocation";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";
import { useStationStore } from "../store/stationStore";
import {
  connectorModeLabel,
  connectorPower,
  getAvailabilityLabel,
  getConnectorTypes,
  getPrimaryConnectorType,
  getStationStatus,
} from "../utils/stationDisplay";

function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function maxPowerOf(connectors) {
  if (!Array.isArray(connectors) || connectors.length === 0) return 0;
  return Math.max(
    ...connectors.map((c) => Number(c.power_kw ?? c.PowerKW) || 0),
  );
}

function StationCard({ styles, station, onPress, colors }) {
  const connectors = Array.isArray(station.connectors)
    ? station.connectors
    : [];
  const primaryType = getPrimaryConnectorType(connectors);
  const connectorTypes = getConnectorTypes(connectors).slice(0, 3);
  const power =
    Number(station.max_power_kw) ||
    Math.max(0, ...connectors.map(connectorPower));
  const status = getStationStatus(station);
  const mode = primaryType ? connectorModeLabel(primaryType) : "Charge point";
  const distance =
    station.distance_m != null ? formatDistance(station.distance_m) : "";

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.cardAccent} />
      <View style={styles.cardMain}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIconTile}>
            <ConnectorIcon type={primaryType} size={26} colors={colors} />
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
          <MaterialIcons
            name="chevron-right"
            size={18}
            color={colors.textTertiary}
          />
        </View>

        <View style={styles.cardInfoRow}>
          <View style={styles.powerChip}>
            <MaterialIcons name="bolt" size={13} color={colors.accent} />
            <Text style={styles.powerText}>
              {power > 0 ? `${power} kW` : "Power n/a"}
            </Text>
          </View>
          <Text style={styles.modeText}>{mode}</Text>
        </View>

        <View style={styles.cardFooter}>
          <MaterialIcons
            name="power"
            size={13}
            color={
              status.tone === "busy" ? colors.error : colors.textTertiary
            }
          />
          <Text style={styles.availabilityText}>
            {getAvailabilityLabel(station)}
          </Text>
          <View style={styles.pillWrap}>
            <StatusPill status={status} colors={colors} compact />
          </View>
        </View>

        {connectorTypes.length > 0 && (
          <View style={styles.connectorChips}>
            {connectorTypes.map((type) => (
              <View key={type} style={styles.connectorChip}>
                <ConnectorIcon type={type} size={14} colors={colors} />
                <Text style={styles.connectorChipText} numberOfLines={1}>
                  {type}
                </Text>
              </View>
            ))}
          </View>
        )}

        {!!station.address && (
          <View style={styles.addressRow}>
            <MaterialIcons name="place" size={13} color={colors.textTertiary} />
            <Text style={styles.addressText} numberOfLines={1}>
              {station.address}
            </Text>
          </View>
        )}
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

  useEffect(() => {
    if (
      !locationLoading &&
      location?.coords?.lat != null &&
      stations.length === 0
    ) {
      loadNearbyStations({
        lat: location.coords.lat,
        lng: location.coords.lng,
        radius: 10000,
      });
    }
  }, [
    locationLoading,
    location?.coords?.lat,
    location?.coords?.lng,
    stations.length,
    loadNearbyStations,
  ]);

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
        if (speedFilter === "fast")
          return s.max_power_kw >= 22 && s.max_power_kw < 100;
        if (speedFilter === "ultra") return s.max_power_kw >= 100;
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
      list.sort((a, b) => maxPowerOf(b.connectors) - maxPowerOf(a.connectors));
    }

    return list;
  }, [stations, speedFilter, search, sortBy]);

  const hasActiveFilters = speedFilter !== "all" || search.trim().length > 0;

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
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={styles.pageTitle}>Find a charger</Text>
            <TouchableOpacity
              style={styles.sortBtn}
              onPress={() =>
                setSortBy(sortBy === "nearest" ? "fastest" : "nearest")
              }
            >
              <MaterialIcons name="sort" size={16} color={colors.accent} />
              <Text style={styles.sortText}>
                {sortBy === "nearest" ? "Nearest" : "Fastest"}
              </Text>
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
            {[
              { id: "all", label: "All", icon: "ev-station" },
              { id: "available", label: "Available Now", icon: "check-circle" },
              { id: "fast", label: "Fast", icon: "bolt" },
              { id: "ultra", label: "Ultra Fast", icon: "flash-on" },
            ].map((t) => {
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

        {/* List */}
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

    // 👇 Exactly like FlashScreen: paddingHorizontal: 20, gap: 20
    scroll: { paddingHorizontal: 20, gap: 20 },

    // 👇 The header block now uses gap to space out Title, Search, and Chips
    headerBlock: {
      gap: 16,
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
      gap: 4,
      paddingVertical: 6,
      paddingHorizontal: 10,
      backgroundColor: colors.accentMuted,
      borderRadius: 8,
    },
    sortText: {
      fontFamily: fonts.bodyMedium,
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

    list: { gap: 12 },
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
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    cardAccent: {
      position: "absolute",
      left: 0,
      top: 18,
      bottom: 18,
      width: 3,
      backgroundColor: colors.accent,
      borderTopRightRadius: 3,
      borderBottomRightRadius: 3,
    },
    cardMain: { flex: 1, padding: 16, gap: 12 },
    cardHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
    cardIconTile: {
      width: 46,
      height: 46,
      borderRadius: 14,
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
    cardInfoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    powerChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
    },
    powerText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: colors.accent,
    },
    modeText: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    pillWrap: { marginLeft: "auto", maxWidth: 118 },
    cardFooter: { flexDirection: "row", alignItems: "center", gap: 6 },
    availabilityText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    connectorChips: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
    connectorChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      maxWidth: "48%",
      paddingHorizontal: 8,
      paddingVertical: 5,
      borderRadius: 8,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },
    connectorChipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textSecondary,
    },
    addressRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    addressText: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      flexShrink: 1,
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
