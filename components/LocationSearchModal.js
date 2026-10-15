// components/LocationSearchModal.js
import { MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";
import {
  LOCATION_SUGGESTIONS,
  RECENT_LOCATION_HISTORY,
  SAVED_PLACES_LOCATION,
} from "../constants/mockData";

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function SectionLabel({ title }) {
  return <Text style={styles.sectionLabel}>{title}</Text>;
}

function SuggestionRow({ icon, name, address, onPress, isLast }) {
  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowDivider]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.rowIconTile}>
        <MaterialIcons name={icon} size={18} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowName} numberOfLines={1}>
          {name}
        </Text>
        <Text style={styles.rowAddress} numberOfLines={1}>
          {address}
        </Text>
      </View>
      <MaterialIcons
        name="chevron-right"
        size={18}
        color={colors.textTertiary}
      />
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

export default function LocationSearchModal({
  visible,
  onClose,
  onLocationSelected,
  currentLocation,
}) {
  const insets = useSafeAreaInsets();
  const inputRef = useRef(null);

  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);

  // Reset query + error whenever the modal reopens
  useEffect(() => {
    if (visible) {
      setQuery("");
      setLocationError(null);
      // Auto-focus the input on open (after the modal slide completes)
      const t = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(t);
    }
  }, [visible]);

  // Live-filter mock suggestions as the user types
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    return LOCATION_SUGGESTIONS.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.region.toLowerCase().includes(q),
    ).slice(0, 12);
  }, [query]);

  const isSearching = query.trim().length > 0;

  // ── Use current location ──────────────────────────────────────────────
  const handleUseCurrentLocation = async () => {
    setLocating(true);
    setLocationError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationError("Permission denied. Search for a place instead.");
        setLocating(false);
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const places = await Location.reverseGeocodeAsync(pos.coords);
      const p = places?.[0];

      onLocationSelected({
        type: "gps",
        name: p?.subregion || p?.city || "Current location",
        address: [p?.city, p?.region, p?.postalCode].filter(Boolean).join(", "),
        coords: {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        },
      });
    } catch (e) {
      setLocationError("Couldn't get your location. Try searching instead.");
    }
    setLocating(false);
  };

  // ── Select a suggestion ───────────────────────────────────────────────
  const handlePickLocation = (loc) => {
    onLocationSelected({
      type: "search",
      name: loc.name,
      address: loc.address,
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.screen}>
        {/* ── Top bar ─────────────────────────────────────────────────── */}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={onClose}
            activeOpacity={0.7}
            accessibilityLabel="Close"
          >
            <MaterialIcons
              name="arrow-back"
              size={20}
              color={colors.textPrimary}
            />
          </TouchableOpacity>

          <View style={styles.searchWrap}>
            <MaterialIcons
              name="search"
              size={18}
              color={colors.textTertiary}
            />
            <TextInput
              ref={inputRef}
              style={styles.searchInput}
              placeholder="Search area, city or landmark"
              placeholderTextColor={colors.textTertiary}
              value={query}
              onChangeText={setQuery}
              autoCorrect={false}
              returnKeyType="search"
            />
            {query.length > 0 && (
              <TouchableOpacity
                onPress={() => setQuery("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                activeOpacity={0.7}
              >
                <MaterialIcons
                  name="close"
                  size={16}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ── Body ─────────────────────────────────────────────────────── */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: insets.bottom + 40 },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* When the user is typing — show matching results */}
            {isSearching ? (
              <>
                <SectionLabel
                  title={`${results.length} result${results.length !== 1 ? "s" : ""}`}
                />
                {results.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <MaterialIcons
                      name="search-off"
                      size={26}
                      color={colors.textTertiary}
                    />
                    <Text style={styles.emptyText}>
                      No matches for "{query}"
                    </Text>
                    <Text style={styles.emptySubText}>
                      Try a different area or city name
                    </Text>
                  </View>
                ) : (
                  <View style={styles.listCard}>
                    {results.map((loc, i) => (
                      <SuggestionRow
                        key={loc.id}
                        icon="location-on"
                        name={loc.name}
                        address={loc.address}
                        onPress={() => handlePickLocation(loc)}
                        isLast={i === results.length - 1}
                      />
                    ))}
                  </View>
                )}
              </>
            ) : (
              <>
                {/* Empty query — show current location button + saved + recents */}

                {/* Use current location */}
                <TouchableOpacity
                  style={styles.gpsBtn}
                  onPress={handleUseCurrentLocation}
                  activeOpacity={0.85}
                  disabled={locating}
                >
                  <View style={styles.gpsIcon}>
                    {locating ? (
                      <ActivityIndicator size="small" color={colors.accent} />
                    ) : (
                      <MaterialIcons
                        name="my-location"
                        size={20}
                        color={colors.accent}
                      />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.gpsTitle}>
                      {locating ? "Getting location…" : "Use current location"}
                    </Text>
                    <Text style={styles.gpsSub}>
                      {currentLocation?.name
                        ? `Currently set to ${currentLocation.name}`
                        : "Find chargers around you"}
                    </Text>
                  </View>
                  {!locating && (
                    <MaterialIcons
                      name="chevron-right"
                      size={18}
                      color={colors.accent}
                    />
                  )}
                </TouchableOpacity>

                {locationError && (
                  <View style={styles.errorBanner}>
                    <MaterialIcons
                      name="info-outline"
                      size={14}
                      color={colors.warning}
                    />
                    <Text style={styles.errorText}>{locationError}</Text>
                  </View>
                )}

                {/* Saved places */}
                {SAVED_PLACES_LOCATION.length > 0 && (
                  <>
                    <SectionLabel title="Saved" />
                    <View style={styles.listCard}>
                      {SAVED_PLACES_LOCATION.map((sp, i) => (
                        <SuggestionRow
                          key={sp.id}
                          icon={sp.icon}
                          name={sp.label}
                          address={`${sp.name}, ${sp.address}`}
                          onPress={() =>
                            onLocationSelected({
                              type: "saved",
                              name: sp.name,
                              address: sp.address,
                            })
                          }
                          isLast={i === SAVED_PLACES_LOCATION.length - 1}
                        />
                      ))}
                    </View>
                  </>
                )}

                {/* Recents */}
                {RECENT_LOCATION_HISTORY.length > 0 && (
                  <>
                    <SectionLabel title="Recent" />
                    <View style={styles.listCard}>
                      {RECENT_LOCATION_HISTORY.map((r, i) => (
                        <SuggestionRow
                          key={r.id}
                          icon="history"
                          name={r.name}
                          address={r.address}
                          onPress={() =>
                            onLocationSelected({
                              type: "recent",
                              name: r.name,
                              address: r.address,
                            })
                          }
                          isLast={i === RECENT_LOCATION_HISTORY.length - 1}
                        />
                      ))}
                    </View>
                  </>
                )}
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  // Top bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.textPrimary,
    padding: 0,
  },

  // Scroll
  scrollContent: {
    padding: 20,
    gap: 12,
  },
  sectionLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.textTertiary,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginLeft: 4,
    marginTop: 8,
  },

  // Current location button
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  gpsIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  gpsTitle: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 15,
    color: colors.accent,
  },
  gpsSub: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },

  // Error
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(255, 181, 71, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 181, 71, 0.25)",
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.warning,
    lineHeight: 17,
  },

  // List card
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  rowIconTile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.tileGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  rowName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  rowAddress: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Empty
  emptyBox: {
    alignItems: "center",
    gap: 8,
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 15,
    color: colors.textPrimary,
    marginTop: 8,
    textAlign: "center",
  },
  emptySubText: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: "center",
  },
});
