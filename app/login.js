// app/login.js
// ─────────────────────────────────────────────────────────────────────────────
// LOGIN SCREEN
// Converted from: Miles - Login HTML
//
// This file lives in app/ (Expo Router) — not in src/screens/ —
// because it is a route, not a reusable component.
//
// Route:     /login
// Navigate:  router.replace('/login')   from splash / unauthenticated guard
// After OTP: router.push('/(auth)/verify')
// Sign up:   router.push('/signup')
//
// Sections:
//   1. Atmospheric background glow blobs
//   2. Brand header — "Miles" + tagline
//   3. Phone number input
//   4. Send OTP button
//   5. Divider + Google / Apple social buttons
//   6. Footer — sign up link
//   7. Decorative kinetic bar
// ─────────────────────────────────────────────────────────────────────────────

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
import { colors, fonts } from "../constants/colors";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [phone, setPhone] = useState("");

  const handleSendOtp = () => {
    if (phone.trim().length < 6) return;
    router.push({ pathname: "/verify", params: { phone } });
  };

  return (
    <View style={styles.screen}>
      {/* ── Atmospheric background blobs ── */}
      {/* top-left indigo glow */}
      <View style={styles.blobTopLeft} pointerEvents="none" />
      {/* bottom-right lime glow */}
      <View style={styles.blobBottomRight} pointerEvents="none" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── 1. Brand header ── */}
          <View style={styles.brandHeader}>
            <Text style={styles.brandName}>Miles</Text>
            <Text style={styles.brandTagline}>the neon rhythm of mobility</Text>
          </View>

          {/* ── 2. Phone input ── */}
          <View style={styles.formSection}>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="+1 (555) 000-0000"
                  placeholderTextColor={colors.outlineVariant}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  onSubmitEditing={handleSendOtp}
                  autoFocus
                />
                <MaterialIcons
                  name="smartphone"
                  size={22}
                  color={
                    phone.length > 0 ? colors.primary : colors.outlineVariant
                  }
                  style={styles.inputIcon}
                />
              </View>
            </View>

            {/* ── 3. Send OTP button ── */}
            <TouchableOpacity
              style={styles.primaryBtn}
              activeOpacity={0.85}
              onPress={handleSendOtp}
            >
              <Text style={styles.primaryBtnText}>Send OTP</Text>
            </TouchableOpacity>
          </View>

          {/* ── 4. Divider ── */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or connect with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* ── 5. Social buttons ── */}
          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
              <MaterialIcons
                name="language"
                size={20}
                color={colors.onSurface}
              />
              <Text style={styles.socialBtnText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
              <MaterialIcons name="apple" size={20} color={colors.onSurface} />
              <Text style={styles.socialBtnText}>Apple</Text>
            </TouchableOpacity>
          </View>

          {/* ── 6. Footer ── */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to the kinetic network?</Text>
            <TouchableOpacity
              onPress={() => router.push("/signup")}
              activeOpacity={0.7}
            >
              <Text style={styles.footerLink}> Sign Up</Text>
            </TouchableOpacity>
          </View>

          {/* ── 7. Decorative kinetic bar ── */}
          <View style={styles.kineticBar}>
            <View style={styles.kineticDot} />
            <LinearGradient
              colors={[colors.kineticStart, colors.kineticEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.kineticLine}
            />
            <View style={styles.kineticDot} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  // ── Blobs ──────────────────────────────────────────────────────────────────
  blobTopLeft: {
    position: "absolute",
    top: "-5%",
    left: "-10%",
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: "rgba(163,166,255,0.10)",
  },
  blobBottomRight: {
    position: "absolute",
    bottom: "-5%",
    right: "-10%",
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "rgba(206,238,147,0.05)",
  },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scroll: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    gap: 40,
  },

  // ── Brand ──────────────────────────────────────────────────────────────────
  brandHeader: {
    alignItems: "center",
    gap: 8,
  },
  brandName: {
    fontFamily: fonts.headlineBlack,
    fontSize: 56,
    color: colors.primary,
    letterSpacing: -2,
    lineHeight: 60,
  },
  brandTagline: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    letterSpacing: 1.5,
    textTransform: "lowercase",
  },

  // ── Form ───────────────────────────────────────────────────────────────────
  formSection: {
    width: "100%",
    gap: 16,
  },
  inputGroup: {
    gap: 8,
  },
  inputLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginLeft: 16,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 999,
    paddingHorizontal: 24,
    height: 58,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.onSurface,
  },
  inputIcon: {
    marginLeft: 8,
  },

  // Primary button
  primaryBtn: {
    width: "100%",
    height: 58,
    backgroundColor: colors.secondary,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  primaryBtnText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 3,
  },

  // ── Divider ────────────────────────────────────────────────────────────────
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    gap: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.outlineVariant,
    opacity: 0.2,
  },
  dividerText: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.outlineVariant,
    textTransform: "uppercase",
    letterSpacing: 2,
  },

  // ── Social ─────────────────────────────────────────────────────────────────
  socialRow: {
    flexDirection: "row",
    width: "100%",
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 999,
    height: 54,
  },
  socialBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.onSurface,
  },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
  footerLink: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.primaryFixed,
  },

  // ── Kinetic bar ────────────────────────────────────────────────────────────
  kineticBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    opacity: 0.2,
  },
  kineticDot: {
    width: 8,
    height: 4,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  kineticLine: {
    width: 96,
    height: 4,
    borderRadius: 999,
  },
});
