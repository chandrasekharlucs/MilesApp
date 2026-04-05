// app/signup.js
// ─────────────────────────────────────────────────────────────────────────────
// SIGN UP / CREATE ACCOUNT SCREEN
// Converted from: Miles - Sign Up HTML
//
// Route:      /signup
// Back:       router.back()            — returns to login
// On submit:  router.push('/verify')   — goes to OTP verification
// Sign in:    router.back()            — login is the previous screen
//
// Sections:
//   1. Fixed header — back arrow + Miles wordmark
//   2. Background blobs (top-left indigo, mid-right lime)
//   3. "Create Account" title + subtitle
//   4. White-card form:
//        Full Name input
//        Phone Number input
//        Terms & Privacy checkbox
//        "Verify Phone Number" CTA
//   5. Footer — sign in link
//   6. Decorative "KINETIC" watermark (very faint)
//   7. Bottom gradient line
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

export default function SignupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);

  const isValid =
    name.trim().length > 1 &&
    email.includes("@") &&
    email.includes(".") &&
    phone.trim().length > 6 &&
    agreed;

  const handleSubmit = () => {
    if (!isValid) return;
    router.push({ pathname: "/verify", params: { phone, email, name } });
  };

  return (
    <View style={styles.screen}>
      {/* ── Background blobs ── */}
      <View style={styles.blobTopLeft} pointerEvents="none" />
      <View style={styles.blobMidRight} pointerEvents="none" />

      {/* ── Fixed header ── */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Miles</Text>
        {/* Spacer */}
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: 8,
              paddingBottom: insets.bottom + 40,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Title ── */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>
              Create <Text style={{ color: colors.primary }}>Account</Text>
            </Text>
            <Text style={styles.subtitle}>
              Experience the next generation of electric mobility.
            </Text>
          </View>

          {/* ── Form card ── */}
          <View style={styles.formCard}>
            {/* Full Name */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Full Name</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="person"
                  size={20}
                  color={name.length > 0 ? colors.primary : colors.outline}
                  style={styles.inputLeadIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Nikola Tesla"
                  placeholderTextColor={"rgba(109,117,140,0.5)"}
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Email Address */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email Address</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="alternate-email"
                  size={20}
                  color={email.length > 0 ? colors.primary : colors.outline}
                  style={styles.inputLeadIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="nikola@tesla.com"
                  placeholderTextColor={"rgba(109,117,140,0.5)"}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Phone Number */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Phone Number</Text>
              <View style={styles.inputRow}>
                <MaterialIcons
                  name="phone-iphone"
                  size={20}
                  color={phone.length > 0 ? colors.primary : colors.outline}
                  style={styles.inputLeadIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="+1 (555) 000-0000"
                  placeholderTextColor={"rgba(109,117,140,0.5)"}
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                />
              </View>
            </View>

            {/* Terms & Privacy */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreed((v) => !v)}
              activeOpacity={0.8}
            >
              {/* Custom checkbox */}
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && (
                  <MaterialIcons
                    name="check"
                    size={13}
                    color={colors.onSecondary}
                  />
                )}
              </View>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>. I
                understand my data is encrypted and handled securely.
              </Text>
            </TouchableOpacity>

            {/* CTA button */}
            <TouchableOpacity
              style={[styles.ctaBtn, !isValid && styles.ctaBtnDisabled]}
              activeOpacity={0.85}
              onPress={handleSubmit}
              disabled={!isValid}
            >
              <Text style={styles.ctaBtnText}>Verify Phone Number</Text>
              <MaterialIcons
                name="arrow-forward"
                size={20}
                color={colors.onSecondary}
              />
            </TouchableOpacity>
          </View>

          {/* ── Footer link ── */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already part of the network?</Text>
            <TouchableOpacity onPress={() => router.back()} activeOpacity={0.7}>
              <Text style={styles.footerLink}> Sign In</Text>
            </TouchableOpacity>
          </View>

          {/* ── "KINETIC" watermark — very faint decoration ── */}
          <Text style={styles.watermark} pointerEvents="none">
            KINETIC
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ── Bottom gradient line ── */}
      <LinearGradient
        colors={["transparent", `${colors.primary}66`, "transparent"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.bottomLine, { bottom: insets.bottom }]}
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
  blobTopLeft: {
    position: "absolute",
    top: -80,
    left: -80,
    width: 340,
    height: 340,
    borderRadius: 999,
    backgroundColor: "rgba(163,166,255,0.10)",
  },
  blobMidRight: {
    position: "absolute",
    top: "40%",
    right: -140,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: "rgba(206,238,147,0.05)",
  },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: "rgba(15,8,42,0.8)",
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 20,
    color: colors.primary,
    letterSpacing: -0.5,
  },

  // ── Scroll ─────────────────────────────────────────────────────────────────
  scroll: {
    paddingHorizontal: 24,
    gap: 28,
  },

  // ── Title ──────────────────────────────────────────────────────────────────
  titleSection: {
    gap: 8,
  },
  title: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 36,
    color: colors.onSurface,
    letterSpacing: -1,
    lineHeight: 42,
  },
  subtitle: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.onSurfaceVariant,
    lineHeight: 22,
  },

  // ── Form card ──────────────────────────────────────────────────────────────
  formCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 28,
    padding: 28,
    gap: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 999,
    paddingHorizontal: 20,
    height: 56,
    // Recessed inset shadow (iOS only)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
  inputLeadIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.onSurface,
  },

  // ── Terms ──────────────────────────────────────────────────────────────────
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainerLowest,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  checkboxChecked: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  termsText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
    flex: 1,
  },
  termsLink: {
    color: colors.primaryFixed,
  },

  // ── CTA button ─────────────────────────────────────────────────────────────
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 60,
    backgroundColor: colors.secondary,
    borderRadius: 999,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 6,
  },
  ctaBtnDisabled: {
    opacity: 0.45,
  },
  ctaBtnText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.onSecondary,
  },

  // ── Footer ─────────────────────────────────────────────────────────────────
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
  footerLink: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.primary,
    marginLeft: 4,
  },

  // ── Watermark ──────────────────────────────────────────────────────────────
  watermark: {
    fontFamily: fonts.headlineBlack,
    fontSize: 72,
    color: colors.onSurface,
    opacity: 0.03,
    letterSpacing: -2,
    alignSelf: "flex-start",
    pointerEvents: "none",
    userSelect: "none",
  },

  // ── Bottom line ────────────────────────────────────────────────────────────
  bottomLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
  },
});
