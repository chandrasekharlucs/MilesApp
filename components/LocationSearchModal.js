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
import { fonts } from "../constants/colors";
import {
  RECENT_LOCATION_HISTORY,
  SAVED_PLACES_LOCATION,
} from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
const SEARCH_DEBOUNCE_MS = 400;
const MIN_QUERY_LENGTH = 2;

// ─────────────────────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────────────────────

function SectionLabel({ styles, title }) {
  return <Text style={styles.sectionLabel}>{title}</Text>;
}

function SuggestionRow({
  styles,
  colors,
  icon,
  name,
  address,
  onPress,
  isLast,
  disabled,
}) {
  return (
    <TouchableOpacity
      style={[
        styles.row,
        !isLast && styles.rowDivider,
        disabled && { opacity: 0.5 },
      ]}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={disabled}
    >
      <View style={styles.rowIconTile}>
        <MaterialIcons name={icon} size={18} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowName} numberOfLines={1}>
          {name}
        </Text>
        {!!address && (
          <Text style={styles.rowAddress} numberOfLines={1}>
            {address}
          </Text>
        )}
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
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const inputRef = useRef(null);
  const debounceRef = useRef(null);

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);

  // Reset on open
  useEffect(() => {
    if (visible) {
      setQuery("");
      setSuggestions([]);
      setLocationError(null);
      const t = setTimeout(() => inputRef.current?.focus(), 300);
      return () => clearTimeout(t);
    }
  }, [visible]);

  // Debounced Google Places Autocomplete
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const response = await fetch(
          "https://places.googleapis.com/v1/places:autocomplete",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": API_KEY,
            },
            body: JSON.stringify({
              input: trimmed,
              includedRegionCodes: ["in"],
            }),
          },
        );
        const data = await response.json();

        if (data.suggestions) {
          setSuggestions(
            data.suggestions.map((s) => ({
              placeId: s.placePrediction.placeId,
              mainText: s.placePrediction.structuredFormat.mainText.text,
              secondaryText:
                s.placePrediction.structuredFormat.secondaryText?.text || "",
            })),
          );
        } else {
          setSuggestions([]);
        }
      } catch (err) {
        console.warn("Places autocomplete error:", err);
        setSuggestions([]);
      }
      setSearching(false);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Resolve a picked suggestion → real coords via Place Details
  const resolvePlace = async (place) => {
    setResolving(true);
    setLocationError(null);
    try {
      const response = await fetch(
        `https://places.googleapis.com/v1/places/${place.placeId}` +
          `?fields=location,formattedAddress,displayName`,
        { headers: { "X-Goog-Api-Key": API_KEY } },
      );
      const data = await response.json();

      if (data.location) {
        onLocationSelected({
          type: "search",
          name: data.displayName?.text || place.mainText,
          address: data.formattedAddress || place.secondaryText,
          coords: {
            lat: data.location.latitude,
            lng: data.location.longitude,
          },
        });
      } else {
        setLocationError("Couldn't resolve this place. Try another.");
      }
    } catch (err) {
      console.warn("Place details error:", err);
      setLocationError("Couldn't resolve this place. Try another.");
    }
    setResolving(false);
  };

  // Use current GPS location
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

  const isSearching = query.trim().length >= MIN_QUERY_LENGTH;
  const showResults = isSearching && !searching;
  const noResults = showResults && suggestions.length === 0;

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
            {searching ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : query.length > 0 ? (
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
            ) : null}
          </View>
        </View>

        {/* ── Body ────────────────────────────────────────────────────── */}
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
            {isSearching ? (
              <>
                {showResults && suggestions.length > 0 && (
                  <>
                    <SectionLabel
                      styles={styles}
                      title={`${suggestions.length} result${
                        suggestions.length !== 1 ? "s" : ""
                      }`}
                    />
                    <View style={styles.listCard}>
                      {suggestions.map((s, i) => (
                        <SuggestionRow
                          key={s.placeId}
                          styles={styles}
                          colors={colors}
                          icon="location-on"
                          name={s.mainText}
                          address={s.secondaryText}
                          onPress={() => resolvePlace(s)}
                          isLast={i === suggestions.length - 1}
                          disabled={resolving}
                        />
                      ))}
                    </View>
                  </>
                )}

                {noResults && (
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
                )}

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
              </>
            ) : (
              <>
                {/* Current location */}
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
                    <SectionLabel styles={styles} title="Saved" />
                    <View style={styles.listCard}>
                      {SAVED_PLACES_LOCATION.map((sp, i) => (
                        <SuggestionRow
                          key={sp.id}
                          styles={styles}
                          colors={colors}
                          icon={sp.icon}
                          name={sp.label}
                          address={`${sp.name}, ${sp.address}`}
                          onPress={() =>
                            onLocationSelected({
                              type: "saved",
                              name: sp.name,
                              address: sp.address,
                              coords: sp.coords,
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
                    <SectionLabel styles={styles} title="Recent" />
                    <View style={styles.listCard}>
                      {RECENT_LOCATION_HISTORY.map((r, i) => (
                        <SuggestionRow
                          key={r.id}
                          styles={styles}
                          colors={colors}
                          icon="history"
                          name={r.name}
                          address={r.address}
                          onPress={() =>
                            onLocationSelected({
                              type: "recent",
                              name: r.name,
                              address: r.address,
                              coords: r.coords,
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

        {/* Resolving overlay */}
        {resolving && (
          <View style={styles.resolvingOverlay} pointerEvents="auto">
            <View style={styles.resolvingCard}>
              <ActivityIndicator size="small" color={colors.accent} />
              <Text style={styles.resolvingText}>Resolving location…</Text>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────────────────────

const createStyles = (colors) =>
  StyleSheet.create({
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

    // Resolving overlay
    resolvingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.35)",
      alignItems: "center",
      justifyContent: "center",
    },
    resolvingCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    resolvingText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textPrimary,
    },
  });
