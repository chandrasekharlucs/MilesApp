// app/verify.js

import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Keyboard,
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

import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

const OTP_LENGTH = 4;
const RESEND_TIMEOUT = 30;

// InteractionManager was removed from react-native core. Schedule non-critical
// work during idle time instead, falling back to a macrotask where the runtime
// (e.g. older browsers) lacks requestIdleCallback.
function scheduleWhenIdle(callback) {
  if (typeof requestIdleCallback === "function") {
    return {
      type: "idle",
      handle: requestIdleCallback(callback, { timeout: 1000 }),
    };
  }

  return { type: "timeout", handle: setTimeout(callback, 0) };
}

function cancelScheduledTask(task) {
  if (!task) return;

  if (task.type === "idle") {
    cancelIdleCallback(task.handle);
  } else {
    clearTimeout(task.handle);
  }
}

function routeAfterAuth(user, router) {
  const hasName = !!(user?.name && user.name.trim());

  if (hasName) {
    router.replace({
      pathname: "/(tabs)",
      params: { firstGlance: "true" },
    });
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
  const [focused, setFocused] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);

  const hiddenRef = useRef(null);
  const focusTimer = useRef(null);
  const focusRetryTimer = useRef(null);
  const isMounted = useRef(true);

  // Zustand
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const sendOtp = useAuthStore((s) => s.sendOtp);
  const verifying = useAuthStore((s) => s.verifying);
  const error = useAuthStore((s) => s.error);
  const pendingPhone = useAuthStore((s) => s.pendingUser?.phone);

  // Navigate after successful authentication
  useEffect(() => {
    const unsub = useAuthStore.subscribe((state, prevState) => {
      if (!prevState.user && state.user) {
        routeAfterAuth(state.user, router);
      }
    });

    return unsub;
  }, [router]);

  // Countdown timer
  useEffect(() => {
    if (countdown === 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // Keyboard listeners and automatic keyboard opening
  useEffect(() => {
    isMounted.current = true;

    const showListener = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });

    const hideListener = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    const task = scheduleWhenIdle(() => {
      focusTimer.current = setTimeout(() => {
        hiddenRef.current?.focus();
      }, 400);
    });

    return () => {
      isMounted.current = false;

      cancelScheduledTask(task);

      clearTimeout(focusTimer.current);
      clearTimeout(focusRetryTimer.current);

      showListener.remove();
      hideListener.remove();
    };
  }, []);

  // Clean and update OTP
  const handleChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, "").slice(0, OTP_LENGTH);
    setOtp(cleaned);
  };

  // Focus OTP input
  const focusOtpInput = () => {
    clearTimeout(focusRetryTimer.current);

    if (keyboardVisible) {
      hiddenRef.current?.focus();
      return;
    }

    // Android can retain TextInput focus after keyboard dismissal.
    // Blur and focus again to request the keyboard.
    hiddenRef.current?.blur();

    focusRetryTimer.current = setTimeout(() => {
      hiddenRef.current?.focus();
    }, 120);
  };

  // Resend OTP
  const handleResend = async () => {
    if (countdown > 0) return;

    setOtp("");
    setCountdown(RESEND_TIMEOUT);

    focusOtpInput();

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

  // Verify OTP
  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH || verifying) return;

    Keyboard.dismiss();

    const success = await verifyOtp(otp);

    if (success) {
      const user = useAuthStore.getState().user;
      routeAfterAuth(user, router);
    }
  };

  const isComplete = otp.length === OTP_LENGTH;

  const digits = Array.from(
    { length: OTP_LENGTH },
    (_, index) => otp[index] || "",
  );

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => {
            Keyboard.dismiss();
            router.back();
          }}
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
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}
        >
          {/* Title */}
          <View style={styles.titleBlock}>
            <Text style={styles.title}>Verify your number</Text>

            <Text style={styles.subtitle}>
              Enter the {OTP_LENGTH}-digit code sent to{" "}
              <Text style={styles.phoneText}>
                {phone || pendingPhone || "+91 00000 00000"}
              </Text>
            </Text>
          </View>

          {/* OTP input + boxes. The input must be laid out on screen at a real
              size for Android autofill / iOS QuickType to attach to it. A 1x1
              or off-screen input loses the OTP suggestion. */}
          <View style={styles.otpWrapper}>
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
              autoComplete="one-time-code"
              importantForAutofill="yes"
              autoCorrect={false}
              autoCapitalize="none"
              caretHidden
              contextMenuHidden
              selectTextOnFocus={false}
            />

            <Pressable style={styles.otpRow} onPress={focusOtpInput}>
              {digits.map((digit, index) => {
                const isActive =
                  focused && index === Math.min(otp.length, OTP_LENGTH - 1);

                return (
                  <View
                    key={index}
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
          </View>

          {/* Error */}
          {!!error && <Text style={styles.errorText}>{error}</Text>}

          {/* Resend OTP */}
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
                countdown > 0 && {
                  color: colors.textTertiary,
                },
              ]}
            >
              {countdown > 0 ? `Resend code in ${countdown}s` : "Resend code"}
            </Text>
          </TouchableOpacity>

          {/* Verify Button */}
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              (!isComplete || verifying) && {
                opacity: 0.4,
              },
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

      {/* Feedback Modal */}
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
    screen: {
      flex: 1,
      backgroundColor: colors.background,
    },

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

    scroll: {
      paddingHorizontal: 24,
      paddingTop: 24,
      gap: 32,
    },

    titleBlock: {
      gap: 8,
    },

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

    phoneText: {
      fontFamily: fonts.bodySemiBold,
      color: colors.accent,
    },

    otpWrapper: {
      position: "relative",
    },

    hiddenInput: {
      position: "absolute",
      width: "100%",
      height: "100%",
      opacity: 0,
      left: 0,
      top: 0,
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

    errorText: {
      color: colors.warning,
      fontSize: 12,
      textAlign: "center",
    },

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
