// src/screens/FlashScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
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
import {
  CURRENT_USER,
  POWER_BUCKETS,
  STATIONS,
  VEHICLE_TYPES,
  VEHICLES,
} from "../constants/mockData";
import { useCharging } from "../hooks/ChargingContext";
import { useLocation } from "../hooks/useLocation";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";

const DEFAULT_FILTERS = {
  sort: "nearest",
  connectors: [],
  minPower: "any",
  availableOnly: false,
};

// ── Vehicle chip ────────────────────────────────────────────────────────────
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

// ── Station row ─────────────────────────────────────────────────────────────
function StationRow({ styles, item, onPress }) {
  const isBusy = !item.isAvailable;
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
        <Text style={styles.stationMeta}>
          {item.area} • {item.distance} • {item.power}
        </Text>
        <View style={styles.stationTagsRow}>
          <Text
            style={[styles.stationAvail, isBusy && { color: colors.error }]}
          >
            {item.availableLabel} available
          </Text>
          <View style={styles.dot} />
          <Text style={styles.stationPrice}>₹{item.pricePerKwh}/kWh</Text>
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

// ── Empty vehicle state ─────────────────────────────────────────────────────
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

// ── Pulsing dot for the "charging" state ────────────────────────────────────
function PulseDot({ styles }) {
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
        style={[styles.pulseRing, { transform: [{ scale }], opacity }]}
      />
      <View style={styles.pulseCore} />
    </View>
  );
}

// ── Screen ──────────────────────────────────────────────────────────────────
export default function FlashScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const onScroll = useHideOnScroll();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { session, isCharging } = useCharging();
  const { location, loading: locationLoading, saveLocation } = useLocation();
  const [locationSheetVisible, setLocationSheetVisible] = useState(false);
  const [locationSearchVisible, setLocationSearchVisible] = useState(false);
  const [vehicleType, setVehicleType] = useState("car");
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [filterVisible, setFilterVisible] = useState(false);

  const primaryVehicle = VEHICLES.find((v) => v.isPrimary);
  const hasVehicle = !!primaryVehicle;
  useEffect(() => {
    if (!locationLoading && !location) {
      setLocationSheetVisible(true);
    }
  }, [locationLoading, location]);
  const handleLocationPicked = (loc) => {
    saveLocation(loc);
    setLocationSheetVisible(false);
    setLocationSearchVisible(false);
  };
  const activeFilterCount =
    (filters.sort !== "nearest" ? 1 : 0) +
    filters.connectors.length +
    (filters.minPower !== "any" ? 1 : 0) +
    (filters.availableOnly ? 1 : 0);

  const filteredStations = useMemo(() => {
    let list = [...STATIONS];
    list = list.filter((s) => s.compatibleVehicles.includes(vehicleType));

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.area.toLowerCase().includes(q) ||
          s.network.toLowerCase().includes(q),
      );
    }

    if (filters.connectors.length > 0) {
      list = list.filter((s) =>
        s.connectorTypes.some((c) => filters.connectors.includes(c)),
      );
    }

    const bucket = POWER_BUCKETS.find((p) => p.id === filters.minPower);
    if (bucket && bucket.min > 0) {
      list = list.filter((s) => s.powerKw >= bucket.min);
    }

    if (filters.availableOnly) {
      list = list.filter((s) => s.isAvailable);
    }

    switch (filters.sort) {
      case "nearest":
        list.sort((a, b) => a.distanceKm - b.distanceKm);
        break;
      case "cheapest":
        list.sort((a, b) => a.pricePerKwh - b.pricePerKwh);
        break;
      case "fastest":
        list.sort((a, b) => b.powerKw - a.powerKw);
        break;
      case "rated":
        list.sort((a, b) => b.rating - a.rating);
        break;
    }

    return list;
  }, [vehicleType, search, filters]);

  const goToStation = (s) =>
    router.push({ pathname: "/station-detail", params: { id: s.id } });

  // ── Primary CTA behavior ────────────────────────────────────────────────
  // Idle: go to /scan to start a session
  // Active: go to /charging to view the live session
  const handlePrimaryAction = () => {
    if (isCharging) router.push("/charging");
    else router.push("/scan");
  };

  // ── Display percent: live session overrides vehicle SoC ─────────────────
  const displayPercent = isCharging
    ? session.percent
    : primaryVehicle?.soc || 0;
  const displaySub = isCharging
    ? `${session?.energyAdded?.toFixed(1)} kWh added • ${session.power} kW`
    : `${primaryVehicle?.range} km estimated range`;

  return (
    <View style={styles.screen}>
      <Header
        location={location?.address || "Bengaluru, Karnataka"}
        locationSub={location?.name || "Set your location"}
        userName={CURRENT_USER.name}
        avatarUri={CURRENT_USER.avatarUri}
        onLocationPress={() => setLocationSheetVisible(true)}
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
          <Text style={styles.greetingMain}>{CURRENT_USER.firstName}</Text>
        </View>

        {/* Search + filter */}
        <View style={styles.searchBar}>
          <MaterialIcons name="search" size={20} color={colors.textTertiary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search station, area or network"
            placeholderTextColor={colors.textTertiary}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <TouchableOpacity
              onPress={() => setSearch("")}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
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

        {/* Vehicle type chips */}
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

        {/* Vehicle card OR empty state */}
        {hasVehicle ? (
          <View style={styles.vehicleCard}>
            <View style={styles.vehicleHeader}>
              <View>
                <Text style={styles.vehicleLabel}>YOUR VEHICLE</Text>
                <Text style={styles.vehicleName}>{primaryVehicle.name}</Text>
              </View>

              {/* Status pill switches between Connected and Charging */}
              {isCharging ? (
                <View style={styles.chargingPill}>
                  <PulseDot styles={styles} />
                  <Text style={styles.chargingText}>Charging</Text>
                </View>
              ) : (
                <View style={styles.statusPill}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Connected</Text>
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
                  <PulseDot styles={styles} />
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

        {/* Nearby chargers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {search.trim() ? "Search results" : "Nearby chargers"}
          </Text>
          <TouchableOpacity
            onPress={() => router.navigate("/(tabs)/reserve")}
            activeOpacity={0.7}
          >
            <Text style={styles.sectionAction}>See all</Text>
          </TouchableOpacity>
        </View>

        {filteredStations.length === 0 ? (
          <View style={styles.noResults}>
            <MaterialIcons
              name="search-off"
              size={28}
              color={colors.textTertiary}
            />
            <Text style={styles.noResultsText}>
              No stations match your filters
            </Text>
            <TouchableOpacity
              onPress={() => {
                setSearch("");
                setFilters(DEFAULT_FILTERS);
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.noResultsAction}>Clear filters</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {filteredStations.slice(0, 4).map((s) => (
              <StationRow
                key={s.id}
                item={s}
                onPress={() => goToStation(s)}
                styles={styles}
              />
            ))}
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
        onClose={() => setLocationSheetVisible(false)}
        onLocationSelected={handleLocationPicked}
        onSearchManually={() => {
          setLocationSheetVisible(false);
          setTimeout(() => setLocationSearchVisible(true), 100);
        }}
      />
      <LocationSearchModal
        visible={locationSearchVisible}
        onClose={() => setLocationSearchVisible(false)}
        onLocationSelected={handleLocationPicked}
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

    // Charging pill — replaces Connected while session is active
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

    // Pulse dot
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
      backgroundColor: colors.accent,
    },
    pulseCore: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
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
    },
    noResultsAction: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
      marginTop: 4,
    },
  });
