// app/login.js
import { MaterialIcons } from "@expo/vector-icons";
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
import FeedbackModal from "../components/FeedbackModal"; // 👈 NEW
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [phone, setPhone] = useState("");
  const [modalConfig, setModalConfig] = useState(null); // 👈 NEW

  const sendOtp = useAuthStore((s) => s.sendOtp);
  const otpSending = useAuthStore((s) => s.otpSending);
  const authError = useAuthStore((s) => s.error);

  useEffect(() => {
    useAuthStore.setState({
      user: null,
      pendingUser: null,
      error: null,
      verifying: false,
      otpSending: false,
    });
  }, []);

  const handleSendOtp = async () => {
    const cleanPhone = phone.trim();
    if (cleanPhone.length < 10) return;
    try {
      await sendOtp(cleanPhone);
      router.push({ pathname: "/verify", params: { phone: cleanPhone } });
    } catch (error) {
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
            { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brand}>
            <View style={styles.logoMark}>
              <MaterialIcons name="bolt" size={32} color={colors.accent} />
            </View>
            <Text style={styles.brandName}>Miles</Text>
            <Text style={styles.brandTag}>
              Charge anywhere. Drive everywhere.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.fieldLabel}>PHONE NUMBER</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons
                name="smartphone"
                size={20}
                color={phone.length > 0 ? colors.accent : colors.textTertiary}
              />
              <TextInput
                style={styles.input}
                placeholder="+91 00000 00000"
                placeholderTextColor={colors.textTertiary}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                returnKeyType="done"
                onSubmitEditing={handleSendOtp}
                autoFocus
                textContentType="telephoneNumber"
                autoComplete="tel"
              />
            </View>

            {!!authError && <Text style={styles.errorText}>{authError}</Text>}

            <TouchableOpacity
              style={[styles.primaryBtn, otpSending && { opacity: 0.5 }]}
              activeOpacity={0.9}
              onPress={handleSendOtp}
              disabled={otpSending}
            >
              {otpSending ? (
                <ActivityIndicator size="small" color={colors.accentText} />
              ) : (
                <>
                  <Text style={styles.primaryBtnText}>Continue</Text>
                  <MaterialIcons
                    name="arrow-forward"
                    size={18}
                    color={colors.accentText}
                  />
                </>
              )}
            </TouchableOpacity>

            <Text style={styles.helperText}>
              By continuing, you agree to our{" "}
              <Text style={styles.helperLink}>Terms of Service</Text> and{" "}
              <Text style={styles.helperLink}>Privacy Policy</Text>.
            </Text>
          </View>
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
      justifyContent: "flex-start",
      gap: 32,
    },
    brand: { alignItems: "center", gap: 10, marginTop: 20 },
    logoMark: {
      width: 64,
      height: 64,
      borderRadius: 20,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    brandName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 40,
      color: colors.textPrimary,
      letterSpacing: -1.5,
    },
    brandTag: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
    },
    form: { gap: 16 },
    fieldLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
      marginLeft: 4,
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      borderRadius: 16,
      paddingHorizontal: 18,
      height: 56,
      borderWidth: 1,
      borderColor: colors.border,
    },
    input: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 16,
      color: colors.textPrimary,
    },
    errorText: {
      color: colors.warning,
      fontSize: 12,
      marginLeft: 4,
      marginTop: -8,
    },
    primaryBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      marginTop: 4,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
    helperText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      textAlign: "center",
      lineHeight: 18,
      marginTop: 12,
      paddingHorizontal: 8,
    },
    helperLink: { color: colors.accent, fontFamily: fonts.bodyMedium },
  });
