// app/verify.js

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";

import {
  ActivityIndicator,
  Animated,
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

import BrandMark from "../components/BrandMark";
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

// "919876543210" / "9876543210" / "+91 98765 43210" -> "+91 98765 43210"
function prettyPhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  const national = digits.length > 10 ? digits.slice(-10) : digits;

  if (national.length !== 10) return raw || "+91 00000 00000";
  return `+91 ${national.slice(0, 5)} ${national.slice(5)}`;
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
  const [caret] = useState(() => new Animated.Value(1));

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

  // Blinking caret for the active OTP cell (the real input is invisible).
  useEffect(() => {
    if (!focused) {
      caret.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(caret, {
          toValue: 0,
          duration: 520,
          useNativeDriver: true,
        }),
        Animated.timing(caret, {
          toValue: 1,
          duration: 520,
          useNativeDriver: true,
        }),
      ]),
    );

    loop.start();
    return () => loop.stop();
  }, [focused, caret]);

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

    // The store subscription above is the single place that routes after auth
    // (it also covers the MSG91 auto-read path). Routing here as well would
    // replace the same route twice and flash a blank frame between screens.
    await verifyOtp(otp);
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

        <BrandMark size={34} glow={false} />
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
            <View style={styles.stepRow}>
              <View style={styles.stepBar} />
              <Text style={styles.stepText}>
                VERIFY · STEP 2 OF 2
              </Text>
            </View>

            <Text style={styles.title}>Check your messages</Text>

            <Text style={styles.subtitle}>
              Enter the {OTP_LENGTH}-digit code we sent to
            </Text>

            <View style={styles.phonePill}>
              <MaterialIcons
                name="smartphone"
                size={16}
                color={colors.accent}
              />
              <Text style={styles.phoneText}>
                {prettyPhone(phone || pendingPhone)}
              </Text>
              <Pressable
                hitSlop={8}
                onPress={() => {
                  Keyboard.dismiss();
                  router.back();
                }}
              >
                <Text style={styles.changeText}>Change</Text>
              </Pressable>
            </View>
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
              pointerEvents="none"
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
                    {digit ? (
                      <Text style={styles.otpDigit}>{digit}</Text>
                    ) : isActive ? (
                      <Animated.View
                        style={[styles.caret, { opacity: caret }]}
                      />
                    ) : null}
                  </View>
                );
              })}
            </Pressable>
          </View>

          {/* Error */}
          {!!error && <Text style={styles.errorText}>{error}</Text>}

          {/* Resend OTP */}
          <View style={styles.resendRow}>
            <Text style={styles.resendLabel}>Didn&apos;t get the code?</Text>

            <TouchableOpacity
              style={styles.resendBtn}
              onPress={handleResend}
              activeOpacity={0.7}
              disabled={countdown > 0}
            >
              <MaterialIcons
                name={countdown > 0 ? "timer" : "replay"}
                size={14}
                color={countdown > 0 ? colors.textTertiary : colors.accent}
              />
              <Text
                style={[
                  styles.resendText,
                  countdown > 0 && { color: colors.textTertiary },
                ]}
              >
                {countdown > 0 ? `Resend in ${countdown}s` : "Resend"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Verify Button */}
          <TouchableOpacity
            style={[
              styles.primaryBtn,
              (!isComplete || verifying) && styles.primaryBtnDisabled,
            ]}
            onPress={handleVerify}
            disabled={!isComplete || verifying}
            activeOpacity={0.9}
          >
            {verifying ? (
              <ActivityIndicator size="small" color={colors.accentText} />
            ) : (
              <Text
                style={[
                  styles.primaryBtnText,
                  (!isComplete || verifying) && styles.primaryBtnTextDisabled,
                ]}
              >
                Verify &amp; continue
              </Text>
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
      justifyContent: "space-between",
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
      paddingTop: 16,
      gap: 28,
    },

    titleBlock: {
      gap: 8,
    },

    stepRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 2,
    },

    stepBar: {
      width: 20,
      height: 2.5,
      borderRadius: 2,
      backgroundColor: colors.accent,
    },

    stepText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 10.5,
      letterSpacing: 1.5,
      color: colors.accent,
    },

    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 30,
      color: colors.textPrimary,
      letterSpacing: -1.2,
    },

    subtitle: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },

    phonePill: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 8,
      paddingVertical: 9,
      paddingHorizontal: 13,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 2,
    },

    phoneText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      letterSpacing: 0.2,
      color: colors.textPrimary,
    },

    changeText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 12,
      color: colors.accent,
      marginLeft: 4,
    },

    otpWrapper: {
      position: "relative",
      marginTop: 2,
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
      gap: 12,
    },

    otpBox: {
      flex: 1,
      height: 68,
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },

    otpBoxFilled: {
      borderColor: colors.accentBorder,
      backgroundColor: colors.surfaceElevated,
    },

    otpBoxActive: {
      borderColor: colors.accent,
      backgroundColor: colors.accentMuted,
    },

    otpDigit: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 26,
      color: colors.textPrimary,
    },

    caret: {
      width: 2,
      height: 26,
      borderRadius: 1,
      backgroundColor: colors.accent,
    },

    errorText: {
      color: colors.error,
      fontFamily: fonts.body,
      fontSize: 12,
      textAlign: "center",
    },

    resendRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 2,
    },

    resendLabel: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textTertiary,
    },

    resendBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 9,
      paddingHorizontal: 14,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },

    resendText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12.5,
      color: colors.textSecondary,
    },

    primaryBtn: {
      height: 58,
      borderRadius: 18,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },

    primaryBtnDisabled: {
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
    },

    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },

    primaryBtnTextDisabled: {
      color: colors.textTertiary,
    },
  });
