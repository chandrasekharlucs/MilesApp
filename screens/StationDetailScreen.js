// src/screens/StationDetailScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConfirmModal from "../components/ConfirmModal";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useLocation } from "../hooks/useLocation";
import { useTheme } from "../hooks/useTheme";
import { useStationStore } from "../store/stationStore";

const STICKY_BAR_HEIGHT = 54 + 12 + 12;

function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371e3;
  const toRadians = (degrees) => degrees * (Math.PI / 180);
  const φ1 = toRadians(lat1);
  const φ2 = toRadians(lat2);
  const Δφ = toRadians(lat2 - lat1);
  const Δλ = toRadians(lon2 - lon1);
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m away`;
  return `${(meters / 1000).toFixed(1)} km away`;
}

function maxPowerOf(connectors) {
  if (!Array.isArray(connectors) || connectors.length === 0) return 0;
  return Math.max(
    ...connectors.map((c) => Number(c.power_kw ?? c.PowerKW) || 0),
  );
}

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return null;
  }
}

function ConnectorRow({ connector, isLast, colors, styles }) {
  const power = Number(connector.power_kw ?? connector.PowerKW) || 0;
  let typeStr = connector.type;
  if (!typeStr && connector.ConnectionType) {
    typeStr =
      connector.ConnectionType.Title ||
      connector.ConnectionType.title ||
      "Unknown Connector";
  }
  if (!typeStr) typeStr = "Unknown Connector";

  const quantity = connector.quantity ?? connector.Quantity;
  const isFast = connector.fast === true || power >= 22;

  return (
    <View style={[styles.connectorRow, !isLast && styles.rowDivider]}>
      <View style={styles.connectorIcon}>
        <MaterialIcons name="ev-station" size={18} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.connectorType}>{typeStr}</Text>
        <Text style={styles.connectorPower}>
          {power > 0 ? `${power} kW` : "Power not specified"}
          {quantity ? `  •  ×${quantity}` : ""}
        </Text>
      </View>
      {isFast && (
        <View
          style={[styles.statusPill, { backgroundColor: `${colors.accent}14` }]}
        >
          <View
            style={[styles.statusPillDot, { backgroundColor: colors.accent }]}
          />
          <Text style={[styles.statusPillText, { color: colors.accent }]}>
            Fast
          </Text>
        </View>
      )}
    </View>
  );
}

function Skeleton({ style, colors }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.ease),
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ backgroundColor: colors.surfaceElevated, opacity }, style]}
    />
  );
}

export default function StationDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const getStationById = useStationStore((s) => s.getStationById);
  const { location } = useLocation();
  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reported, setReported] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);
  const [straightLineDistance, setStraightLineDistance] = useState(null);
  const [drivingDistance, setDrivingDistance] = useState(null);
  const showFeedback = (title, message, type = "info") => {
    setModalConfig({ visible: true, kind: "feedback", type, title, message });
  };
  const showConfirm = (title, message, confirmText, onConfirm) => {
    setModalConfig({
      visible: true,
      kind: "confirm",
      title,
      message,
      confirmText,
      onConfirm,
    });
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const s = await getStationById(params.id);
        if (!s) throw new Error("Station not found");
        if (!cancelled) setStation(s);
      } catch (e) {
        if (!cancelled) {
          setError(
            e.response?.status === 404
              ? "This station could not be found."
              : e.message || "Failed to load station.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [params.id]);

  useEffect(() => {
    const userLat = location?.coords?.lat;
    const userLng = location?.coords?.lng;
    if (!userLat || !userLng || !station?.lat || !station?.lng) return;

    const dist = getDistanceInMeters(
      userLat,
      userLng,
      station.lat,
      station.lng,
    );
    setStraightLineDistance(dist);

    const fetchDrivingDistance = async () => {
      try {
        const response = await fetch(
          "https://routes.googleapis.com/directions/v2:computeRoutes",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "X-Goog-Api-Key": process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
              "X-Goog-FieldMask": "routes.distanceMeters",
            },
            body: JSON.stringify({
              origin: {
                location: { latLng: { latitude: userLat, longitude: userLng } },
              },
              destination: {
                location: {
                  latLng: { latitude: station.lat, longitude: station.lng },
                },
              },
              travelMode: "DRIVE",
            }),
          },
        );
        const data = await response.json();
        if (data.routes && data.routes.length > 0) {
          setDrivingDistance(data.routes[0].distanceMeters);
        }
      } catch (e) {
        console.warn("Failed to get driving distance", e);
      }
    };
    fetchDrivingDistance();
  }, [location, station]);

  const handleNavigate = () => {
    if (!station) return;
    const query = encodeURIComponent(
      `${station.name}, ${station.address || ""}`,
    );
    const url = Platform.select({
      ios: `maps://?q=${query}`,
      android: `geo:0,0?q=${query}`,
      default: `https://www.google.com/maps/search/?api=1&query=${query}`,
    });
    Linking.openURL(url).catch(() => {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${query}`,
      );
    });
  };

  const handleReserve = () => {
    showConfirm(
      "Reserve a Slot?",
      "We'll hold a connector for you for 15 minutes. A ₹50 cancellation fee applies if you don't arrive.",
      "Reserve",
      () =>
        showFeedback(
          "Reserved",
          "Your slot is held for 15 minutes.",
          "success",
        ),
    );
  };

  const handleCheckIn = () => {
    showConfirm(
      "Check in at this station?",
      "This starts a charging session.",
      "Check in",
      () => router.push("/scan"),
    );
  };

  const handleReport = () => {
    showConfirm(
      "Report an issue?",
      "Help other drivers by reporting a problem.",
      "Report",
      () => {
        setReported(true);
        showFeedback(
          "Reported",
          "Thanks for your report. We'll look into it.",
          "success",
        );
      },
    );
  };

  const renderModals = () => (
    <>
      {modalConfig?.visible && modalConfig.kind === "feedback" && (
        <FeedbackModal
          visible={modalConfig.visible}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          onClose={() => setModalConfig((s) => ({ ...s, visible: false }))}
        />
      )}
      {modalConfig?.visible && modalConfig.kind === "confirm" && (
        <ConfirmModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          onConfirm={() => {
            setModalConfig((s) => ({ ...s, visible: false }));
            if (modalConfig.onConfirm) modalConfig.onConfirm();
          }}
          onCancel={() => setModalConfig((s) => ({ ...s, visible: false }))}
          isDestructive={false}
          icon="help-outline"
        />
      )}
    </>
  );

  if (loading) {
    return (
      <View style={styles.screen}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Hero Skeleton */}
          <View style={[styles.hero, { backgroundColor: colors.surface }]}>
            <View style={[styles.heroTop, { top: insets.top + 8 }]}>
              <Skeleton
                style={{ width: 40, height: 40, borderRadius: 20 }}
                colors={colors}
              />
              <Skeleton
                style={{ width: 88, height: 40, borderRadius: 20 }}
                colors={colors}
              />
            </View>
            <View style={styles.heroBottom}>
              <Skeleton
                style={{
                  width: 100,
                  height: 20,
                  borderRadius: 10,
                  marginBottom: 8,
                }}
                colors={colors}
              />
              <Skeleton
                style={{
                  width: "80%",
                  height: 32,
                  borderRadius: 8,
                  marginBottom: 8,
                }}
                colors={colors}
              />
              <Skeleton
                style={{ width: "60%", height: 16, borderRadius: 4 }}
                colors={colors}
              />
            </View>
          </View>

          <View style={styles.body}>
            {/* Stats Row Skeleton */}
            <View style={styles.statsRow}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={styles.statCard}>
                  <Skeleton
                    style={{ width: 20, height: 20, borderRadius: 10 }}
                    colors={colors}
                  />
                  <Skeleton
                    style={{
                      width: 40,
                      height: 16,
                      borderRadius: 4,
                      marginTop: 8,
                    }}
                    colors={colors}
                  />
                  <Skeleton
                    style={{
                      width: 60,
                      height: 10,
                      borderRadius: 4,
                      marginTop: 4,
                    }}
                    colors={colors}
                  />
                </View>
              ))}
            </View>

            {/* Info Card Skeleton */}
            <View style={styles.section}>
              <Skeleton
                style={{
                  width: 80,
                  height: 14,
                  borderRadius: 4,
                  marginBottom: 8,
                }}
                colors={colors}
              />
              <View style={styles.infoCard}>
                {[1, 2, 3].map((i) => (
                  <View
                    key={i}
                    style={[styles.infoRow, i < 3 && styles.rowDivider]}
                  >
                    <Skeleton
                      style={{ width: 16, height: 16, borderRadius: 8 }}
                      colors={colors}
                    />
                    <Skeleton
                      style={{ width: 80, height: 14, borderRadius: 4 }}
                      colors={colors}
                    />
                    <View style={{ flex: 1 }} />
                    <Skeleton
                      style={{ width: 100, height: 14, borderRadius: 4 }}
                      colors={colors}
                    />
                  </View>
                ))}
              </View>
            </View>

            {/* Connectors Skeleton */}
            <View style={styles.section}>
              <Skeleton
                style={{
                  width: 100,
                  height: 14,
                  borderRadius: 4,
                  marginBottom: 8,
                }}
                colors={colors}
              />
              <View style={styles.connectorCard}>
                {[1, 2].map((i) => (
                  <View
                    key={i}
                    style={[styles.connectorRow, i < 2 && styles.rowDivider]}
                  >
                    <Skeleton
                      style={{ width: 38, height: 38, borderRadius: 10 }}
                      colors={colors}
                    />
                    <View style={{ flex: 1, gap: 6 }}>
                      <Skeleton
                        style={{ width: 120, height: 14, borderRadius: 4 }}
                        colors={colors}
                      />
                      <Skeleton
                        style={{ width: 80, height: 12, borderRadius: 4 }}
                        colors={colors}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
          <Skeleton
            style={{ width: "100%", height: 54, borderRadius: 16 }}
            colors={colors}
          />
        </View>
      </View>
    );
  }

  if (error || !station) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <MaterialIcons
          name="error-outline"
          size={40}
          color={colors.textTertiary}
        />
        <Text style={styles.centeredText}>{error || "Station not found"}</Text>
        <TouchableOpacity
          style={styles.errorBtn}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Text style={styles.errorBtnText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const connectors = Array.isArray(station.connectors)
    ? station.connectors
    : [];
  const maxPower = maxPowerOf(connectors);
  const lastVerified = formatDate(station.last_updated);
  const displayAddress = station.address || "Address not available";
  const displayDistance =
    drivingDistance ?? straightLineDistance ?? station.distance_m;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + STICKY_BAR_HEIGHT + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.hero,
            !station.address && { height: 220, paddingBottom: 20 },
          ]}
        >
          <View style={styles.heroIconBlock}>
            <MaterialIcons name="ev-station" size={64} color={colors.accent} />
          </View>

          <View style={[styles.heroTop, { top: insets.top + 8 }]}>
            <TouchableOpacity
              style={styles.heroBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.white} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => showFeedback("Share", "Share link coming soon")}
                activeOpacity={0.8}
              >
                <MaterialIcons name="share" size={18} color={colors.white} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => setIsFavorite((f) => !f)}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={isFavorite ? "favorite" : "favorite-border"}
                  size={18}
                  color={isFavorite ? colors.accent : colors.white}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.heroBottom}>
            {maxPower > 0 && (
              <View style={styles.availBadge}>
                <MaterialIcons name="bolt" size={12} color={colors.accent} />
                <Text style={styles.availText}>Up to {maxPower} kW</Text>
              </View>
            )}
            <Text style={styles.heroName} numberOfLines={2}>
              {station.name}
            </Text>
            <Text style={styles.heroAddress} numberOfLines={2}>
              {displayAddress}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <MaterialIcons name="bolt" size={16} color={colors.accent} />
              <Text style={styles.statValue}>
                {maxPower > 0 ? `${maxPower} kW` : "—"}
              </Text>
              <Text style={styles.statLabel}>Max speed</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="power" size={16} color={colors.accent} />
              <Text style={styles.statValue}>{connectors.length}</Text>
              <Text style={styles.statLabel}>
                {connectors.length === 1 ? "Connector" : "Connectors"}
              </Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="near-me" size={16} color={colors.accent} />
              <Text style={styles.statValue}>
                {displayDistance != null
                  ? formatDistance(displayDistance).replace(" away", "")
                  : "—"}
              </Text>
              <Text style={styles.statLabel}>Distance</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <MaterialIcons
                  name="business"
                  size={16}
                  color={colors.textTertiary}
                />
                <Text style={styles.infoLabel}>Operator</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {station.operator || "Not listed"}
                </Text>
              </View>
              <View style={[styles.infoRow, styles.rowDivider]}>
                <MaterialIcons
                  name="verified"
                  size={16}
                  color={colors.textTertiary}
                />
                <Text style={styles.infoLabel}>Source</Text>
                <Text style={styles.infoValue}>Open Charge Map</Text>
              </View>
              {lastVerified && (
                <View style={[styles.infoRow, styles.rowDivider]}>
                  <MaterialIcons
                    name="update"
                    size={16}
                    color={colors.textTertiary}
                  />
                  <Text style={styles.infoLabel}>Last verified</Text>
                  <Text style={styles.infoValue}>{lastVerified}</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Connectors</Text>
            {connectors.length === 0 ? (
              <View style={styles.emptyCard}>
                <MaterialIcons
                  name="info-outline"
                  size={18}
                  color={colors.textTertiary}
                />
                <Text style={styles.emptyCardText}>
                  No connector details available for this station.
                </Text>
              </View>
            ) : (
              <View style={styles.connectorCard}>
                {connectors.map((c, i) => (
                  <ConnectorRow
                    key={`${c.type || c.ID}-${i}`}
                    connector={c}
                    isLast={i === connectors.length - 1}
                    colors={colors}
                    styles={styles}
                  />
                ))}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsCard}>
              <TouchableOpacity
                style={[styles.actionRow, styles.rowDivider]}
                onPress={handleReserve}
                activeOpacity={0.85}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name="schedule"
                    size={18}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Reserve a slot</Text>
                  <Text style={styles.actionSub}>
                    Hold a connector for 15 mins
                  </Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={18}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionRow, styles.rowDivider]}
                onPress={handleCheckIn}
                activeOpacity={0.85}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name="check-circle-outline"
                    size={18}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Check in here</Text>
                  <Text style={styles.actionSub}>
                    Start a session and let others know you're charging
                  </Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={18}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={handleReport}
                activeOpacity={0.85}
                disabled={reported}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name={reported ? "check-circle" : "report-problem"}
                    size={18}
                    color={reported ? colors.accent : colors.warning}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>
                    {reported ? "Thanks for reporting" : "Report an issue"}
                  </Text>
                  <Text style={styles.actionSub}>
                    {reported
                      ? "Other drivers will be warned about this station"
                      : "Charger not working, wrong location, etc."}
                  </Text>
                </View>
                {!reported && (
                  <MaterialIcons
                    name="chevron-right"
                    size={18}
                    color={colors.textTertiary}
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity
          style={styles.navigateBtn}
          onPress={handleNavigate}
          activeOpacity={0.9}
        >
          <MaterialIcons
            name="navigation"
            size={20}
            color={colors.accentText}
          />
          <Text style={styles.navigateBtnText}>
            Navigate
            {displayDistance != null
              ? ` • ${formatDistance(displayDistance)}`
              : ""}
          </Text>
        </TouchableOpacity>
      </View>

      {renderModals()}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    centered: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      padding: 24,
    },
    centeredText: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
    },
    errorBtn: {
      marginTop: 8,
      paddingHorizontal: 24,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    errorBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
    },
    hero: {
      height: 300,
      position: "relative",
      backgroundColor: colors.tileGreen,
      paddingBottom: 24,
    },
    heroIconBlock: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      opacity: 0.35,
    },
    heroTop: {
      position: "absolute",
      left: 0,
      right: 0,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      zIndex: 10,
    },
    heroBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroBottom: {
      position: "absolute",
      bottom: 24,
      left: 20,
      right: 20,
      gap: 6,
    },
    availBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      alignSelf: "flex-start",
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    availText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    heroName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: colors.textPrimary,
      letterSpacing: -0.8,
      marginTop: 4,
    },
    heroAddress: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
    },
    body: { padding: 20, gap: 20, marginTop: 4 },
    statsRow: { flexDirection: "row", gap: 10 },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 14,
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "space-between",
    },
    statValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
    },
    statLabel: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },
    section: { gap: 10 },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
    },
    infoCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    infoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 14,
    },
    infoLabel: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      flex: 1,
    },
    infoValue: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textPrimary,
      maxWidth: "55%",
      textAlign: "right",
    },
    connectorCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    connectorRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
    },
    rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
    connectorIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    connectorType: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textPrimary,
    },
    connectorPower: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 999,
    },
    statusPillDot: { width: 5, height: 5, borderRadius: 3 },
    statusPillText: { fontFamily: fonts.bodySemiBold, fontSize: 11 },
    emptyCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      padding: 14,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyCardText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      lineHeight: 17,
    },
    actionsCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
    },
    actionIcon: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    actionTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    actionSub: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textSecondary,
      marginTop: 2,
    },
    stickyBar: {
      paddingHorizontal: 20,
      paddingTop: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    navigateBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      height: 54,
      borderRadius: 16,
      backgroundColor: colors.accent,
    },
    navigateBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
  });
