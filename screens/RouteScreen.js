// screens/RouteScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { decode } from "@googlemaps/polyline-codec";
import BottomSheet, { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import * as Linking from "expo-linking";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import MapView, {
  Polyline as MapPolyline,
  Marker,
  PROVIDER_GOOGLE,
} from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import ConfirmModal from "../components/ConfirmModal";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useLocation } from "../hooks/useLocation";
import { useTheme } from "../hooks/useTheme";
import { useLocationStore } from "../store/locationStore";

const DEFAULT_LOCATION = {
  latitude: 17.6868,
  longitude: 83.2185,
  name: "Visakhapatnam",
};

const GCP_PROJECT_ID = "234957769222";
const SHEET_INITIAL_RATIO = 0.4;

const TAB_BAR_HEIGHT = Platform.select({
  ios: 49,
  android: 56,
  default: 56,
});

const isValidPlace = (p) =>
  p &&
  p.location &&
  typeof p.location.latitude === "number" &&
  typeof p.location.longitude === "number" &&
  !Number.isNaN(p.location.latitude) &&
  !Number.isNaN(p.location.longitude);

export default function RouteScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { height: windowHeight } = useWindowDimensions();

  const {
    location: savedLocation,
    loading: locationLoading,
    saveLocation,
  } = useLocation();
  const recentRoutes = useLocationStore((s) => s.recentRoutes);
  const fetchRecentRoutes = useLocationStore((s) => s.fetchRecentRoutes);
  const saveRecentRoute = useLocationStore((s) => s.saveRecentRoute);

  const [step, setStep] = useState("search");
  const [sheetIndex, setSheetIndex] = useState(0);

  const [pickup, setPickup] = useState("");
  const [pickupCoords, setPickupCoords] = useState(null);
  const [destination, setDestination] = useState("");
  const [destCoords, setDestCoords] = useState(null);

  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [optimizedPlan, setOptimizedPlan] = useState(null);

  const [evStations, setEvStations] = useState([]);
  const [selectedStationId, setSelectedStationId] = useState(null);
  const [isLoadingStations, setIsLoadingStations] = useState(false);

  const [activeInput, setActiveInput] = useState("destination");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef(null);

  const [modalState, setModalState] = useState({
    visible: false,
    kind: "feedback", // "feedback" | "confirm"
    type: "info", // "info" | "success" | "error"
    title: "",
    message: "",
    confirmText: "OK",
    cancelText: "Cancel",
    isDestructive: false,
    onConfirm: null,
  });

  const bottomSheetRef = useRef(null);
  const mapRef = useRef(null);

  const showFeedback = (title, message, type = "error") => {
    setModalState({ visible: true, kind: "feedback", type, title, message });
  };

  const showConfirm = (title, message, confirmText, onConfirm) => {
    setModalState({
      visible: true,
      kind: "confirm",
      title,
      message,
      confirmText,
      onConfirm,
    });
  };

  useEffect(() => {
    if (step === "setup") {
      fetchRecentRoutes();
    }
  }, [step]);

  useEffect(() => {
    if (locationLoading) return;

    if (savedLocation?.coords?.lat != null) {
      setPickup(
        savedLocation.name ||
          savedLocation.address ||
          savedLocation.label ||
          "Saved location",
      );
      setPickupCoords({
        latitude: savedLocation.coords.lat,
        longitude: savedLocation.coords.lng,
      });
    } else {
      setPickup(DEFAULT_LOCATION.name);
      setPickupCoords(DEFAULT_LOCATION);
    }
  }, [locationLoading, savedLocation]);

  const handleSwapRoute = () => {
    const tempPickupName = pickup;
    const tempPickupCoords = pickupCoords;

    setPickup(destination);
    setPickupCoords(destCoords);
    setDestination(tempPickupName);
    setDestCoords(tempPickupCoords);

    if (step === "map" && tempPickupCoords && destCoords) {
      fetchRoute(destCoords, tempPickupCoords);
    }
  };

  const handleResetMap = () => {
    setSelectedStationId(null);
    if (mapRef.current && routeCoords.length > 1) {
      mapRef.current.fitToCoordinates(routeCoords, {
        edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
        animated: true,
      });
    } else if (mapRef.current && pickupCoords && destCoords) {
      mapRef.current.fitToCoordinates([pickupCoords, destCoords], {
        edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
        animated: true,
      });
    }
  };

  const handleLocateMe = async () => {
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        showFeedback(
          "Location services are off",
          "Please turn on GPS / Location in your device settings.",
        );
        return;
      }

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        showFeedback(
          "Permission needed",
          "Allow location access to use your current position as the pickup.",
        );
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const places = await Location.reverseGeocodeAsync(pos.coords);
      const p = places?.[0];

      const newLoc = {
        type: "gps",
        name: p?.name || p?.city || "Current location",
        address: [p?.city, p?.region, p?.postalCode].filter(Boolean).join(", "),
        coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      };

      setPickup(newLoc.name);
      setPickupCoords({
        latitude: newLoc.coords.lat,
        longitude: newLoc.coords.lng,
      });

      await saveLocation(newLoc);

      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: newLoc.coords.lat,
            longitude: newLoc.coords.lng,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          },
          500,
        );
      }
    } catch (e) {
      console.warn("Locate me error:", e);
      showFeedback("Error", "Couldn't get your current location.");
    }
  };

  const fetchRoute = async (origin, dest) => {
    try {
      const response = await fetch(
        "https://routes.googleapis.com/directions/v2:computeRoutes",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
            "X-Goog-FieldMask":
              "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline",
          },
          body: JSON.stringify({
            origin: {
              location: {
                latLng: {
                  latitude: origin.latitude,
                  longitude: origin.longitude,
                },
              },
            },
            destination: {
              location: {
                latLng: { latitude: dest.latitude, longitude: dest.longitude },
              },
            },
            travelMode: "DRIVE",
            routeModifiers: { vehicleInfo: { emissionType: "ELECTRIC" } },
          }),
        },
      );

      const data = await response.json();
      if (data.error)
        return console.warn("Routes API Error:", data.error.message);

      if (data.routes && data.routes.length > 0) {
        const points = decode(data.routes[0].polyline.encodedPolyline, 5).map(
          ([lat, lng]) => ({ latitude: lat, longitude: lng }),
        );
        saveRecentRoute({
          pickupName: pickup,
          pickupLat: origin.latitude,
          pickupLng: origin.longitude,
          destName: destination,
          destLat: dest.latitude,
          destLng: dest.longitude,
        });
        setRouteCoords(points);
        setRouteInfo({
          distance: data.routes[0].distanceMeters / 1000,
          duration: parseInt(data.routes[0].duration) / 60,
        });

        if (mapRef.current && points.length > 1) {
          requestAnimationFrame(() => {
            mapRef.current?.fitToCoordinates(points, {
              edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
              animated: true,
            });
          });
        }
        fetchEVStationsAlongRoute(data.routes[0].polyline.encodedPolyline);
      }
    } catch (error) {
      console.warn("Fetch Error:", error);
    }
  };

  const fetchEVStationsAlongRoute = async (encodedPolyline) => {
    if (!encodedPolyline) return;
    setIsLoadingStations(true);
    try {
      const response = await fetch(
        "https://places.googleapis.com/v1/places:searchText",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
            "X-Goog-FieldMask":
              "places.id,places.displayName,places.location,places.formattedAddress,places.evChargeOptions",
          },
          body: JSON.stringify({
            textQuery: "EV charging station",
            searchAlongRouteParameters: { polyline: { encodedPolyline } },
            includedType: "electric_vehicle_charging_station",
          }),
        },
      );

      const data = await response.json();
      if (data.error)
        return console.warn("Places API Error:", data.error.message);

      const validStations = (data.places || []).filter(isValidPlace);
      setEvStations(validStations);
    } catch (error) {
      console.warn("EV Station Search Error:", error);
    } finally {
      setIsLoadingStations(false);
    }
  };

  const fetchOptimizedPlan = async () => {
    if (!pickupCoords || !destCoords) return;
    try {
      const response = await fetch(
        `https://routeoptimization.googleapis.com/v1/projects/${GCP_PROJECT_ID}:optimizeTours`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
          },
          body: JSON.stringify({
            model: {
              vehicles: [
                {
                  vehicleId: "ev-1",
                  startLocation: {
                    latitude: pickupCoords.latitude,
                    longitude: pickupCoords.longitude,
                  },
                  endLocation: {
                    latitude: destCoords.latitude,
                    longitude: destCoords.longitude,
                  },
                  loadLimits: { energy: { maxLoad: "80" } },
                  routeModifiers: { avoidHighways: true, avoidTolls: false },
                },
              ],
              shipments: [
                {
                  shipmentId: "dest-1",
                  deliveries: [
                    {
                      arrivalLocation: {
                        latitude: destCoords.latitude,
                        longitude: destCoords.longitude,
                      },
                      duration: "0s",
                    },
                  ],
                },
              ],
              globalStartTime: new Date().toISOString(),
              globalEndTime: new Date(
                Date.now() + 24 * 60 * 60 * 1000,
              ).toISOString(),
            },
            searchMode: "SEARCH_MODE_UNSPECIFIED",
            considerRoadTraffic: true,
            populatePolylines: true,
          }),
        },
      );

      const data = await response.json();
      if (data.error) {
        showFeedback(
          "Optimization unavailable",
          "Check that Route Optimization API is enabled.",
        );
        return;
      }

      if (data.routes && data.routes.length > 0) {
        setOptimizedPlan(data.routes);
        showFeedback(
          "Optimized plan ready",
          `Vehicle ${data.routes[0].vehicleId || "EV-1"} has an optimized route.`,
          "success",
        );
      } else {
        showFeedback("No plan", "The optimizer returned no routes.", "info");
      }
    } catch (error) {
      showFeedback("Error", "Failed to reach the Route Optimization API.");
    }
  };

  useEffect(() => {
    if (step === "map" && pickupCoords && destCoords) {
      fetchRoute(pickupCoords, destCoords);
    }
  }, [step, pickupCoords, destCoords]);

  const handleBack = () => {
    if (step === "map") setStep("setup");
    else if (step === "setup") setStep("search");
    else router.back();
  };

  useEffect(() => {
    const backAction = () => {
      handleBack();
      return true;
    };
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );
    return () => backHandler.remove();
  }, [step]);

  const fetchPlaces = async (text) => {
    if (text.length < 2) {
      setSuggestions([]);
      return;
    }
    setIsSearching(true);

    try {
      const response = await fetch(
        "https://places.googleapis.com/v1/places:autocomplete",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
            "X-Goog-FieldMask":
              "suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat",
          },
          body: JSON.stringify({
            input: text,
            includedRegionCodes: ["in"],
          }),
        },
      );
      const data = await response.json();

      // 👇 ADD THIS BLOCK TO SEE THE ERROR
      if (!response.ok || data.error) {
        console.error(
          "❌ Google Places API Error:",
          JSON.stringify(data.error, null, 2),
        );
        setSuggestions([]);
        setIsSearching(false);
        return;
      }

      if (data.suggestions) {
        setSuggestions(
          data.suggestions.map((s) => ({
            placeId: s.placePrediction.placeId,
            mainText: s.placePrediction.structuredFormat.mainText.text,
            secondaryText:
              s.placePrediction.structuredFormat.secondaryText?.text || "",
          })),
        );
      }
    } catch (error) {
      console.warn("Places API Fetch Error:", error);
    }
    setIsSearching(false);
  };

  const handleTextChange = (text) => {
    if (activeInput === "pickup") setPickup(text);
    else setDestination(text);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => fetchPlaces(text), 400);
  };

  const handleSelectPlace = async (place) => {
    if (activeInput === "pickup") setPickup(place.mainText);
    else setDestination(place.mainText);

    setSuggestions([]);
    setIsSearching(true);

    try {
      const response = await fetch(
        `https://places.googleapis.com/v1/places/${place.placeId}?fields=location`,
        {
          headers: {
            "X-Goog-Api-Key": process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
          },
        },
      );
      const data = await response.json();
      if (data.location) {
        const coords = {
          latitude: data.location.latitude,
          longitude: data.location.longitude,
        };
        if (activeInput === "pickup") {
          setPickupCoords(coords);
        } else {
          setDestCoords(coords);
          setStep("map");
        }
      }
    } catch (error) {
      console.warn("Failed to get place details:", error);
    }
    setIsSearching(false);
  };

  const handleNavigate = () => {
    if (!destCoords || !pickupCoords) return;
    const originStr = `${pickupCoords.latitude},${pickupCoords.longitude}`;
    const destStr = `${destCoords.latitude},${destCoords.longitude}`;

    const url = Platform.select({
      ios: `maps://app?daddr=${destStr}&saddr=${originStr}`,
      android: `google.navigation:q=${destStr}`,
      default: `https://www.google.com/maps/dir/?api=1&origin=${originStr}&destination=${destStr}`,
    });

    showConfirm(
      "Start Navigation",
      "We'll open Google Maps to start your trip.",
      "Open Maps",
      () => Linking.openURL(url),
    );
  };

  const focusStation = (station) => {
    if (!mapRef.current) return;
    setSelectedStationId(station.id || null);
    mapRef.current.animateToRegion(
      {
        latitude: station.location.latitude,
        longitude: station.location.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      500,
    );
  };

  const initialRegion = useMemo(() => {
    if (pickupCoords && destCoords) {
      return {
        latitude: (pickupCoords.latitude + destCoords.latitude) / 2,
        longitude: (pickupCoords.longitude + destCoords.longitude) / 2,
        latitudeDelta:
          Math.abs(pickupCoords.latitude - destCoords.latitude) * 2.5 || 0.05,
        longitudeDelta:
          Math.abs(pickupCoords.longitude - destCoords.longitude) * 2.5 || 0.05,
      };
    }
    return {
      latitude: DEFAULT_LOCATION.latitude,
      longitude: DEFAULT_LOCATION.longitude,
      latitudeDelta: 0.1,
      longitudeDelta: 0.1,
    };
  }, [pickupCoords, destCoords]);

  const renderModals = () => (
    <>
      {modalState.visible && modalState.kind === "feedback" && (
        <FeedbackModal
          visible={modalState.visible}
          type={modalState.type}
          title={modalState.title}
          message={modalState.message}
          onClose={() => setModalState({ ...modalState, visible: false })}
        />
      )}

      {modalState.visible && modalState.kind === "confirm" && (
        <ConfirmModal
          visible={modalState.visible}
          title={modalState.title}
          message={modalState.message}
          confirmText={modalState.confirmText}
          onConfirm={() => {
            setModalState({ ...modalState, visible: false });
            if (modalState.onConfirm) modalState.onConfirm();
          }}
          onCancel={() => setModalState({ ...modalState, visible: false })}
          isDestructive={modalState.isDestructive}
          icon="navigation"
        />
      )}
    </>
  );

  if (step === "search") {
    return (
      <View style={styles.screen}>
        <BackHeader title="Plan your route" onBack={handleBack} />
        <View style={[styles.scroll, { paddingTop: insets.top + 76, flex: 1 }]}>
          <TouchableOpacity
            style={styles.searchBox}
            activeOpacity={0.8}
            onPress={() => {
              setActiveInput("destination");
              setStep("setup");
            }}
          >
            <MaterialIcons
              name="search"
              size={22}
              color={colors.textTertiary}
            />
            <Text style={styles.searchBoxText}>Where to?</Text>
          </TouchableOpacity>

          <View style={{ marginTop: 24 }}>
            <Text style={styles.sectionTitle}>How it works</Text>
            <View style={styles.listCard}>
              <View style={styles.listItem}>
                <MaterialIcons
                  name="edit-location"
                  size={20}
                  color={colors.accent}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.itemTitle}>Enter your trip</Text>
                  <Text style={styles.itemSub}>
                    Pickup + destination on the next screen.
                  </Text>
                </View>
              </View>
              <View style={[styles.listItem, { borderBottomWidth: 0 }]}>
                <MaterialIcons
                  name="electric-car"
                  size={20}
                  color={colors.accent}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.itemTitle}>Optimize for EV</Text>
                  <Text style={styles.itemSub}>
                    Eco-routing + charging stops along your path.
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
        {renderModals()}
      </View>
    );
  }

  if (step === "setup") {
    return (
      <View style={styles.screen}>
        <BackHeader title="Enter details" onBack={handleBack} />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {locationLoading ? (
            <ActivityIndicator
              size="large"
              color={colors.accent}
              style={{ marginTop: 40 }}
            />
          ) : (
            <>
              <View style={styles.inputCard}>
                <View style={styles.inputRow}>
                  <View style={styles.dotActive} />
                  <TextInput
                    style={styles.input}
                    value={pickup}
                    onChangeText={handleTextChange}
                    onFocus={() => setActiveInput("pickup")}
                    placeholder="Choose start location"
                    placeholderTextColor={colors.textTertiary}
                  />
                </View>
                <View style={styles.inputDivider} />
                <View style={styles.inputRow}>
                  <View style={styles.squareActive} />
                  <TextInput
                    style={styles.input}
                    value={destination}
                    onChangeText={handleTextChange}
                    onFocus={() => setActiveInput("destination")}
                    placeholder="Select destination"
                    placeholderTextColor={colors.textTertiary}
                    autoFocus={activeInput === "destination"}
                  />
                  {isSearching && (
                    <ActivityIndicator size="small" color={colors.accent} />
                  )}
                </View>

                <TouchableOpacity
                  style={styles.swapBtn}
                  onPress={handleSwapRoute}
                  activeOpacity={0.7}
                >
                  <MaterialIcons
                    name="swap-vert"
                    size={22}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              {suggestions.length > 0 && (
                <View style={styles.dropdown}>
                  {suggestions.map((item, index) => (
                    <TouchableOpacity
                      key={item.placeId}
                      style={[
                        styles.dropdownItem,
                        index === suggestions.length - 1 && {
                          borderBottomWidth: 0,
                        },
                      ]}
                      onPress={() => handleSelectPlace(item)}
                    >
                      <MaterialIcons
                        name="location-on"
                        size={20}
                        color={colors.textTertiary}
                      />
                      <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={styles.itemTitle} numberOfLines={1}>
                          {item.mainText}
                        </Text>
                        <Text style={styles.itemSub} numberOfLines={1}>
                          {item.secondaryText}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {recentRoutes.length > 0 && !suggestions.length && (
                <View style={{ marginTop: 16 }}>
                  <Text style={styles.sectionTitle}>Recent Routes</Text>
                  <View style={styles.listCard}>
                    {recentRoutes.map((route, i) => (
                      <TouchableOpacity
                        key={route.id}
                        style={[
                          styles.listItem,
                          i === recentRoutes.length - 1 && {
                            borderBottomWidth: 0,
                          },
                        ]}
                        onPress={() => {
                          setPickup(route.pickupName);
                          setPickupCoords({
                            latitude: route.pickupLat,
                            longitude: route.pickupLng,
                          });
                          setDestination(route.destName);
                          setDestCoords({
                            latitude: route.destLat,
                            longitude: route.destLng,
                          });
                        }}
                      >
                        <MaterialIcons
                          name="history"
                          size={20}
                          color={colors.accent}
                        />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                          <Text style={styles.itemTitle} numberOfLines={1}>
                            {route.pickupName} → {route.destName}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {destCoords && !suggestions.length && (
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => setStep("map")}
                >
                  <Text style={styles.primaryBtnText}>Continue to Map</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </ScrollView>
        {renderModals()}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, width: "100%", height: "100%" }}>
        {pickupCoords && destCoords ? (
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={{ flex: 1, width: "100%", height: "100%" }}
            initialRegion={initialRegion}
            userInterfaceStyle={isDark ? "dark" : "light"}
            loadingEnabled
            loadingIndicatorColor={colors.accent}
            onMapReady={() => console.log("✅ Map is Ready!")}
            onMapLoaded={() => {
              if (mapRef.current && routeCoords.length > 1) {
                mapRef.current.fitToCoordinates(routeCoords, {
                  edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
                  animated: true,
                });
              } else if (mapRef.current) {
                mapRef.current.fitToCoordinates([pickupCoords, destCoords], {
                  edgePadding: { top: 100, right: 50, bottom: 350, left: 50 },
                  animated: true,
                });
              }
            }}
          >
            {routeCoords.length > 1 && (
              <MapPolyline
                coordinates={routeCoords}
                strokeWidth={5}
                strokeColor={colors.accent}
              />
            )}
            <Marker
              coordinate={pickupCoords}
              title="Pickup"
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View style={styles.pickupMarkerOuter}>
                <View style={styles.pickupMarkerInner} />
              </View>
            </Marker>
            <Marker
              coordinate={destCoords}
              title="Destination"
              pinColor="#E53935"
              tracksViewChanges={false}
            />
            {evStations.map((station) => {
              const isSelected = selectedStationId === station.id;
              return (
                <Marker
                  key={
                    station.id ||
                    `${station.location.latitude}-${station.location.longitude}`
                  }
                  coordinate={{
                    latitude: station.location.latitude,
                    longitude: station.location.longitude,
                  }}
                  onPress={() => focusStation(station)}
                  anchor={{ x: 0.5, y: 0.5 }}
                  tracksViewChanges={false}
                >
                  <View
                    style={[
                      styles.evMarker,
                      isSelected && styles.evMarkerSelected,
                    ]}
                  >
                    <MaterialIcons name="ev-station" size={16} color="#fff" />
                  </View>
                </Marker>
              );
            })}
          </MapView>
        ) : (
          <View style={styles.mapPlaceholder}>
            <MaterialIcons name="map" size={40} color={colors.textTertiary} />
            <Text style={styles.placeholderText}>Map Unavailable</Text>
          </View>
        )}

        {selectedStationId && sheetIndex === 0 && (
          <TouchableOpacity
            style={[
              styles.resetFab,
              { bottom: windowHeight * SHEET_INITIAL_RATIO + 16 + 60 },
            ]}
            onPress={handleResetMap}
            activeOpacity={0.85}
          >
            <MaterialIcons
              name="zoom-out-map"
              size={22}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        )}

        {sheetIndex === 0 && (
          <TouchableOpacity
            style={[
              styles.locateFab,
              { bottom: windowHeight * SHEET_INITIAL_RATIO + 16 },
            ]}
            onPress={handleLocateMe}
            activeOpacity={0.85}
          >
            <MaterialIcons
              name="my-location"
              size={22}
              color={colors.textPrimary}
            />
          </TouchableOpacity>
        )}
      </View>

      {sheetIndex === 0 && (
        <TouchableOpacity
          style={[styles.mapBackBtn, { top: insets.top + 12 }]}
          onPress={handleBack}
        >
          <MaterialIcons
            name="arrow-back"
            size={24}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
      )}

      <BottomSheet
        ref={bottomSheetRef}
        index={0}
        snapPoints={["40%", "75%"]}
        onChange={setSheetIndex}
        backgroundStyle={{ backgroundColor: colors.surface }}
        handleIndicatorStyle={{ backgroundColor: colors.border }}
      >
        <BottomSheetScrollView
          contentContainerStyle={[
            styles.sheetContent,
            { paddingBottom: TAB_BAR_HEIGHT + insets.bottom + 40 },
          ]}
        >
          <Text style={styles.sheetTitle}>Route Details</Text>

          <View style={styles.routeSummary}>
            <View style={{ flex: 1 }}>
              <Text style={styles.summaryText} numberOfLines={1}>
                To: {destination}
              </Text>
              <Text style={styles.summarySub} numberOfLines={1}>
                From: {pickup}
              </Text>
            </View>
            {routeInfo && (
              <Text style={[styles.summarySub, { marginTop: 8 }]}>
                {routeInfo.distance.toFixed(1)} km •{" "}
                {Math.round(routeInfo.duration)} min
              </Text>
            )}
            <TouchableOpacity
              style={styles.summarySwapBtn}
              onPress={handleSwapRoute}
            >
              <MaterialIcons name="swap-vert" size={20} color={colors.accent} />
            </TouchableOpacity>
          </View>

          <View style={styles.evSectionHeader}>
            <MaterialIcons name="ev-station" size={22} color={colors.accent} />
            <Text style={styles.evSectionTitle}>
              EV Charging Stations ({evStations.length})
            </Text>
            {isLoadingStations && (
              <ActivityIndicator size="small" color={colors.accent} />
            )}
          </View>

          {evStations.length === 0 && !isLoadingStations && (
            <Text style={styles.itemSub}>
              No charging stations found along this route.
            </Text>
          )}

          {evStations.map((station) => {
            const isSelected = selectedStationId === station.id;
            return (
              <TouchableOpacity
                key={
                  station.id ||
                  `${station.location.latitude}-${station.location.longitude}`
                }
                style={[
                  styles.evStationItem,
                  isSelected && styles.evStationItemSelected,
                ]}
                onPress={() => focusStation(station)}
              >
                <MaterialIcons
                  name="ev-station"
                  size={20}
                  color={colors.accent}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.itemTitle} numberOfLines={1}>
                    {station.displayName?.text || "EV Charging Station"}
                  </Text>
                  <Text style={styles.itemSub} numberOfLines={1}>
                    {station.formattedAddress ||
                      (station.evChargeOptions?.connectorCount
                        ? `${station.evChargeOptions.connectorCount} connector(s)`
                        : "Tap to view on map")}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <TouchableOpacity
            style={[styles.navigateBtn, { marginBottom: 12, marginTop: 16 }]}
            onPress={fetchOptimizedPlan}
          >
            <MaterialIcons
              name="electric-car"
              size={20}
              color={colors.accentText}
            />
            <Text style={styles.navigateBtnText}>Optimize EV Route</Text>
          </TouchableOpacity>

          {optimizedPlan && (
            <View style={styles.routeSummary}>
              <Text style={styles.summaryText}>
                Optimized EV Plan ({optimizedPlan.length} route
                {optimizedPlan.length > 1 ? "s" : ""})
              </Text>
              <Text style={styles.summarySub}>
                Charging stops and highway preferences applied.
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.navigateBtn} onPress={handleNavigate}>
            <MaterialIcons
              name="navigation"
              size={20}
              color={colors.accentText}
            />
            <Text style={styles.navigateBtnText}>Navigate in Google Maps</Text>
          </TouchableOpacity>
        </BottomSheetScrollView>
      </BottomSheet>

      {renderModals()}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 16 },
    searchBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      height: 56,
      borderRadius: 16,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchBoxText: {
      fontFamily: fonts.body,
      fontSize: 16,
      color: colors.textTertiary,
    },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 4,
    },
    listCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    listItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    inputCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      zIndex: 10,
      position: "relative",
    },
    inputRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      height: 48,
    },
    dotActive: {
      width: 12,
      height: 12,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.accent,
    },
    squareActive: {
      width: 12,
      height: 12,
      borderRadius: 3,
      borderWidth: 2,
      borderColor: colors.textPrimary,
    },
    input: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textPrimary,
      padding: 0,
    },
    inputDivider: {
      height: 1,
      backgroundColor: colors.borderLight,
      marginLeft: 24,
    },
    dropdown: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 4,
      overflow: "hidden",
      zIndex: 1,
    },
    dropdownItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    itemTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    itemSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    primaryBtn: {
      height: 54,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 16,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
    mapPlaceholder: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.surface,
    },
    placeholderText: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textTertiary,
      marginTop: 8,
    },
    mapBackBtn: {
      position: "absolute",
      left: 20,
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      elevation: 5,
      zIndex: 10,
    },
    locateFab: {
      position: "absolute",
      right: 16,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      elevation: 6,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      zIndex: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },

    swapBtn: {
      position: "absolute",
      right: 16,
      top: 38,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
      zIndex: 20,
    },
    summarySwapBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.accentMuted,
      alignItems: "center",
      justifyContent: "center",
      marginLeft: 12,
    },
    resetFab: {
      position: "absolute",
      right: 16,
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      elevation: 6,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      zIndex: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },

    pickupMarkerOuter: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: "rgba(30,136,229,0.25)",
      alignItems: "center",
      justifyContent: "center",
    },
    pickupMarkerInner: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: "#1E88E5",
      borderWidth: 2.5,
      borderColor: "#FFFFFF",
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3,
    },
    evMarker: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: "#2E7D32",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: "#FFFFFF",
      elevation: 4,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.3,
      shadowRadius: 3,
    },
    evMarkerSelected: {
      backgroundColor: "#FF6F00",
      transform: [{ scale: 1.15 }],
    },
    sheetContent: { paddingHorizontal: 20 },
    sheetTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textPrimary,
      marginBottom: 16,
    },
    routeSummary: {
      backgroundColor: colors.background,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.borderLight,
      marginBottom: 20,
      flexDirection: "row",
      alignItems: "center",
    },
    summaryText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.textPrimary,
    },
    summarySub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },
    navigateBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
    },
    navigateBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
    evSectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 12,
    },
    evSectionTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.textPrimary,
      flex: 1,
    },
    evStationItem: {
      flexDirection: "row",
      alignItems: "center",
      padding: 12,
      backgroundColor: colors.background,
      borderRadius: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    evStationItemSelected: {
      borderColor: colors.accent,
      backgroundColor: colors.surfaceElevated,
    },
  });
