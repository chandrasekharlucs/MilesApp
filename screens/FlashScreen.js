import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FilterSheet from "../components/FilterSheet";
import Header from "../components/Header";
import LocationSearchModal from "../components/LocationSearchModal";
import LocationSheet from "../components/LocationSheet";
import { colors, fonts } from "../constants/colors";
import { POWER_BUCKETS, VEHICLE_TYPES } from "../constants/mockData";
import { useCharging } from "../hooks/useCharging";
import { useLocation } from "../hooks/useLocation";
import useStationPolling from "../hooks/useStationPolling";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";
import { useLocationStore } from "../store/locationStore";
import { useStationStore } from "../store/stationStore";
import { useVehicleStore } from "../store/vehicleStore";
import {
  getAvailabilityLabel,
  getStationStatus,
} from "../utils/stationDisplay";

const DEFAULT_FILTERS = {
  sort: "nearest",
  connectors: [],
  minPower: "any",
  availableOnly: false,
  currentType: "all",
};
const MODAL_SWAP_DELAY_MS = 350;
let promptedThisSession = false;

function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

function availabilityRank(station) {
  const tone = getStationStatus(station).tone;
  if (tone === "available") return 0;
  if (tone === "unavailable") return 3;
  if (tone === "busy") return 2;
  return 1;
}

function availabilityText(station, status) {
  const label = getAvailabilityLabel(station);
  if (label === "Availability not listed" && status.tone !== "unknown") {
    return `${status.label} · availability not listed`;
  }
  return label;
}

function maxPowerOf(connectors) {
  if (!Array.isArray(connectors) || connectors.length === 0) return 0;
  return Math.max(...connectors.map((c) => Number(c.power_kw) || 0));
}

function firstPowerOf(connectors) {
  if (!Array.isArray(connectors) || connectors.length === 0) return 0;
  const withPower = connectors.find((c) => Number(c.power_kw) > 0);
  return withPower ? Number(withPower.power_kw) : 0;
}

function connectorSummary(connectors) {
  if (!Array.isArray(connectors) || connectors.length === 0) return null;
  const uniqueTypes = [
    ...new Set(connectors.map((c) => c.type).filter(Boolean)),
  ];
  if (uniqueTypes.length === 0) return null;
  if (uniqueTypes.length === 1) return uniqueTypes[0];
  return `${uniqueTypes[0]} +${uniqueTypes.length - 1} more`;
}

function VehicleChip({ styles, item, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <MaterialIcons
        name={item.icon}
        size={16}
        color={active ? colors.accentText : colors.textSecondary}
      />
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );
}

function StationRow({ styles, item, onPress }) {
  const status = getStationStatus(item);
  const meta = [item.operator, formatDistance(item.distance_m)]
    .filter(Boolean)
    .join(" • ");

  return (
    <TouchableOpacity
      style={styles.stationRow}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.stationIconTile}>
        <MaterialIcons name="ev-station" size={22} color={colors.accent} />
      </View>
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={styles.stationName} numberOfLines={1}>
          {item.name}
        </Text>
        {!!meta && <Text style={styles.stationMeta}>{meta}</Text>}
        <View style={styles.stationTagsRow}>
          <Text
            style={[
              styles.stationAvail,
              status.tone === "busy" && { color: colors.error },
              status.tone === "unavailable" && { color: colors.error },
              status.tone === "unknown" && { color: colors.textTertiary },
            ]}
          >
            {availabilityText(item, status)}
          </Text>
          {item.max_power_kw > 0 && (
            <>
              <View style={styles.dot} />
              <Text style={styles.stationPrice}>{item.max_power_kw} kW</Text>
            </>
          )}
        </View>
      </View>
      <MaterialIcons
        name="chevron-right"
        size={22}
        color={colors.textTertiary}
      />
    </TouchableOpacity>
  );
}

function NoVehicleCard({ styles, onPress }) {
  return (
    <TouchableOpacity
      style={styles.emptyCard}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.emptyIcon}>
        <MaterialIcons name="directions-car" size={26} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.emptyTitle}>Add your vehicle</Text>
        <Text style={styles.emptySub}>
          Get charger recommendations matched to your EV's connector and range.
        </Text>
      </View>
      <MaterialIcons name="arrow-forward" size={20} color={colors.accent} />
    </TouchableOpacity>
  );
}

function PulseDot({ styles, color = colors.accent }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, []);
  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.4],
  });
  const opacity = pulse.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.7, 0.3, 0],
  });
  return (
    <View style={styles.pulseWrap}>
      <Animated.View
        style={[
          styles.pulseRing,
          { transform: [{ scale }], opacity, backgroundColor: color },
        ]}
      />
      <View style={[styles.pulseCore, { backgroundColor: color }]} />
    </View>
  );
}

export default function FlashScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const fetchRecentLocations = useLocationStore((s) => s.fetchRecentLocations);
  const user = useAuthStore((state) => state.user);
  const onScroll = useHideOnScroll();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const { session, isCharging, startSession, lastSession } = useCharging();
  const { location, loading: locationLoading, saveLocation } = useLocation();

  const vehicles = useVehicleStore((s) => s.vehicles);
  const fetchVehicles = useVehicleStore((s) => s.fetchVehicles);

  const stations = useStationStore((s) => s.stations);
  const stationsLoading = useStationStore((s) => s.loading);
  const stationsError = useStationStore((s) => s.error);
  const attribution = useStationStore((s) => s.attribution);
  const loadNearbyStations = useStationStore((s) => s.loadNearbyStations);

  const [locationSheetVisible, setLocationSheetVisible] = useState(false);
  const [locationSearchVisible, setLocationSearchVisible] = useState(false);
  const [isLocationMandatory, setIsLocationMandatory] = useState(false);
  const [vehicleType, setVehicleType] = useState("car");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);

  const primaryVehicle = vehicles[0];
  const hasVehicle = !!primaryVehicle;
  const hasValidLocation =
    location?.coords?.lat != null && location?.coords?.lng != null;

  useEffect(() => {
    if (user?.id) {
      useLocationStore.getState().hydrate();
      fetchVehicles();
    }
  }, [user]);

  const refreshStations = useCallback(
    async (reason) => {
      if (location?.coords?.lat == null || location?.coords?.lng == null) {
        return;
      }
      const bucket = POWER_BUCKETS.find((p) => p.id === filters.minPower);
      const params = {
        lat: location.coords.lat,
        lng: location.coords.lng,
        radius: 10000,
        connectors: filters.connectors,
        minPower: bucket?.min || 0,
      };
      console.log("[Flash] nearby station query", params);
      const result = await loadNearbyStations({
        ...params,
        force: reason !== "focus",
        debugLabel: "Flash",
      });
      console.log("[Flash] nearby station result", {
        reason,
        count: result?.stations?.length ?? 0,
        skipped: !!result?.skipped,
        result,
      });
    },
    [location, filters, loadNearbyStations],
  );

  useStationPolling(refreshStations, {
    enabled: hasValidLocation,
    label: "Flash",
    refreshKey: `${location?.coords?.lat},${location?.coords?.lng},${filters.connectors.join(",")},${filters.minPower}`,
  });

  useEffect(() => {
    fetchRecentLocations();
  }, []);

  useEffect(() => {
    if (locationLoading) return;
    if (promptedThisSession) return;
    promptedThisSession = true;
    setIsLocationMandatory(true);
    setLocationSheetVisible(true);
  }, [locationLoading]);

  const closeLocationUI = () => {
    setLocationSearchVisible(false);
    if (isLocationMandatory) {
      setLocationSheetVisible(true);
      return;
    }
    setLocationSheetVisible(false);
  };

  const handleLocationPicked = async (loc) => {
    setIsLocationMandatory(false);
    setLocationSheetVisible(false);
    setLocationSearchVisible(false);
    if (!loc.coords && loc.address) {
      try {
        const res = await Location.geocodeAsync(loc.address);
        if (res?.[0])
          loc.coords = { lat: res[0].latitude, lng: res[0].longitude };
      } catch (e) {}
    }
    await saveLocation(loc);
  };

  const activeFilterCount =
    (filters.sort !== "nearest" ? 1 : 0) +
    filters.connectors.length +
    (filters.minPower !== "any" ? 1 : 0) +
    (filters.currentType !== "all" ? 1 : 0);

  const visibleStations = useMemo(() => {
    let list = Array.isArray(stations) ? [...stations] : [];
    if (filters.currentType !== "all") {
      list = list.filter((s) => {
        const hasAC = s.connectors?.some((c) =>
          c.type?.toLowerCase().includes("type 2"),
        );
        const hasDC = s.connectors?.some(
          (c) =>
            c.type?.toLowerCase().includes("ccs") ||
            c.type?.toLowerCase().includes("chademo"),
        );
        if (filters.currentType === "ac") return hasAC;
        if (filters.currentType === "dc") return hasDC;
        return true;
      });
    }
    if (filters.availableOnly) {
      list = list.filter((s) => getStationStatus(s).tone === "available");
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.name?.toLowerCase().includes(q) ||
          s.address?.toLowerCase().includes(q) ||
          s.operator?.toLowerCase().includes(q),
      );
    }
    switch (filters.sort) {
      case "fastest":
        list.sort(
          (a, b) => maxPowerOf(b.connectors) - maxPowerOf(a.connectors),
        );
        break;
      default:
        list.sort(
          (a, b) =>
            availabilityRank(a) - availabilityRank(b) ||
            (a.distance_m ?? 1e9) - (b.distance_m ?? 1e9),
        );
        break;
    }
    return list.map((s) => {
      const maxPower = firstPowerOf(s.connectors);
      return {
        ...s,
        area: s.address?.split(",")[0]?.trim() || s.operator || "Unknown",
        distance: s.distance_m != null ? formatDistance(s.distance_m) : "",
        power: maxPower > 0 ? `${maxPower} kW` : "",
        connectorSummary: connectorSummary(s.connectors),
        pricePerKwh: null,
        availableLabel: getAvailabilityLabel(s),
        isAvailable: getStationStatus(s).tone === "available",
      };
    });
  }, [
    stations,
    search,
    filters.sort,
    filters.currentType,
    filters.availableOnly,
  ]);

  const showsGoogleData =
    Array.isArray(attribution) && attribution.includes("Google Maps");

  const goToStation = (s) =>
    router.push({
      pathname: "/station-detail",
      params: { id: s.id, station: JSON.stringify(s) },
    });

  const handlePrimaryAction = () => {
    if (isCharging) {
      router.push("/charging");
    } else {
      startSession(
        stations[0]?.id || "mock_station",
        primaryVehicle?.id || "mock_vehicle",
      );
      router.push("/charging");
    }
  };

  const userName = user?.name || "Miles User";
  const firstName = userName.split(" ")[0];

  const displayPercent = isCharging
    ? session.percent
    : lastSession?.percent || primaryVehicle?.soc || 65;

  const displaySub = isCharging
    ? `${session?.energyAdded?.toFixed(1)} kWh added • ${session.power} kW`
    : lastSession
      ? `${lastSession.energyAdded.toFixed(1)} kWh added • +${lastSession.rangeAdded} km`
      : `${primaryVehicle?.model} • ${primaryVehicle?.connectorType || "EV"}`;

  return (
    <View style={styles.screen}>
      <Header
        location={location?.subLocation || location?.address || ""}
        locationSub={location?.name || "Set your location"}
        userName={userName}
        avatarUri={user?.avatarUrl || null}
        onLocationPress={() => {
          setIsLocationMandatory(false);
          setLocationSearchVisible(true);
        }}
        onAvatarPress={() => router.navigate("/(tabs)/account")}
      />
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
        <View style={styles.greetingBlock}>
          <Text style={styles.greetingSub}>Good evening</Text>
          <Text style={styles.greetingMain}>{firstName}</Text>
        </View>
        

        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color={colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search nearby stations"
            placeholderTextColor={colors.textTertiary}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")} activeOpacity={0.7}>
              <MaterialIcons
                name="close"
                size={18}
                color={colors.textTertiary}
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.filterBtn}
            onPress={() => setFilterVisible(true)}
            activeOpacity={0.7}
          >
            <MaterialIcons name="tune" size={18} color={colors.textSecondary} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {VEHICLE_TYPES.map((t) => (
            <VehicleChip
              key={t.id}
              item={t}
              active={vehicleType === t.id}
              onPress={() => setVehicleType(t.id)}
              styles={styles}
            />
          ))}
        </ScrollView>

        {hasVehicle ? (
          <View style={styles.vehicleCard}>
            <View style={styles.vehicleHeader}>
              <View>
                <Text style={styles.vehicleLabel}>PRIMARY VEHICLE</Text>
                <Text style={styles.vehicleName}>
                  {primaryVehicle.make} {primaryVehicle.model}
                </Text>
              </View>
              {isCharging ? (
                <View style={styles.chargingPill}>
                  <PulseDot styles={styles} color={colors.accentText} />
                  <Text style={styles.chargingText}>Charging</Text>
                </View>
              ) : (
                <View style={styles.statusPill}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Ready</Text>
                </View>
              )}
            </View>

            <View style={styles.batteryRow}>
              <View style={{ flex: 1 }}>
                <View style={styles.batteryValueRow}>
                  <Text style={styles.batteryValue}>{displayPercent}</Text>
                  <Text style={styles.batteryUnit}>%</Text>
                </View>
                <Text style={styles.batterySub}>{displaySub}</Text>
              </View>
              <View style={styles.batteryBarWrapper}>
                <View style={styles.batteryBarTrack}>
                  <View
                    style={[
                      styles.batteryBarFill,
                      { width: `${displayPercent}%` },
                    ]}
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                isCharging && styles.primaryBtnCharging,
              ]}
              onPress={handlePrimaryAction}
              activeOpacity={0.9}
            >
              {isCharging ? (
                <>
                  <PulseDot styles={styles} color={colors.accent} />
                  <Text style={styles.primaryBtnTextDark}>
                    View charging session
                  </Text>
                </>
              ) : (
                <>
                  <MaterialIcons
                    name="bolt"
                    size={20}
                    color={colors.accentText}
                  />
                  <Text style={styles.primaryBtnText}>Start Charging</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <NoVehicleCard
            styles={styles}
            onPress={() => router.push("/add-vehicle")}
          />
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {search.trim()
              ? "Search results"
              : activeFilterCount > 0
                ? "Filtered chargers"
                : "Nearby chargers"}
          </Text>
          <TouchableOpacity
            onPress={() => router.navigate("/(tabs)/reserve")}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionAction}>See all</Text>
          </TouchableOpacity>
        </View>

        {!locationLoading &&
        location?.coords &&
        stationsLoading &&
        stations.length === 0 &&
        !stationsError ? (
          <View style={styles.loadingBlock}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingText}>Finding nearby chargers…</Text>
          </View>
        ) : stationsError ? (
          <View style={styles.noResults}>
            <MaterialIcons
              name="cloud-off"
              size={28}
              color={colors.textTertiary}
            />
            <Text style={styles.noResultsText}>Couldn't load chargers</Text>
          </View>
        ) : visibleStations.length === 0 ? (
          <View style={styles.noResults}>
            <MaterialIcons
              name="search-off"
              size={28}
              color={colors.textTertiary}
            />
            <Text style={styles.noResultsText}>No stations nearby</Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {visibleStations.slice(0, 6).map((s) => (
              <StationRow
                key={s.id}
                item={s}
                onPress={() => goToStation(s)}
                styles={styles}
              />
            ))}
            {showsGoogleData && (
              <Text style={styles.mapAttribution}>
                Includes station data from Google Maps
              </Text>
            )}
          </View>
        )}
      </ScrollView>

      <FilterSheet
        visible={filterVisible}
        filters={filters}
        onApply={setFilters}
        onClose={() => setFilterVisible(false)}
      />
      <LocationSheet
        visible={locationSheetVisible}
        currentLocation={location}
        onClose={closeLocationUI}
        dismissible={!isLocationMandatory}
        onLocationSelected={handleLocationPicked}
        onSearchManually={() => {
          setLocationSheetVisible(false);
          setIsLocationMandatory(false);
          setTimeout(() => setLocationSearchVisible(true), MODAL_SWAP_DELAY_MS);
        }}
      />
      <LocationSearchModal
        visible={locationSearchVisible}
        onClose={closeLocationUI}
        onLocationSelected={handleLocationPicked}
        currentLocation={location}
      />
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 20 },
    greetingBlock: { gap: 2 },
    greetingSub: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
    },
    greetingMain: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 28,
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },

    searchBar: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 16,
      height: 52,
      paddingHorizontal: 16,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textPrimary,
    },
    filterBtn: {
      borderLeftWidth: 1,
      borderLeftColor: colors.border,
      paddingLeft: 12,
      paddingVertical: 4,
      position: "relative",
    },
    filterBadge: {
      position: "absolute",
      top: -2,
      right: -6,
      minWidth: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 4,
    },
    filterBadgeText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 9,
      color: colors.accentText,
    },

    chipsRow: { gap: 8, paddingVertical: 2 },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    chipLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textSecondary,
    },
    chipLabelActive: {
      color: colors.accentText,
      fontFamily: fonts.bodySemiBold,
    },

    vehicleCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 20,
    },
    vehicleHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    vehicleLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
      marginBottom: 4,
    },
    vehicleName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
    },
    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },
    statusText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },

    chargingPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.accent,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
    },
    chargingText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: colors.accentText,
    },

    pulseWrap: {
      width: 8,
      height: 8,
      alignItems: "center",
      justifyContent: "center",
    },
    pulseRing: {
      position: "absolute",
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    pulseCore: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },

    primaryBtnCharging: {
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    primaryBtnTextDark: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accent,
    },

    batteryRow: { flexDirection: "row", alignItems: "center", gap: 20 },
    batteryValueRow: { flexDirection: "row", alignItems: "flex-end" },
    batteryValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 40,
      color: colors.textPrimary,
      letterSpacing: -1.5,
      lineHeight: 44,
    },
    batteryUnit: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textSecondary,
      marginLeft: 2,
      marginBottom: 6,
    },
    batterySub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    batteryBarWrapper: { flex: 1 },
    batteryBarTrack: {
      height: 8,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 999,
      overflow: "hidden",
    },
    batteryBarFill: {
      height: "100%",
      backgroundColor: colors.accent,
      borderRadius: 999,
    },
    primaryBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.accent,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },

    emptyCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    emptyIcon: {
      width: 52,
      height: 52,
      borderRadius: 14,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
      lineHeight: 17,
    },

    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 8,
    },
    sectionTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
    },
    sectionAction: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.accent,
    },

    stationRow: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    stationIconTile: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    stationName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    stationMeta: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    stationTagsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 4,
    },
    stationAvail: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    dot: {
      width: 3,
      height: 3,
      borderRadius: 1.5,
      backgroundColor: colors.textTertiary,
    },
    stationPrice: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
    },

    noResults: {
      alignItems: "center",
      gap: 8,
      paddingVertical: 32,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    noResultsText: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      paddingHorizontal: 20,
    },
    mapAttribution: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      textAlign: "center",
      paddingVertical: 4,
    },
    noResultsAction: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
      marginTop: 4,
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
  });
