// app/login.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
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
import BrandMark from "../components/BrandMark";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

const PHONE_DIGITS = 10;

// 9876543210 -> "98765 43210". Only used for display; the store always gets
// the raw digits.
const formatPhone = (digits) =>
  digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;

// Autofill and paste can hand us "+91 98765 43210" or "919876543210". Keep the
// last 10 digits so the country code (and any leading 0) is dropped instead of
// the real digits off the end — slice(0, 10) kept "91" and ate two digits.
const toNationalDigits = (text) => {
  const digits = text.replace(/\D/g, "");
  return digits.length > PHONE_DIGITS ? digits.slice(-PHONE_DIGITS) : digits;
};

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [phone, setPhone] = useState("");
  const [focused, setFocused] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);

  const sendOtp = useAuthStore((s) => s.sendOtp);
  const otpSending = useAuthStore((s) => s.otpSending);
  const authError = useAuthStore((s) => s.error);

  const digits = phone;
  const displayPhone = formatPhone(digits);
  const isComplete = digits.length === PHONE_DIGITS;

  useEffect(() => {
    useAuthStore.setState({
      user: null,
      pendingUser: null,
      error: null,
      verifying: false,
      otpSending: false,
    });
  }, []);

  const handlePhoneChange = (text) => {
    setPhone(toNationalDigits(text));
  };

  const handleSendOtp = async () => {
    if (!isComplete || otpSending) return;
    try {
      await sendOtp(digits);
      router.push({
        pathname: "/verify",
        params: { phone: `+91 ${displayPhone}` },
      });
    } catch {
      setModalConfig({
        type: "error",
        title: "Failed to send OTP",
        message: "Please check your number and try again.",
      });
    }
  };

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 48, paddingBottom: insets.bottom + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <BrandMark size={68} />
            <Text style={styles.brandName}>Miles</Text>
            <Text style={styles.brandTag}>
              Charge anywhere. Drive everywhere.
            </Text>
          </View>

          <View style={styles.form}>
            <View style={styles.formHead}>
              <Text style={styles.fieldLabel}>MOBILE NUMBER</Text>
              <View style={styles.countryPill}>
                <Text style={styles.countryText}>India · +91</Text>
              </View>
            </View>

            <View
              style={[
                styles.inputWrapper,
                focused && styles.inputWrapperFocused,
                isComplete && styles.inputWrapperDone,
              ]}
            >
              <Text
                style={[
                  styles.dialCode,
                  isComplete && { color: colors.accent },
                ]}
              >
                +91
              </Text>
              <View
                style={[
                  styles.divider,
                  isComplete && { backgroundColor: colors.accentBorder },
                ]}
              />
              <TextInput
                style={styles.input}
                placeholder="00000 00000"
                placeholderTextColor={colors.textTertiary}
                value={displayPhone}
                onChangeText={handlePhoneChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                returnKeyType="done"
                onSubmitEditing={handleSendOtp}
                selectionColor={colors.accent}
                cursorColor={colors.accent}
                autoFocus
              />
              {isComplete ? (
                <MaterialIcons
                  name="check-circle"
                  size={20}
                  color={colors.accent}
                />
              ) : null}
            </View>

            <View style={styles.hintRow}>
              <MaterialIcons
                name="lock-outline"
                size={14}
                color={colors.textTertiary}
              />
              <Text style={styles.hintText}>
                We&apos;ll text you a 4-digit code to confirm it&apos;s you.
              </Text>
            </View>

            {!!authError && <Text style={styles.errorText}>{authError}</Text>}

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                !isComplete && styles.primaryBtnDisabled,
              ]}
              activeOpacity={0.9}
              onPress={handleSendOtp}
              disabled={!isComplete || otpSending}
            >
              {otpSending ? (
                <ActivityIndicator size="small" color={colors.accentText} />
              ) : (
                <>
                  <Text
                    style={[
                      styles.primaryBtnText,
                      !isComplete && styles.primaryBtnTextDisabled,
                    ]}
                  >
                    Continue
                  </Text>
                  <MaterialIcons
                    name="arrow-forward"
                    size={18}
                    color={isComplete ? colors.accentText : colors.textTertiary}
                  />
                </>
              )}
            </TouchableOpacity>
          </View>

          <Text style={styles.helperText}>
            By continuing, you agree to our{" "}
            <Text style={styles.helperLink}>Terms of Service</Text> and{" "}
            <Text style={styles.helperLink}>Privacy Policy</Text>.
          </Text>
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
    scroll: {
      flexGrow: 1,
      paddingHorizontal: 24,
      // justifyContent: "space-between",
      gap: 32,
    },
    brand: { alignItems: "center", gap: 8 },
    brandName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 40,
      color: colors.textPrimary,
      letterSpacing: -1.5,
      marginTop: 6,
    },
    brandTag: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
    },
    form: { gap: 16 },
    formHead: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      marginLeft: 4,
    },
    fieldLabel: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
    },
    countryPill: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    countryText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textSecondary,
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      borderRadius: 18,
      paddingHorizontal: 18,
      height: 60,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputWrapperFocused: {
      borderColor: colors.accent,
      backgroundColor: colors.surfaceElevated,
    },
    inputWrapperDone: {
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentMuted,
    },
    dialCode: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textSecondary,
    },
    divider: {
      width: 1,
      height: 22,
      backgroundColor: colors.border,
    },
    input: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 17,
      letterSpacing: 0.5,
      color: colors.textPrimary,
    },
    hintRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginLeft: 4,
      marginTop: -4,
    },
    hintText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 12,
      lineHeight: 17,
      color: colors.textTertiary,
    },
    errorText: {
      color: colors.error,
      fontFamily: fonts.body,
      fontSize: 12,
      marginLeft: 4,
    },
    primaryBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 58,
      borderRadius: 18,
      backgroundColor: colors.accent,
      marginTop: 4,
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
    helperText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      textAlign: "center",
      lineHeight: 18,
      paddingHorizontal: 8,
    },
    helperLink: { color: colors.accent, fontFamily: fonts.bodyMedium },
  });
