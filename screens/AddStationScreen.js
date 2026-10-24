import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import BackHeader from "../components/BackHeader";
import LocationSearchModal from "../components/LocationSearchModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";

const CONNECTOR_OPTIONS = ["CCS2", "Type 2", "CHAdeMO", "Other"];

export default function AddStationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [photo, setPhoto] = useState(null);
  const [location, setLocation] = useState(null);
  const [name, setName] = useState("");
  const [network, setNetwork] = useState("");
  const [power, setPower] = useState("");
  const [connectors, setConnectors] = useState([]);

  const [locating, setLocating] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Camera access needed",
        "Please allow camera access in your settings to take a photo of the station.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
    }
  };

  const handleGetLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocating(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const places = await Location.reverseGeocodeAsync(pos.coords);
      const p = places?.[0];

      setLocation({
        name: p?.name || p?.street || "Current location",
        address: [p?.city, p?.region, p?.postalCode].filter(Boolean).join(", "),
        coords: { lat: pos.coords.latitude, lng: pos.coords.longitude },
      });
    } catch (e) {
      console.warn("[add-station] location failed:", e);
    }
    setLocating(false);
  };

  const toggleConnector = (c) => {
    const has = connectors.includes(c);
    setConnectors((prev) => (has ? prev.filter((x) => x !== c) : [...prev, c]));
  };

  const isValid = name.trim() && location && connectors.length > 0 && photo;

  const handleSubmit = () => {
    if (!isValid) return;
    setSubmitted(true);
    setTimeout(() => {
      router.back();
    }, 2500);
  };

  if (submitted) {
    return (
      <View
        style={[
          styles.screen,
          { justifyContent: "center", alignItems: "center", padding: 32 },
        ]}
      >
        <View style={styles.successIcon}>
          <MaterialIcons name="check" size={40} color={colors.accentText} />
        </View>
        <Text style={styles.successTitle}>Station submitted!</Text>
        <Text style={styles.successSub}>
          Thanks for contributing. Our team will review the details and add it
          to the map within 24 hours.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <BackHeader title="Add a station" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.banner}>
            <MaterialIcons name="people" size={24} color={colors.accent} />
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Help the EV community</Text>
              <Text style={styles.bannerSub}>
                Missing a charger? Add it to the map so others can find it.
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Station Photo</Text>
            <TouchableOpacity
              style={styles.photoBox}
              onPress={handleTakePhoto}
              activeOpacity={0.8}
            >
              {photo ? (
                <AppImage source={{ uri: photo }} style={styles.photoPreview} />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <MaterialIcons
                    name="camera-alt"
                    size={32}
                    color={colors.textTertiary}
                  />
                  <Text style={styles.photoLabel}>Take Photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>

            {location ? (
              <View style={styles.locationCard}>
                <View style={styles.locationIcon}>
                  <MaterialIcons
                    name="location-on"
                    size={20}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.locationName}>{location.name}</Text>
                  <Text style={styles.locationAddress}>{location.address}</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setLocation(null)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <MaterialIcons
                    name="close"
                    size={18}
                    color={colors.textTertiary}
                  />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.locationButtonsRow}>
                <TouchableOpacity
                  style={styles.locBtn}
                  onPress={handleGetLocation}
                  disabled={locating}
                  activeOpacity={0.8}
                >
                  {locating ? (
                    <ActivityIndicator size="small" color={colors.accent} />
                  ) : (
                    <MaterialIcons
                      name="my-location"
                      size={18}
                      color={colors.accent}
                    />
                  )}
                  <Text style={styles.locBtnText}>
                    {locating ? "Locating..." : "Current GPS"}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.locBtn}
                  onPress={() => setLocationModalVisible(true)}
                  activeOpacity={0.8}
                >
                  <MaterialIcons name="map" size={18} color={colors.accent} />
                  <Text style={styles.locBtnText}>Search Map</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Station Details</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>STATION NAME</Text>
              <View style={styles.inputBox}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Tata Power - Sector 5"
                  placeholderTextColor={colors.textTertiary}
                  value={name}
                  onChangeText={setName}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>NETWORK (OPTIONAL)</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Tata, Statiq"
                    placeholderTextColor={colors.textTertiary}
                    value={network}
                    onChangeText={setNetwork}
                  />
                </View>
              </View>
              <View style={[styles.inputGroup, { width: 100 }]}>
                <Text style={styles.label}>POWER (KW)</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.input}
                    placeholder="50"
                    placeholderTextColor={colors.textTertiary}
                    value={power}
                    onChangeText={setPower}
                    keyboardType="number-pad"
                  />
                </View>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                CONNECTORS (SELECT ALL THAT APPLY)
              </Text>
              <View style={styles.connectorRow}>
                {CONNECTOR_OPTIONS.map((c) => {
                  const active = connectors.includes(c);
                  return (
                    <TouchableOpacity
                      key={c}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => toggleConnector(c)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {c}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, !isValid && { opacity: 0.4 }]}
            onPress={handleSubmit}
            disabled={!isValid}
            activeOpacity={0.9}
          >
            <Text style={styles.submitBtnText}>Submit Station</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      <LocationSearchModal
        visible={locationModalVisible}
        onClose={() => setLocationModalVisible(false)}
        onLocationSelected={(loc) => {
          setLocation(loc);
          setLocationModalVisible(false);
        }}
      />
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 24 },

    banner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.accentMuted,
      padding: 16,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    bannerTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accent,
    },
    bannerSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textPrimary,
      marginTop: 2,
      opacity: 0.8,
    },

    section: { gap: 12 },
    sectionTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },

    photoBox: {
      height: 180,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.border,
      borderStyle: "dashed",
      overflow: "hidden",
    },
    photoPlaceholder: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    photoLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textTertiary,
    },
    photoPreview: {
      width: "100%",
      height: "100%",
    },

    locationButtonsRow: {
      flexDirection: "row",
      gap: 10,
    },
    locBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    locBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textPrimary,
    },
    locationCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    locationIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    locationName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    locationAddress: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },

    inputGroup: { gap: 6 },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1,
      marginLeft: 2,
    },
    inputBox: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      height: 48,
      paddingHorizontal: 14,
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    input: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textPrimary,
    },
    row: { flexDirection: "row", gap: 12 },

    connectorRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    chip: {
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
    chipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textSecondary,
    },
    chipTextActive: {
      color: colors.accentText,
      fontFamily: fonts.bodySemiBold,
    },

    submitBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
    },
    submitBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },

    successIcon: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    successTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: colors.textPrimary,
      marginBottom: 8,
    },
    successSub: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 22,
    },
  });
