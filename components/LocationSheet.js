// components/LocationSheet.js
import { MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { SAVED_PLACES_LOCATION } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";
import { useHistoryStore } from "../store/historyStore"; // 👈 Import

// ─── Row ────────────────────────────────────────────────────────────────────
function PlaceRow({
  styles,
  colors,
  icon,
  title,
  subtitle,
  onPress,
  isLast,
  accent,
}) {
  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowDivider]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View
        style={[styles.rowIcon, accent && { backgroundColor: colors.accent }]}
      >
        <MaterialIcons
          name={icon}
          size={18}
          color={accent ? colors.accentText : colors.accent}
        />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.rowSubtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      <MaterialIcons
        name="chevron-right"
        size={18}
        color={colors.textTertiary}
      />
    </TouchableOpacity>
  );
}

// ─── Section label ──────────────────────────────────────────────────────────
function Label({ styles, children }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

// ─── Sheet ──────────────────────────────────────────────────────────────────
export default function LocationSheet({
  visible,
  onClose,
  onLocationSelected,
  onSearchManually,
  currentLocation,
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const slide = useRef(new Animated.Value(0)).current;

  const [locating, setLocating] = useState(false);
  const [error, setError] = useState(null);
  const recentPlaces = useHistoryStore((s) => s.recentLocations);
  const fetchRecentLocations = useHistoryStore((s) => s.fetchRecentLocations);
  const saveRecentLocation = useHistoryStore((s) => s.saveRecentLocation);

  // 👇 Fetch Location History (not Trip History) when sheet opens
  useEffect(() => {
    if (visible) {
      setError(null);
      fetchRecentLocations();
    }
  }, [visible]);

  useEffect(() => {
    Animated.timing(slide, {
      toValue: visible ? 1 : 0,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible]);

  if (!visible) return null;

  const translateY = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [600, 0],
  });

  const handleUseCurrentLocation = async () => {
    setLocating(true);
    setError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied. Search for a place instead.");
        setLocating(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const places = await Location.reverseGeocodeAsync(pos.coords);
      const p = places?.[0];

      const newLoc = {
        type: "gps",
        name: p?.subregion || p?.city || "Current location",
        address: [p?.city, p?.region, p?.postalCode].filter(Boolean).join(", "),
        coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      };
      saveRecentLocation({
        name: newLoc.name,
        address: newLoc.address,
        lat: newLoc.coords.lat,
        lng: newLoc.coords.lng,
      });
      onLocationSelected(newLoc);
    } catch (e) {
      setError("Couldn't get your location. Try searching instead.");
    }
    setLocating(false);
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: insets.bottom + 20,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>Your location</Text>
            <Text style={styles.subtitle}>
              We use this to find nearby chargers
            </Text>
          </View>

          <ScrollView
            style={{ maxHeight: 480 }}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ gap: 14, paddingBottom: 8 }}
          >
            {/* ── Use current location ─────────────────────────────────── */}
            <TouchableOpacity
              style={styles.gpsBtn}
              onPress={handleUseCurrentLocation}
              activeOpacity={0.85}
              disabled={locating}
            >
              <View style={styles.gpsIcon}>
                {locating ? (
                  <ActivityIndicator size="small" color={colors.accentText} />
                ) : (
                  <MaterialIcons
                    name="my-location"
                    size={20}
                    color={colors.accentText}
                  />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.gpsTitle}>
                  {locating ? "Getting location…" : "Use current location"}
                </Text>
                <Text style={styles.gpsSub}>
                  {currentLocation?.name
                    ? `Currently: ${currentLocation.name}`
                    : "Find chargers around you"}
                </Text>
              </View>
            </TouchableOpacity>

            {/* ── Search manually ──────────────────────────────────────── */}
            <TouchableOpacity
              style={styles.searchBtn}
              onPress={onSearchManually}
              activeOpacity={0.85}
            >
              <View style={styles.searchIcon}>
                <MaterialIcons
                  name="search"
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.searchTitle}>Search manually</Text>
                <Text style={styles.searchSub}>
                  Type an area, city or landmark
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={18}
                color={colors.textTertiary}
              />
            </TouchableOpacity>

            {error && (
              <View style={styles.errorBanner}>
                <MaterialIcons
                  name="info-outline"
                  size={14}
                  color={colors.warning}
                />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* ── Saved places ─────────────────────────────────────────── */}
            {SAVED_PLACES_LOCATION.length > 0 && (
              <>
                <Label styles={styles}>Saved</Label>
                <View style={styles.listCard}>
                  {SAVED_PLACES_LOCATION.map((sp, i) => (
                    <PlaceRow
                      key={sp.id}
                      styles={styles}
                      colors={colors}
                      icon={sp.icon}
                      title={sp.label}
                      subtitle={`${sp.name}, ${sp.address}`}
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

            {/* ── Recents (Dynamic from Location History) ───────────────── */}
            {recentPlaces.length > 0 && (
              <>
                <Label styles={styles}>Recent</Label>
                <View style={styles.listCard}>
                  {recentPlaces.map((r, i) => (
                    <PlaceRow
                      key={r.id}
                      styles={styles}
                      colors={colors}
                      icon="history"
                      title={r.name}
                      subtitle={r.address}
                      onPress={() =>
                        onLocationSelected({
                          type: "recent",
                          name: r.name,
                          address: r.address,
                          coords: { lat: r.lat, lng: r.lng },
                        })
                      }
                      isLast={i === recentPlaces.length - 1}
                    />
                  ))}
                </View>
              </>
            )}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    root: { flex: 1 },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.7)",
    },
    sheet: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingHorizontal: 20,
      paddingTop: 10,
      maxHeight: "86%",
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 999,
      backgroundColor: colors.border,
      alignSelf: "center",
      marginBottom: 14,
    },
    header: { marginBottom: 16, gap: 4 },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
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

    // Search manually
    searchBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 14,
      borderRadius: 16,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    searchTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    searchSub: {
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

    // Section label
    sectionLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 4,
      marginTop: 4,
    },

    // List card
    listCard: {
      backgroundColor: colors.background,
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
    rowIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    rowTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    rowSubtitle: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
  });
