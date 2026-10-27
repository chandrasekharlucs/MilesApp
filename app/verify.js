// app/verify.js
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

const OTP_LENGTH = 4;
const RESEND_TIMEOUT = 30;

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { phone } = useLocalSearchParams();

  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(""));
  const inputs = useRef(Array(OTP_LENGTH).fill(null));
  const [countdown, setCountdown] = useState(RESEND_TIMEOUT);

  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const verifying = useAuthStore((s) => s.verifying);
  const error = useAuthStore((s) => s.error);
  const user = useAuthStore((s) => s.user);
  const pendingPhone = useAuthStore((s) => s.pendingUser?.phone);

  useEffect(() => {
    if (user) router.replace("/(tabs)");
  }, [user]);

  useEffect(() => {
    if (countdown === 0) return;
    const timer = setInterval(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = (text, index) => {
    const digit = text.replace(/[^0-9]/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputs.current[index - 1]?.focus();
    }
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setDigits(Array(OTP_LENGTH).fill(""));
    inputs.current[0]?.focus();
    setCountdown(RESEND_TIMEOUT);

    try {
      await sendOtp(pendingPhone || String(phone));
      Alert.alert("Success", "A new OTP has been sent to your phone.");
    } catch {
      Alert.alert("Error", "Failed to resend OTP. Please try again.");
    }
  };

  const handleVerify = () => {
    const otp = digits.join("");
    if (otp.length < OTP_LENGTH) return;
    verifyOtp(otp);
  };

  const isComplete = digits.every((d) => d !== "");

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
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Verify your number</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to{" "}
              <Text style={styles.phoneText}>{phone || "+91 00000 00000"}</Text>
            </Text>
          </View>

          <View style={styles.otpRow}>
            {digits.map((digit, i) => (
              <TextInput
                key={i}
                ref={(el) => (inputs.current[i] = el)}
                style={[styles.otpBox, digit && styles.otpBoxFilled]}
                value={digit}
                onChangeText={(text) => handleChange(text, i)}
                onKeyPress={(e) => handleKeyPress(e, i)}
                keyboardType="number-pad"
                maxLength={1}
                selectTextOnFocus
                autoFocus={i === 0}
              />
            ))}
          </View>

          {!!error && <Text style={styles.errorText}>{error}</Text>}

          <TouchableOpacity
            style={[styles.resendBtn, countdown > 0 && { opacity: 0.5 }]}
            onPress={handleResend}
            activeOpacity={0.7}
            disabled={countdown > 0}
          >
            <MaterialIcons
              name="replay"
              size={16}
              color={countdown > 0 ? colors.textTertiary : colors.textSecondary}
            />
            <Text
              style={[
                styles.resendText,
                countdown > 0 && { color: colors.textTertiary },
              ]}
            >
              {countdown > 0 ? `Resend code in ${countdown}s` : "Resend code"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.primaryBtn,
              (!isComplete || verifying) && { opacity: 0.4 },
            ]}
            onPress={handleVerify}
            disabled={!isComplete || verifying}
            activeOpacity={0.9}
          >
            {verifying ? (
              <ActivityIndicator size="small" color={colors.accentText} />
            ) : (
              <Text style={styles.primaryBtnText}>Verify & continue</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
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
    scroll: { paddingHorizontal: 24, paddingTop: 24, gap: 32 },
    titleBlock: { gap: 8 },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 28,
      color: colors.textPrimary,
      letterSpacing: -1,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textSecondary,
      lineHeight: 22,
    },
    phoneText: { fontFamily: fonts.bodySemiBold, color: colors.accent },
    otpRow: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
    otpBox: {
      flex: 1,
      height: 58,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      textAlign: "center",
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textPrimary,
    },
    otpBoxFilled: {
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentMuted,
    },
    errorText: { color: colors.warning, fontSize: 12, textAlign: "center" },
    resendBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    resendText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textSecondary,
    },
    primaryBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
  });
