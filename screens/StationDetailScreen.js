// src/screens/StationDetailScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as Linking from "expo-linking";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import AppImage from "../components/AppImage";
import ConfirmModal from "../components/ConfirmModal";
import ConnectorIcon from "../components/ConnectorIcon";
import FeedbackModal from "../components/FeedbackModal";
import RatingStars from "../components/RatingStars";
import StationIllustration from "../components/StationIllustration";
import StatusPill from "../components/StatusPill";
import { fonts } from "../constants/colors";
import { useLocation } from "../hooks/useLocation";
import useStationPolling from "../hooks/useStationPolling";
import { useTheme } from "../hooks/useTheme";
import { useStationStore } from "../store/stationStore";
import { logStationDetail } from "../utils/stationDiagnostics";
import {
  connectorCount,
  connectorModeLabel,
  connectorPower,
  formatPower,
  getAvailabilityLabel,
  getConnectorStatus,
  getConnectorType,
  getPrimaryConnectorType,
  getPublishedChargerCount,
  getStationStatus,
  parseStationParam,
  readAmenities,
} from "../utils/stationDisplay";

const STICKY_BAR_HEIGHT = 54 + 12 + 12;

// Accept both normalised station fields and raw Relux aliases.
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

function getDistanceInMeters(lat1, lon1, lat2, lon2) {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) return null;
  const R = 6371e3;
  const toRad = (d) => d * (Math.PI / 180);
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function formatDistance(meters) {
  if (meters == null) return "";
  if (meters < 1000) return `${Math.round(meters)} m away`;
  return `${(meters / 1000).toFixed(1)} km away`;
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

function ConnectorCard({ connector, station, colors, styles }) {
  const type = getConnectorType(connector) || "Connector type not listed";
  const mode = connectorModeLabel(type);
  const power = formatPower(connectorPower(connector));
  const count = connectorCount(connector);
  const status = getConnectorStatus(connector, station);

  return (
    <View style={styles.connectorCard}>
      <View style={styles.connectorHead}>
        <View style={styles.connectorIconTile}>
          <ConnectorIcon type={type} size={32} colors={colors} />
        </View>
        <View style={styles.connectorInfo}>
          <Text style={styles.connectorType} numberOfLines={1}>
            {type}
          </Text>
          <Text style={styles.connectorMeta} numberOfLines={1}>
            {mode} • {power}
          </Text>
        </View>
      </View>
      <View style={styles.connectorFoot}>
        <Text style={styles.connectorSub}>
          {count > 0
            ? `${count} ${count === 1 ? "point" : "points"}`
            : "Point count not listed"}
        </Text>
        <StatusPill status={status} colors={colors} compact />
      </View>
    </View>
  );
}

function HeroArt({ station, colors, styles }) {
  const [failedUri, setFailedUri] = useState(null);
  const uri = station?.station_banner || station?.image_url;
  const failed = uri != null && failedUri === uri;

  if (!uri || failed) {
    return <StationIllustration colors={colors} height={168} />;
  }

  return (
    <AppImage
      source={{ uri }}
      style={styles.heroBanner}
      resizeMode="cover"
      onError={() => setFailedUri(uri)}
    />
  );
}

function Skeleton({ style, colors }) {
  const opacity = useMemo(() => new Animated.Value(0.3), []);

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
  const refreshStation = useStationStore((s) => s.refreshStation);
  const { location } = useLocation();

  // The list screens pass the whole station so the detail screen works even
  // when the backend has no /api/stations/:id route.
  const passedStation = useMemo(
    () => parseStationParam(params.station),
    [params.station],
  );

  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [reported, setReported] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [modalConfig, setModalConfig] = useState(null);
  const [straightLineDistance, setStraightLineDistance] = useState(null);
  const [drivingDistance, setDrivingDistance] = useState(null);
  const loadIdRef = useRef(0);
  const lastRefreshRef = useRef(0);
  const locationRef = useRef(location);

  useEffect(() => {
    locationRef.current = location;
  }, [location]);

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

  const load = useCallback(async () => {
    const loadId = ++loadIdRef.current;
    setLoading(true);
    setError(null);
    try {
      if (passedStation) {
        const cached =
          useStationStore.getState().stationCache?.[String(params.id)];
        const merged = { ...(cached || {}), ...passedStation };
        console.log("[Details] station received from list params", {
          id: params.id,
          keys: Object.keys(passedStation),
        });
        logStationDetail("Details", passedStation, "route params");
        if (loadId === loadIdRef.current) {
          lastRefreshRef.current = Date.now();
          setStation(merged);
        }

        // A tap from the list is a fresh detail request for Statiq cards.
        // This is where the live /station/v1/details response (including
        // station_banner) replaces the card data passed through navigation.
        const source = String(
          merged.source ?? merged.sources?.[0] ?? "",
        ).toLowerCase();
        const detailId = params.id ?? merged.id ?? merged.external_id;
        if (source === "statiq" && detailId != null) {
          try {
            const userLat = locationRef.current?.coords?.lat ?? merged.lat;
            const userLng = locationRef.current?.coords?.lng ?? merged.lng;
            const fresh = await getStationById(String(detailId), {
              force: true,
              debugLabel: "Details (Statiq)",
              lat: userLat,
              lng: userLng,
            });
            if (fresh && loadId === loadIdRef.current) {
              console.log("[Details] live Statiq fields", {
                id: fresh.id ?? fresh.external_id,
                pricing: fresh.pricing ?? null,
                rating: fresh.rating ?? null,
                review_count: fresh.review_count ?? null,
                station_banner: fresh.station_banner ?? null,
              });
              const next = { ...merged, ...fresh };
              lastRefreshRef.current = Date.now();
              setStation(next);
              logStationDetail("Details", next, "live Statiq detail");
            }
          } catch (e) {
            console.warn("[Details] live Statiq detail refresh failed", e);
          }
        }
        return;
      }

      const result = await getStationById(params.id, { debugLabel: "Details" });
      if (loadId !== loadIdRef.current) return;
      console.log("[Details] station loaded by id", {
        id: params.id,
        found: !!result,
      });
      if (!result) {
        setError("This station could not be found.");
        return;
      }
      lastRefreshRef.current = Date.now();
      setStation(result);
    } catch (e) {
      if (loadId !== loadIdRef.current) return;
      setError(
        e?.response?.status === 404
          ? "This station could not be found."
          : "Station details are temporarily unavailable. Please try again.",
      );
    } finally {
      if (loadId === loadIdRef.current) setLoading(false);
    }
  }, [params.id, passedStation, getStationById]);

  useEffect(() => {
    let active = true;
    const run = async () => {
      await Promise.resolve();
      if (active) await load();
    };
    run();
    return () => {
      active = false;
      loadIdRef.current += 1;
    };
  }, [load]);

  const refreshDetails = useCallback(
    async (reason) => {
      if (!station) return;
      const staleForMs = 15000;
      if (
        reason === "focus" &&
        Date.now() - lastRefreshRef.current < staleForMs
      ) {
        console.log("[Details] station refresh skipped (recently loaded)", {
          id: station.id ?? station.external_id,
        });
        return;
      }

      const fresh = await refreshStation(station, {
        debugLabel: "Details",
        lat: locationRef.current?.coords?.lat,
        lng: locationRef.current?.coords?.lng,
      });
      if (!fresh) return;
      lastRefreshRef.current = Date.now();
      setStation((current) => ({ ...(current || {}), ...fresh }));
    },
    [station, refreshStation],
  );

  useStationPolling(refreshDetails, {
    enabled: !loading && !!station,
    label: "Details",
    refreshKey: String(station?.id ?? station?.external_id ?? params.id ?? ""),
  });

  useEffect(() => {
    const userLat = location?.coords?.lat;
    const userLng = location?.coords?.lng;
    if (userLat == null || userLng == null) return;
    if (station?.lat == null || station?.lng == null) return;

    const dist = getDistanceInMeters(
      userLat,
      userLng,
      station.lat,
      station.lng,
    );

    let cancelled = false;
    const updateDistance = async () => {
      await Promise.resolve();
      if (!cancelled) setStraightLineDistance(dist);
    };
    updateDistance();

    // NOTE: this key ships inside the app bundle. Restrict it in Google Cloud
    // (package name / bundle id + Routes API only) or proxy via your backend.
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
        if (!cancelled && data.routes && data.routes.length > 0) {
          setDrivingDistance(data.routes[0].distanceMeters);
        }
      } catch (e) {
        console.warn("Failed to get driving distance", e);
      }
    };
    fetchDrivingDistance();
    return () => {
      cancelled = true;
    };
  }, [location, station]);

  const handleNavigate = () => {
    if (!station) return;

    const openCoordinates = () => {
      const lat = Number(station.lat);
      const lng = Number(station.lng);
      const hasCoordinates = Number.isFinite(lat) && Number.isFinite(lng);
      const query = encodeURIComponent(
        hasCoordinates
          ? `${lat},${lng}`
          : `${station.name}, ${station.address || ""}`,
      );
      const url =
        Platform.select({
          ios: `maps://?q=${query}`,
          android: `geo:0,0?q=${query}`,
          default: `https://www.google.com/maps/search/?api=1&query=${query}`,
        }) || `https://www.google.com/maps/search/?api=1&query=${query}`;

      Linking.openURL(url).catch(() => {
        Linking.openURL(
          `https://www.google.com/maps/search/?api=1&query=${query}`,
        );
      });
    };

    const mapLink =
      typeof station.map_link === "string" ? station.map_link.trim() : "";
    const usableMapLink =
      /^(https?:\/\/|maps:\/\/|geo:|comgooglemaps:\/\/)/i.test(mapLink);

    if (usableMapLink) {
      Linking.openURL(mapLink).catch(openCoordinates);
      return;
    }

    openCoordinates();
  };

  const handleReserve = () => {
    showFeedback(
      "Coming soon",
      "Station reservations aren't available yet.",
      "info",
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

  // TODO: send this to your API (POST /stations/:id/rating) once it exists.
  const handleRate = (value) => {
    setUserRating(value);
    showFeedback(
      "Thanks for rating",
      `You rated this station ${value} out of 5.`,
      "success",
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
    const sk = (style) => <Skeleton style={style} colors={colors} />;
    return (
      <View style={styles.screen}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
            <View style={styles.heroTop}>
              {sk({ width: 40, height: 40, borderRadius: 20 })}
              {sk({ width: 88, height: 40, borderRadius: 20 })}
            </View>
            <View style={styles.heroArtWrap}>
              {sk({ height: 168, borderRadius: 22 })}
            </View>
            <View style={styles.heroBottom}>
              {sk({ width: 140, height: 24, borderRadius: 12 })}
              {sk({ width: "85%", height: 28, borderRadius: 8 })}
              {sk({ width: "60%", height: 14, borderRadius: 4 })}
            </View>
          </View>

          <View style={styles.body}>
            <View style={styles.statsRow}>
              {[1, 2, 3].map((i) => (
                <View key={i} style={styles.statCard}>
                  {sk({ width: 20, height: 20, borderRadius: 10 })}
                  {sk({ width: 44, height: 16, borderRadius: 4 })}
                  {sk({ width: 60, height: 10, borderRadius: 4 })}
                </View>
              ))}
            </View>
            <View style={styles.section}>
              {sk({ width: 80, height: 14, borderRadius: 4 })}
              {sk({ height: 130, borderRadius: 16 })}
            </View>
            <View style={styles.section}>
              {sk({ width: 100, height: 14, borderRadius: 4 })}
              {[1, 2].map((i) => (
                <View key={i}>{sk({ height: 100, borderRadius: 16 })}</View>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
          {sk({ width: "100%", height: 54, borderRadius: 16 })}
        </View>
      </View>
    );
  }

  if (error || !station) {
    return (
      <View style={[styles.screen, styles.centered]}>
        <View style={styles.errorIcon}>
          <MaterialIcons
            name="error-outline"
            size={30}
            color={colors.warning}
          />
        </View>
        <Text style={styles.centeredText}>
          {error || "Station details are not available."}
        </Text>
        <View style={styles.errorActions}>
          <TouchableOpacity
            style={styles.errorBtn}
            onPress={() => router.back()}
            activeOpacity={0.8}
          >
            <Text style={styles.errorBtnText}>Go back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.errorBtnPrimary}
            onPress={load}
            activeOpacity={0.8}
          >
            <Text style={styles.errorBtnPrimaryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const connectors = Array.isArray(station.connectors)
    ? station.connectors
    : [];
  const maxPower =
    Number(station.max_power_kw) ||
    Math.max(0, ...connectors.map(connectorPower));
  const primaryType = getPrimaryConnectorType(connectors);
  const modeLabel = primaryType
    ? connectorModeLabel(primaryType)
    : "Charging station";
  const stationStatus = getStationStatus(station);
  const lastVerified = formatDate(station.last_updated);
  const displayAddress = station.address || "Address not available";
  const displayDistance =
    drivingDistance ?? straightLineDistance ?? station.distance_m;
  const amenities = readAmenities(station);
  const rating = readRating(station);
  const publishedChargerCount = getPublishedChargerCount(station);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + STICKY_BAR_HEIGHT + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, { paddingTop: insets.top + 8 }]}>
          <View style={styles.heroTop}>
            <TouchableOpacity
              style={styles.heroBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name="arrow-back"
                size={20}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => showFeedback("Share", "Share link coming soon")}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name="share"
                  size={18}
                  color={colors.textPrimary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.heroBtn}
                onPress={() => setIsFavorite((f) => !f)}
                activeOpacity={0.8}
              >
                <MaterialIcons
                  name={isFavorite ? "favorite" : "favorite-border"}
                  size={18}
                  color={isFavorite ? colors.accent : colors.textPrimary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.heroArtWrap}>
            <HeroArt station={station} colors={colors} styles={styles} />
          </View>

          <View style={styles.heroBottom}>
            <View style={styles.heroBadges}>
              <View style={styles.modeBadge}>
                <MaterialIcons name="bolt" size={12} color={colors.accent} />
                <Text style={styles.modeBadgeText}>{modeLabel}</Text>
              </View>
              <StatusPill status={stationStatus} colors={colors} />
            </View>
            <Text style={styles.heroName} numberOfLines={2}>
              {station.name || "Unnamed station"}
            </Text>

            <View style={styles.heroRatingRow}>
              {rating ? (
                <>
                  <RatingStars value={rating.value} size={15} colors={colors} />
                  <Text style={styles.heroRatingValue}>
                    {rating.value.toFixed(1)}
                  </Text>
                  {rating.count > 0 && (
                    <Text style={styles.heroRatingCount}>({rating.count})</Text>
                  )}
                </>
              ) : (
                <Text style={styles.heroRatingCount}>No ratings yet</Text>
              )}
            </View>

            <View style={styles.heroAddressRow}>
              <MaterialIcons
                name="place"
                size={14}
                color={colors.textTertiary}
                style={{ marginTop: 2 }}
              />
              <Text style={styles.heroAddress} numberOfLines={2}>
                {displayAddress}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <MaterialIcons name="bolt" size={16} color={colors.accent} />
              </View>
              <Text style={styles.statValue}>
                {maxPower > 0 ? `${maxPower} kW` : "—"}
              </Text>
              <Text style={styles.statLabel}>Max speed</Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <MaterialIcons name="power" size={16} color={colors.accent} />
              </View>
              <Text style={styles.statValue}>{connectors.length || "—"}</Text>
              <Text style={styles.statLabel}>
                {connectors.length === 1 ? "Connector" : "Connectors"}
              </Text>
            </View>
            <View style={styles.statCard}>
              <View style={styles.statIcon}>
                <MaterialIcons name="near-me" size={16} color={colors.accent} />
              </View>
              <Text style={styles.statValue}>
                {displayDistance != null
                  ? formatDistance(displayDistance).replace(" away", "")
                  : "—"}
              </Text>
              <Text style={styles.statLabel}>Distance</Text>
            </View>
          </View>

          {/* Amenities */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Amenities</Text>
              {amenities.length > 0 && (
                <Text style={styles.sectionCount}>{amenities.length}</Text>
              )}
            </View>
            {amenities.length === 0 ? (
              <View style={styles.emptyCard}>
                <MaterialIcons
                  name="storefront"
                  size={26}
                  color={colors.textTertiary}
                />
                <Text style={styles.emptyCardText}>
                  Amenities aren&apos;t listed for this station yet.
                </Text>
              </View>
            ) : (
              <View style={styles.amenityGrid}>
                {amenities.map((a) => (
                  <View key={a.key} style={styles.amenityItem}>
                    <View style={styles.amenityIcon}>
                      <MaterialIcons
                        name={a.icon}
                        size={20}
                        color={colors.accent}
                      />
                    </View>
                    <Text style={styles.amenityLabel} numberOfLines={1}>
                      {a.label}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Connectors */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Connectors</Text>
              {connectors.length > 0 && (
                <Text style={styles.sectionCount}>
                  {connectors.length}{" "}
                  {connectors.length === 1 ? "type" : "types"}
                </Text>
              )}
            </View>
            {connectors.length === 0 ? (
              <View style={styles.emptyCard}>
                <ConnectorIcon type="" size={30} colors={colors} />
                <Text style={styles.emptyCardText}>
                  Connector details aren&apos;t available for this station yet.
                  {"\n"}Check the status above before you travel.
                </Text>
              </View>
            ) : (
              <View style={styles.connectorList}>
                {connectors.map((connector, i) => (
                  <ConnectorCard
                    key={`${getConnectorType(connector) || "connector"}-${i}`}
                    connector={connector}
                    station={station}
                    colors={colors}
                    styles={styles}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Ratings */}
          {/* <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ratings</Text>
            <View style={styles.ratingCard}>
              {rating ? (
                <View style={styles.ratingSummary}>
                  <View style={styles.ratingBig}>
                    <Text style={styles.ratingBigValue}>
                      {rating.value.toFixed(1)}
                    </Text>
                    <Text style={styles.ratingBigOutOf}>out of 5</Text>
                  </View>
                  <View style={styles.ratingSide}>
                    <RatingStars
                      value={rating.value}
                      size={20}
                      colors={colors}
                      gap={3}
                    />
                    <Text style={styles.ratingCountText}>
                      {rating.count > 0
                        ? `Based on ${rating.count} ${rating.count === 1 ? "review" : "reviews"}`
                        : "Community rating"}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={styles.ratingEmpty}>
                  <MaterialIcons
                    name="star-border"
                    size={26}
                    color={colors.textTertiary}
                  />
                  <Text style={styles.emptyCardText}>
                    No ratings yet. Be the first to rate this station.
                  </Text>
                </View>
              )}
              <View style={styles.rateRow}>
                <Text style={styles.rateLabel}>
                  {userRating ? "Your rating" : "Tap to rate"}
                </Text>
                <RatingStars
                  value={userRating}
                  size={26}
                  colors={colors}
                  gap={4}
                  onSelect={handleRate}
                />
              </View>
            </View>
          </View> */}

          {/* Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Station details</Text>
            <View style={styles.infoCard}>
              {/* <View style={styles.infoRow}>
                <MaterialIcons
                  name="business"
                  size={16}
                  color={colors.textTertiary}
                />
                <Text style={styles.infoLabel}>Operator</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {station.operator || "Not listed"}
                </Text>
              </View> */}
              <View style={styles.infoRow}>
                <MaterialIcons
                  name="currency-rupee"
                  size={16}
                  color={colors.textTertiary}
                />
                <Text style={styles.infoLabel}>Pricing</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {station.pricing || "Not listed"}
                </Text>
              </View>
              <View style={[styles.infoRow, styles.rowDivider]}>
                <MaterialIcons
                  name="ev-station"
                  size={16}
                  color={colors.textTertiary}
                />
                <Text style={styles.infoLabel}>Availability</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {publishedChargerCount
                    ? `${publishedChargerCount} chargers · ${getAvailabilityLabel(station)}`
                    : getAvailabilityLabel(station)}
                </Text>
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

          {/* Actions */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions</Text>
            <View style={styles.actionsCard}>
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
                    Start a session and let others know you&apos;re charging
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

      {/* Sticky bar: Reserve (secondary) + Navigate (primary) */}
      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.stickyRow}>
          <TouchableOpacity
            style={styles.reserveBtn}
            onPress={handleReserve}
            activeOpacity={0.85}
          >
            <MaterialIcons name="schedule" size={20} color={colors.accent} />
            <Text style={styles.reserveBtnText}>Reserve</Text>
          </TouchableOpacity>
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
            <Text style={styles.navigateBtnText} numberOfLines={1}>
              Navigate
              {displayDistance != null
                ? ` • ${formatDistance(displayDistance).replace(" away", "")}`
                : ""}
            </Text>
          </TouchableOpacity>
        </View>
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
    errorIcon: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    centeredText: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 20,
    },
    errorActions: { flexDirection: "row", gap: 10, marginTop: 8 },
    errorBtn: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    errorBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textSecondary,
    },
    errorBtnPrimary: {
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.accent,
    },
    errorBtnPrimaryText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accentText,
    },

    hero: {
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderColor: colors.border,
      paddingBottom: 20,
    },
    heroTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      marginBottom: 12,
    },
    heroBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    // Contrast panel behind the illustration
    heroArtWrap: {
      marginHorizontal: 20,
      marginBottom: 16,
      borderRadius: 22,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
      paddingVertical: 6,
    },
    heroBanner: {
      width: "100%",
      height: 168,
      backgroundColor: colors.surfaceElevated,
    },
    heroBottom: { paddingHorizontal: 20, gap: 8 },
    heroBadges: { flexDirection: "row", alignItems: "center", gap: 8 },
    modeBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    modeBadgeText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    heroName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: colors.textPrimary,
      letterSpacing: -0.8,
      marginTop: 2,
    },
    heroRatingRow: { flexDirection: "row", alignItems: "center", gap: 6 },
    heroRatingValue: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textPrimary,
    },
    heroRatingCount: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
    },
    heroAddressRow: { flexDirection: "row", gap: 6, alignItems: "flex-start" },
    heroAddress: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },

    body: { padding: 20, gap: 24, marginTop: 4 },
    statsRow: { flexDirection: "row", gap: 10 },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 14,
      gap: 6,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statIcon: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 2,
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
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
    },
    sectionCount: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },

    // Amenities
    amenityGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    amenityItem: {
      width: "31.5%",
      alignItems: "center",
      gap: 8,
      paddingVertical: 14,
      paddingHorizontal: 6,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    amenityIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    amenityLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textPrimary,
    },

    // Ratings
    ratingCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    ratingSummary: {
      flexDirection: "row",
      alignItems: "center",
      gap: 18,
      padding: 16,
    },
    ratingBig: { alignItems: "center", minWidth: 78 },
    ratingBigValue: {
      fontFamily: fonts.headline,
      fontSize: 38,
      color: colors.textPrimary,
      letterSpacing: -1.5,
    },
    ratingBigOutOf: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },
    ratingSide: { flex: 1, gap: 6 },
    ratingCountText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    ratingEmpty: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
    },
    rateRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      padding: 14,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    rateLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textSecondary,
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
      fontSize: 12,
      color: colors.textPrimary,
      maxWidth: "55%",
      textAlign: "right",
    },

    connectorList: { gap: 10 },
    connectorCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
      gap: 14,
    },
    connectorHead: { flexDirection: "row", alignItems: "center", gap: 14 },
    connectorIconTile: {
      width: 56,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.tileGreen,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    connectorInfo: { flex: 1, gap: 3 },
    connectorType: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    connectorMeta: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    connectorFoot: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 10,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    connectorSub: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      flexShrink: 1,
    },
    rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.borderLight },
    emptyCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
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
      lineHeight: 18,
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
    stickyRow: { flexDirection: "row", gap: 10 },
    reserveBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 54,
      paddingHorizontal: 20,
      borderRadius: 16,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    reserveBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accent,
    },
    navigateBtn: {
      flex: 1,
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
