// src/screens/AddVehicleScreen.js
// Pushed from GarageScreen → Add New Vehicle button

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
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
import { colors, fonts } from "../constants/colors";

// Vehicle image from the HTML doc
const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCxlVWSq60C0qOswaaHjtSjyOUMGDJtGlupnx92q0bqAoGl2vIEl2F3XPQMF-Y9iut8X6D3rbyVECYL4fokm2EIQXVNfGAMJL_v_EgpX3TvWRkNMuFuZ5LU69gE8uUP4IK6GI95SkpL0wyctQLTtty7V6sTuf0oT4vQnXNhwjPM369JPMoswER4uUSZssIBLHIyB2SREBFHj4onWg-zqdWcI3IkbKHrnj_983rT3M4w-j-DEUCCXFlVtywqAD9jIUBTXwlGAKvDchw";

// Known EV makes for the verification badge
const EV_MAKES = [
  "tesla",
  "rivian",
  "lucid",
  "nio",
  "polestar",
  "bmw",
  "audi",
  "mercedes",
  "volkswagen",
  "hyundai",
  "kia",
  "ford",
  "chevrolet",
  "gm",
  "harley",
];

export default function AddVehicleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");

  const isEV = EV_MAKES.some((m) => make.toLowerCase().includes(m));
  const isValid =
    make.trim().length > 0 &&
    model.trim().length > 0 &&
    year.trim().length === 4;

  const handleAdd = () => {
    if (!isValid) return;
    router.back(); // In production: save to garage then go back
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.screen}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={22} color={colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>add vehicle</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Hero image section ── */}
          <View style={styles.heroSection}>
            {/* Glow blob */}
            <View style={styles.heroGlow} pointerEvents="none" />
            <View style={styles.heroCard}>
              <AppImage
                source={{ uri: HERO_IMAGE }}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={[`${colors.surfaceDim}00`, colors.surfaceDim]}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.heroOverlay}>
                <Text style={styles.heroOverlaySub}>Garage Entry</Text>
                <Text style={styles.heroOverlayTitle}>New Connection</Text>
              </View>
            </View>
          </View>

          {/* ── Vehicle lookup form ── */}
          <View style={styles.formSection}>
            {/* Make */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Make</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="precision-manufacturing"
                  size={20}
                  color={make.length > 0 ? colors.primary : colors.outline}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Tesla"
                  placeholderTextColor={colors.outline}
                  value={make}
                  onChangeText={setMake}
                  autoCapitalize="words"
                />
              </View>
            </View>

            {/* Model + Year side by side */}
            <View style={styles.twoColRow}>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>Model</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={styles.input}
                    placeholder="Model 3"
                    placeholderTextColor={colors.outline}
                    value={model}
                    onChangeText={setModel}
                    autoCapitalize="words"
                  />
                </View>
              </View>
              <View style={[styles.fieldGroup, { flex: 1 }]}>
                <Text style={styles.fieldLabel}>Year</Text>
                <View style={styles.inputRow}>
                  <TextInput
                    style={[styles.input, { textAlign: "center" }]}
                    placeholder="2024"
                    placeholderTextColor={colors.outline}
                    value={year}
                    onChangeText={setYear}
                    keyboardType="number-pad"
                    maxLength={4}
                  />
                </View>
              </View>
            </View>

            {/* EV verification alert */}
            {isEV && make.length > 0 && model.length > 0 && (
              <View style={styles.verifyAlert}>
                <View style={styles.verifyIconBox}>
                  <MaterialIcons
                    name="check-circle"
                    size={22}
                    color={colors.secondary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.verifyTitle}>
                    {make} {model} verified as an EV
                  </Text>
                  <Text style={styles.verifySub}>
                    Eligible for optimized Kinetic charging.
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* ── Connect Vehicle bento card ── */}
          <View style={styles.connectCard}>
            <View style={styles.connectGlow} pointerEvents="none" />
            <View style={styles.connectTop}>
              <View style={{ flex: 1 }}>
                <Text style={styles.connectTitle}>Connect Vehicle</Text>
                <Text style={styles.connectSub}>
                  Sync your dashboard for the most precise energy monitoring.
                </Text>
              </View>
              <View style={styles.connectIconBox}>
                <MaterialIcons
                  name="electric-car"
                  size={22}
                  color={colors.primary}
                />
              </View>
            </View>

            {[
              {
                icon: "battery-charging-full",
                title: "Live Battery Status",
                sub: "Real-time SoC percentage tracking.",
              },
              {
                icon: "bolt",
                title: "Optimized Charging",
                sub: "Intelligent route planning based on range.",
              },
            ].map((f) => (
              <View key={f.title} style={styles.connectFeature}>
                <MaterialIcons
                  name={f.icon}
                  size={22}
                  color={colors.primaryFixed}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.connectFeatureTitle}>{f.title}</Text>
                  <Text style={styles.connectFeatureSub}>{f.sub}</Text>
                </View>
              </View>
            ))}

            <TouchableOpacity
              style={styles.connectSetupBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.connectSetupBtnText}>Setup Connectivity</Text>
            </TouchableOpacity>
          </View>

          {/* ── Add to Garage CTA ── */}
          <TouchableOpacity
            onPress={handleAdd}
            activeOpacity={0.85}
            disabled={!isValid}
            style={{ opacity: isValid ? 1 : 0.45 }}
          >
            <LinearGradient
              colors={[colors.kineticStart, colors.kineticEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaBtn}
            >
              <MaterialIcons
                name="add"
                size={22}
                color={colors.onPrimaryFixed}
              />
              <Text style={styles.ctaBtnText}>Add to Garage</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            By adding this vehicle, you agree to the Miles Data Terms for EV
            monitoring and optimization services.
          </Text>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 18,
    color: colors.onSurface,
    textTransform: "lowercase",
  },

  scroll: { paddingHorizontal: 20, gap: 24 },

  // Hero
  heroSection: { position: "relative" },
  heroGlow: {
    position: "absolute",
    top: -40,
    left: -40,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: `${colors.primary}22`,
  },
  heroCard: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: colors.surfaceContainer,
    height: 180,
  },
  heroImage: { width: "100%", height: "100%", opacity: 0.65 },
  heroOverlay: {
    position: "absolute",
    bottom: 16,
    left: 20,
  },
  heroOverlaySub: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 11,
    color: colors.primaryFixed,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 4,
  },
  heroOverlayTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 22,
    color: colors.onSurface,
  },

  // Form
  formSection: { gap: 14 },
  fieldGroup: { gap: 6 },
  fieldLabel: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginLeft: 4,
    letterSpacing: 1,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 54,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.onSurface,
  },
  twoColRow: { flexDirection: "row", gap: 12 },

  // Verify
  verifyAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(54,78,3,0.25)",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: `${colors.secondary}20`,
  },
  verifyIconBox: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: `${colors.secondary}20`,
    alignItems: "center",
    justifyContent: "center",
  },
  verifyTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 13,
    color: colors.secondary,
  },
  verifySub: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: `${colors.onSecondaryContainer}CC`,
    marginTop: 2,
  },

  // Connect card
  connectCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    padding: 22,
    gap: 14,
    overflow: "hidden",
  },
  connectGlow: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 120,
    height: 120,
    borderRadius: 999,
    backgroundColor: `${colors.primary}08`,
  },
  connectTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  connectTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
  },
  connectSub: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
    maxWidth: 220,
    marginTop: 4,
  },
  connectIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(163,166,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: `${colors.primary}20`,
  },
  connectFeature: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    backgroundColor: `${colors.surfaceContainerLowest}66`,
    borderRadius: 16,
    padding: 14,
  },
  connectFeatureTitle: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 13,
    color: colors.onSurface,
  },
  connectFeatureSub: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  connectSetupBtn: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: `${colors.primary}25`,
  },
  connectSetupBtnText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 12,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  // CTA
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 62,
    borderRadius: 20,
    shadowColor: colors.primaryDim,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  ctaBtnText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 16,
    color: colors.onPrimaryFixed,
    letterSpacing: 1,
  },

  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.outline,
    textAlign: "center",
    lineHeight: 16,
    paddingHorizontal: 16,
  },
});
