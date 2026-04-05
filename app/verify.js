// app/verify.js
// ─────────────────────────────────────────────────────────────────────────────
// OTP VERIFICATION SCREEN
// Converted from: Miles - Verify Your Number HTML
//
// Route:       /verify
// Params:      phone — passed from login screen
// On success:  router.replace('/(tabs)')   — enters the main app
// Back:        router.back()               — returns to login
//
// Sections:
//   1. Top bar — back arrow + Miles wordmark
//   2. Background blobs
//   3. Header — "Verify Your Number" + phone display
//   4. 6 OTP input boxes — auto-advance on each digit, backspace goes back
//   5. Resend code button
//   6. Verify & Continue button (kinetic gradient)
//   7. Decorative progress bar
// ─────────────────────────────────────────────────────────────────────────────

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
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
import { saveUser } from "../utils/auth";

const OTP_LENGTH = 6;

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { phone, email, name } = useLocalSearchParams();

  // One state array for all 6 digits
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));

  // Refs array so we can .focus() any box programmatically
  const inputs = useRef(Array(OTP_LENGTH).fill(null));

  // ── Handle a digit being typed in box [index] ──────────────────────────────
  const handleChange = (text, index) => {
    // Strip non-numeric characters
    const digit = text.replace(/[^0-9]/g, "").slice(-1);

    const next = [...digits];
    next[index] = digit;
    setDigits(next);

    // Auto-advance to next box
    if (digit && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  // ── Handle backspace in box [index] ───────────────────────────────────────
  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !digits[index] && index > 0) {
      // Current box is empty — go back and clear previous
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputs.current[index - 1]?.focus();
    }
  };

  const handleResend = () => {
    setDigits(Array(OTP_LENGTH).fill(""));
    inputs.current[0]?.focus();
  };

  const handleVerify = async () => {
    const otp = digits.join("");
    if (otp.length < OTP_LENGTH) return;

    // ── In production: call your OTP verification API here ──────────────
    // const response = await fetch('/api/verify-otp', {
    //   method: 'POST',
    //   body: JSON.stringify({ phone, otp }),
    // });
    // const { user, token } = await response.json();
    // await saveToken(token);

    // ── Save user to AsyncStorage (persists across app restarts) ────────
    // Replace this mock object with the real user from your API response
    await saveUser({
      name: name || "",
      email: email || "",
      phone: phone || "",
      createdAt: new Date().toISOString(),
    });

    // replace() so back button doesn't return to verify screen
    router.replace("/(tabs)");
  };

  const isComplete = digits.every((d) => d !== "");

  return (
    <View style={styles.screen}>
      {/* ── Background blobs ── */}
      <View style={styles.blobTop} pointerEvents="none" />
      <View style={styles.blobBottom} pointerEvents="none" />

      {/* ── Top bar ── */}
      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>

        <Text style={styles.topBarTitle}>Miles</Text>

        {/* Spacer so title stays centred */}
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: 24, paddingBottom: insets.bottom + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Header ── */}
          <View style={styles.header}>
            <Text style={styles.title}>Verify Your Number</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to{" "}
              <Text style={styles.phoneHighlight}>
                {phone || "+1 (555) 000-0000"}
              </Text>
            </Text>
          </View>

          {/* ── OTP boxes ── */}
          <View style={styles.otpRow}>
            {digits.map((digit, i) => (
              <TextInput
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                style={[
                  styles.otpBox,
                  digit && styles.otpBoxFilled,
                  i === digits.findIndex((d) => d === "") &&
                    styles.otpBoxFocused,
                ]}
                value={digit}
                onChangeText={(text) => handleChange(text, i)}
                onKeyPress={(e) => handleKeyPress(e, i)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                placeholder="•"
                placeholderTextColor={colors.outlineVariant}
                autoFocus={i === 0}
              />
            ))}
          </View>

          {/* ── Resend ── */}
          <TouchableOpacity
            style={styles.resendBtn}
            onPress={handleResend}
            activeOpacity={0.7}
          >
            <MaterialIcons name="replay" size={18} color={colors.primary} />
            <Text style={styles.resendText}>Resend Code</Text>
          </TouchableOpacity>

          {/* ── Verify button ── */}
          <TouchableOpacity
            onPress={handleVerify}
            activeOpacity={0.85}
            disabled={!isComplete}
            style={{ width: "100%" }}
          >
            <LinearGradient
              colors={[colors.kineticStart, colors.kineticEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.verifyBtn,
                !isComplete && styles.verifyBtnDisabled,
              ]}
            >
              <Text style={styles.verifyBtnText}>Verify &amp; Continue</Text>
              <MaterialIcons name="bolt" size={22} color={colors.onSecondary} />
            </LinearGradient>
          </TouchableOpacity>

          {/* ── Decorative progress bar ── */}
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={[colors.kineticStart, colors.kineticEnd]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.progressFill,
                {
                  width: `${(digits.filter((d) => d).length / OTP_LENGTH) * 100}%`,
                },
              ]}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Bottom gradient glow ── */}
      <LinearGradient
        colors={["transparent", "rgba(25,37,64,0.7)"]}
        style={styles.bottomGlow}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.surface,
  },

  // ── Blobs ──────────────────────────────────────────────────────────────────
  blobTop: {
    position: "absolute",
    top: "-8%",
    left: "-10%",
    width: 320,
    height: 320,
    borderRadius: 999,
    backgroundColor: "rgba(163,166,255,0.10)",
  },
  blobBottom: {
    position: "absolute",
    bottom: "-8%",
    right: "-10%",
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "rgba(206,238,147,0.05)",
  },

  // ── Top bar ────────────────────────────────────────────────────────────────
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: colors.surface,
    zIndex: 10,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceContainerHigh,
  },
  topBarTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 20,
    color: colors.primary,
    letterSpacing: -0.5,
  },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 28,
    gap: 36,
  },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    gap: 12,
  },
  title: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 34,
    color: colors.onBackground,
    letterSpacing: -1,
    lineHeight: 38,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.onSurfaceVariant,
    lineHeight: 24,
    maxWidth: 280,
  },
  phoneHighlight: {
    fontFamily: fonts.bodyMedium,
    color: colors.primary,
    letterSpacing: 0.5,
  },

  // ── OTP boxes ──────────────────────────────────────────────────────────────
  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  otpBox: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    textAlign: "center",
    fontFamily: fonts.headlineBlack,
    fontSize: 24,
    color: colors.secondary,
    borderWidth: 2,
    borderColor: "transparent",
  },
  otpBoxFilled: {
    backgroundColor: colors.surfaceContainer,
  },
  otpBoxFocused: {
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },

  // ── Resend ─────────────────────────────────────────────────────────────────
  resendBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  resendText: {
    fontFamily: fonts.labelBold,
    fontSize: 12,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 2,
  },

  // ── Verify button ──────────────────────────────────────────────────────────
  verifyBtn: {
    width: "100%",
    height: 62,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  verifyBtnDisabled: {
    opacity: 0.45,
  },
  verifyBtnText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.onSecondary,
  },

  // ── Progress bar ───────────────────────────────────────────────────────────
  progressTrack: {
    width: "100%",
    maxWidth: 300,
    height: 4,
    backgroundColor: colors.surfaceContainerHighest,
    borderRadius: 999,
    overflow: "hidden",
    alignSelf: "center",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  // ── Bottom glow ────────────────────────────────────────────────────────────
  bottomGlow: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 180,
  },
});
