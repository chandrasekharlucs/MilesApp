// src/screens/ScanScreen.js
//
// Two scan modes:
//   QR  — scans the charger's QR code to start a session
//   VIN — scans the vehicle's VIN barcode (on dashboard / door jamb)
//         to link vehicle identity to the Miles account
//
// VIN scanning unlocks "Plug & Charge" architecture:
//   1. Automate vehicle specs  — pulls battery size, connector, max speed from DB
//   2. Secure authentication   — trusted handshake between vehicle + station
//   3. Predictive AI           — exact model → accurate range & charging curves

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";

// ─── VIN feature cards data ───────────────────────────────────────────────────
const VIN_FEATURES = [
  {
    id: 1,
    icon: "bolt",
    color: colors.primary,
    bg: "rgba(163,166,255,0.10)",
    title: "Automate Vehicle Specs",
    body: "Battery size, connector types and max charging speeds pulled instantly from manufacturer database — no manual entry.",
  },
  {
    id: 2,
    icon: "verified-user",
    color: colors.secondary,
    bg: "rgba(206,238,147,0.10)",
    title: "Secure Authentication",
    body: "Links your VIN to your Miles account, establishing a trusted handshake between vehicle and charging station.",
  },
  {
    id: 3,
    icon: "auto-graph",
    color: colors.primary,
    bg: "rgba(163,166,255,0.10)",
    title: "Predictive Energy Management",
    body: "Exact vehicle model lets our AI predict range and charging curves with far higher accuracy.",
  },
];

// ─── Mode toggle pill ─────────────────────────────────────────────────────────
function ModeToggle({ mode, onChange }) {
  return (
    <View style={toggleStyles.wrapper}>
      <TouchableOpacity
        style={[toggleStyles.pill, mode === "qr" && toggleStyles.pillActive]}
        onPress={() => onChange("qr")}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name="qr-code-scanner"
          size={15}
          color={mode === "qr" ? colors.onSecondary : colors.onSurfaceVariant}
        />
        <Text
          style={[
            toggleStyles.pillText,
            mode === "qr" && toggleStyles.pillTextActive,
          ]}
        >
          QR Code
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          toggleStyles.pill,
          mode === "vin" && toggleStyles.pillActiveVin,
        ]}
        onPress={() => onChange("vin")}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name="directions-car"
          size={15}
          color={mode === "vin" ? colors.onSecondary : colors.onSurfaceVariant}
        />
        <Text
          style={[
            toggleStyles.pillText,
            mode === "vin" && toggleStyles.pillTextActiveVin,
          ]}
        >
          VIN Scanner
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const toggleStyles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 999,
    padding: 4,
    gap: 2,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
  pillActive: {
    backgroundColor: colors.secondary,
  },
  pillActiveVin: {
    backgroundColor: colors.primary,
  },
  pillText: {
    fontFamily: fonts.labelBold,
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  pillTextActive: {
    color: colors.onSecondary,
  },
  pillTextActiveVin: {
    color: colors.onPrimaryFixed,
  },
});

// ─── Viewfinder ───────────────────────────────────────────────────────────────
// QR mode  → square viewfinder
// VIN mode → wide rectangular viewfinder (VIN is a long barcode)
function Viewfinder({ mode }) {
  const isVin = mode === "vin";
  const W = isVin ? 300 : 240;
  const H = isVin ? 96 : 240;
  const scanColor = isVin ? colors.secondary : colors.primary;

  return (
    <View style={[vfStyles.wrapper, { width: W, height: H }]}>
      {/* Corner guides */}
      {[
        {
          top: -2,
          left: -2,
          borderTopWidth: 3,
          borderLeftWidth: 3,
          borderTopLeftRadius: 6,
        },
        {
          top: -2,
          right: -2,
          borderTopWidth: 3,
          borderRightWidth: 3,
          borderTopRightRadius: 6,
        },
        {
          bottom: -2,
          left: -2,
          borderBottomWidth: 3,
          borderLeftWidth: 3,
          borderBottomLeftRadius: 6,
        },
        {
          bottom: -2,
          right: -2,
          borderBottomWidth: 3,
          borderRightWidth: 3,
          borderBottomRightRadius: 6,
        },
      ].map((corner, i) => (
        <View
          key={i}
          style={[vfStyles.corner, corner, { borderColor: scanColor }]}
        />
      ))}

      {/* Scan line */}
      <LinearGradient
        colors={["transparent", scanColor, "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={vfStyles.scanLine}
      />

      {/* Centre icon */}
      <MaterialIcons
        name={isVin ? "directions-car" : "qr-code-scanner"}
        size={isVin ? 36 : 56}
        color={`${scanColor}35`}
      />
    </View>
  );
}

const vfStyles = StyleSheet.create({
  wrapper: {
    borderRadius: 16,
    backgroundColor: `${colors.surfaceContainerHigh}80`,
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  corner: {
    position: "absolute",
    width: 22,
    height: 22,
  },
  scanLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    top: "50%",
    opacity: 0.9,
  },
});

// ─── VIN feature card ─────────────────────────────────────────────────────────
function FeatureCard({ icon, color, bg, title, body }) {
  return (
    <View style={fcStyles.card}>
      <View style={[fcStyles.iconBox, { backgroundColor: bg }]}>
        <MaterialIcons name={icon} size={20} color={color} />
      </View>
      <View style={fcStyles.text}>
        <Text style={fcStyles.title}>{title}</Text>
        <Text style={fcStyles.body}>{body}</Text>
      </View>
    </View>
  );
}

const fcStyles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 20,
    padding: 16,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 2,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurface,
    lineHeight: 18,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    lineHeight: 17,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [mode, setMode] = useState("qr"); // 'qr' | 'vin'

  const isVin = mode === "vin";

  return (
    <View style={styles.screen}>
      {/* ── Header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="close" size={20} color={colors.onSurface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isVin ? "VIN Scanner" : "Scan to Charge"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 32 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Mode toggle ── */}
        <ModeToggle mode={mode} onChange={setMode} />

        {/* ── Viewfinder ── */}
        <View style={styles.viewfinderSection}>
          <Viewfinder mode={mode} />

          {/* Mode-specific instruction */}
          <View style={styles.instructionBox}>
            {isVin ? (
              <>
                <Text style={styles.instructTitle}>
                  Point at your Vehicle VIN barcode
                </Text>
                <Text style={styles.instructSub}>
                  Found on your dashboard (driver's side) or the door jamb
                  sticker.
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.instructTitle}>
                  Point at the charger QR code
                </Text>
                <Text style={styles.instructSub}>
                  The session starts automatically once the code is recognised.
                </Text>
              </>
            )}
          </View>
        </View>

        {/* ── VIN: feature cards ── */}
        {isVin && (
          <View style={styles.vinSection}>
            {/* Section header */}
            <View style={styles.vinHeader}>
              <View style={styles.vinBadge}>
                <MaterialIcons
                  name="bolt"
                  size={12}
                  color={colors.onSecondary}
                />
                <Text style={styles.vinBadgeText}>Plug &amp; Charge</Text>
              </View>
              <Text style={styles.vinHeading}>Why scan your VIN?</Text>
              <Text style={styles.vinSubheading}>
                Your VIN is the digital identity of your car. Scanning it once
                unlocks a fully automated charging experience.
              </Text>
            </View>

            {/* Feature cards */}
            <View style={styles.featureList}>
              {VIN_FEATURES.map((f) => (
                <FeatureCard key={f.id} {...f} />
              ))}
            </View>

            {/* CTA */}
            <TouchableOpacity activeOpacity={0.85} style={{ width: "100%" }}>
              <LinearGradient
                colors={[colors.kineticStart, colors.kineticEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.vinCta}
              >
                <MaterialIcons
                  name="directions-car"
                  size={20}
                  color={colors.onPrimaryFixed}
                />
                <Text style={styles.vinCtaText}>Scan VIN Now</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* ── QR: manual entry fallback ── */}
        {!isVin && (
          <TouchableOpacity style={styles.manualBtn} activeOpacity={0.8}>
            <MaterialIcons name="keyboard" size={18} color={colors.primary} />
            <Text style={styles.manualBtnText}>Enter code manually</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: colors.surface,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
    letterSpacing: -0.3,
  },

  // Scroll
  scroll: {
    alignItems: "center",
    paddingHorizontal: 24,
    gap: 28,
    paddingTop: 8,
  },

  // Viewfinder section
  viewfinderSection: {
    alignItems: "center",
    gap: 24,
    width: "100%",
  },
  instructionBox: {
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 8,
  },
  instructTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.onSurface,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  instructSub: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.onSurfaceVariant,
    textAlign: "center",
    lineHeight: 20,
  },

  // VIN section
  vinSection: {
    width: "100%",
    gap: 16,
  },
  vinHeader: {
    gap: 8,
  },
  vinBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.secondary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  vinBadgeText: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  vinHeading: {
    fontFamily: fonts.headlineBlack,
    fontSize: 22,
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  vinSubheading: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 19,
  },
  featureList: {
    gap: 10,
  },

  // VIN CTA button
  vinCta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 58,
    borderRadius: 20,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  vinCtaText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 16,
    color: colors.onPrimaryFixed,
    letterSpacing: 0.5,
  },

  // QR manual entry
  manualBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: `${colors.primary}40`,
  },
  manualBtnText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.primary,
  },
});
