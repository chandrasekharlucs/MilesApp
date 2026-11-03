// app/verify.js
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import FeedbackModal from "../components/FeedbackModal"; // 👈 NEW
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

const OTP_LENGTH = 4;
const RESEND_TIMEOUT = 30;

function routeAfterAuth(user, router) {
  const hasName = !!(user?.name && user.name.trim());
  if (hasName) {
    router.replace({ pathname: "/(tabs)", params: { firstGlance: "true" } });
  } else {
    router.replace("/signup");
  }
}

export default function VerifyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { phone } = useLocalSearchParams();

  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(RESEND_TIMEOUT);
  const hiddenRef = useRef(null);
  const [focused, setFocused] = useState(false);
  const [modalConfig, setModalConfig] = useState(null); // 👈 NEW

  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const verifying = useAuthStore((s) => s.verifying);
  const error = useAuthStore((s) => s.error);
  const pendingPhone = useAuthStore((s) => s.pendingUser?.phone);

  useEffect(() => {
    const unsub = useAuthStore.subscribe((state, prevState) => {
      if (!prevState.user && state.user) {
        routeAfterAuth(state.user, router);
      }
    });
    return unsub;
  }, [router]);

  useEffect(() => {
    if (countdown === 0) return;
    const timer = setInterval(() => setCountdown((p) => p - 1), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  useEffect(() => {
    const t = setTimeout(() => hiddenRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  const handleChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, OTP_LENGTH);
    setOtp(cleaned);
  };

  const handleResend = async () => {
    if (countdown > 0) return;
    setOtp("");
    hiddenRef.current?.focus();
    setCountdown(RESEND_TIMEOUT);
    try {
      await sendOtp(pendingPhone || String(phone));
      setModalConfig({
        type: "success",
        title: "OTP Sent!",
        message: "A new code has been sent to your phone.",
      });
    } catch {
      setModalConfig({
        type: "error",
        title: "Resend Failed",
        message: "Failed to resend OTP. Please try again.",
      });
    }
  };

  const handleVerify = async () => {
    if (otp.length < OTP_LENGTH) return;
    const success = await verifyOtp(otp);
    if (success) {
      const user = useAuthStore.getState().user;
      routeAfterAuth(user, router);
    }
  };

  const isComplete = otp.length === OTP_LENGTH;
  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => otp[i] || "");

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
              Enter the {OTP_LENGTH}-digit code sent to{" "}
              <Text style={styles.phoneText}>
                {phone || pendingPhone || "+91 00000 00000"}
              </Text>
            </Text>
          </View>

          <TextInput
            ref={hiddenRef}
            style={styles.hiddenInput}
            value={otp}
            onChangeText={handleChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            autoCorrect={false}
            caretHidden
          />

          <Pressable
            style={styles.otpRow}
            onPress={() => hiddenRef.current?.focus()}
          >
            {digits.map((digit, i) => {
              const isActive =
                focused && i === Math.min(otp.length, OTP_LENGTH - 1);
              return (
                <View
                  key={i}
                  style={[
                    styles.otpBox,
                    digit && styles.otpBoxFilled,
                    isActive && !digit && styles.otpBoxActive,
                  ]}
                >
                  <Text style={styles.otpDigit}>{digit}</Text>
                </View>
              );
            })}
          </Pressable>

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

      {modalConfig && (
        <FeedbackModal
          visible={!!modalConfig}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          onClose={() => setModalConfig(null)}
        />
      )}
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
    hiddenInput: {
      position: "absolute",
      opacity: 0,
      width: 1,
      height: 1,
      top: 0,
      left: 0,
    },
    otpRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      gap: 8,
    },
    otpBox: {
      flex: 1,
      height: 58,
      backgroundColor: colors.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    otpBoxFilled: {
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentMuted,
    },
    otpBoxActive: {
      borderColor: colors.accent,
    },
    otpDigit: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textPrimary,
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
