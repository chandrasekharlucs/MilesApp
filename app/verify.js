// app/verify.js
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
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
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const params = useLocalSearchParams();

  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const requestOtp = useAuthStore((s) => s.requestOtp);
  const verifying = useAuthStore((s) => s.verifying);
  const otpSending = useAuthStore((s) => s.otpSending);
  const error = useAuthStore((s) => s.error);

  const [code, setCode] = useState("");
  const inputRef = useRef(null);

  // Changed from phone to email
  const email = String(params.email || "");
  const name = params.name ? String(params.name) : undefined;

  const handleVerify = async () => {
    if (code.length < 4) return;
    try {
      await verifyOtp({ email, code, name });
      router.replace("/(tabs)");
    } catch {
      // error is in store
    }
  };

  const handleResend = async () => {
    try {
      await requestOtp(email);
    } catch {}
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Enter OTP</Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit code to{"\n"}
            <Text style={styles.phone}>{email}</Text>
          </Text>

          <View style={styles.inputWrapper}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
              placeholder="••••••"
              placeholderTextColor={colors.textTertiary}
              onSubmitEditing={handleVerify}
            />
          </View>

          {!!error && (
            <View style={styles.errorBanner}>
              <MaterialIcons
                name="info-outline"
                size={14}
                color={colors.warning}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.primaryBtn,
              (verifying || code.length < 4) && { opacity: 0.5 },
            ]}
            onPress={handleVerify}
            disabled={verifying || code.length < 4}
            activeOpacity={0.9}
          >
            {verifying ? (
              <Text style={styles.primaryBtnText}>Verifying…</Text>
            ) : (
              <>
                <Text style={styles.primaryBtnText}>Verify</Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={18}
                  color={colors.accentText}
                />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Didn't get the code?</Text>
            <TouchableOpacity
              onPress={handleResend}
              activeOpacity={0.7}
              disabled={otpSending}
            >
              <Text style={styles.footerLink}>
                {" "}
                {otpSending ? "Sending…" : "Resend"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: { paddingHorizontal: 20, paddingBottom: 12 },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    scroll: {
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 40,
      gap: 16,
    },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 30,
      color: colors.textPrimary,
      letterSpacing: -1,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 22,
    },
    phone: { fontFamily: fonts.bodySemiBold, color: colors.textPrimary }, // keeping style name to avoid massive changes
    inputWrapper: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      height: 64,
      paddingHorizontal: 20,
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 8,
    },
    input: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: colors.textPrimary,
      letterSpacing: 8,
      textAlign: "center",
    },
    errorBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 10,
      borderRadius: 12,
      backgroundColor: "rgba(255,181,71,0.08)",
      borderWidth: 1,
      borderColor: "rgba(255,181,71,0.25)",
    },
    errorText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.warning,
    },
    primaryBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      marginTop: 8,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
    footer: {
      flexDirection: "row",
      justifyContent: "center",
      marginTop: 16,
    },
    footerText: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
    },
    footerLink: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accent,
    },
  });
