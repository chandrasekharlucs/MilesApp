// app/login.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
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
import { useAuthStore } from "../store/authStore"; // Ensure you have this imported

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [email, setEmail] = useState("");

  // Zustand Auth Store
  const requestOtp = useAuthStore((s) => s.requestOtp);
  const otpSending = useAuthStore((s) => s.otpSending);
  const authError = useAuthStore((s) => s.error);

  const isValidEmail = email.includes("@") && email.includes(".");

  const handleSendOtp = async () => {
    if (!isValidEmail) return;
    try {
      await requestOtp(email.trim());
      router.push({ pathname: "/verify", params: { email: email.trim() } });
    } catch {
      // Error is handled by the store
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
          {/* Brand */}
          <View style={styles.brand}>
            <View style={styles.logoMark}>
              <MaterialIcons name="bolt" size={32} color={colors.accent} />
            </View>
            <Text style={styles.brandName}>Miles</Text>
            <Text style={styles.brandTag}>
              Charge anywhere. Drive everywhere.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
            <View style={styles.inputWrapper}>
              <MaterialIcons
                name="email"
                size={20}
                color={email.length > 0 ? colors.accent : colors.textTertiary}
              />
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleSendOtp}
                autoFocus
              />
            </View>

            {/* Error display from backend */}
            {!!authError && (
              <Text
                style={{
                  color: colors.warning,
                  fontSize: 12,
                  marginLeft: 4,
                  marginTop: -8,
                }}
              >
                {authError}
              </Text>
            )}

            <TouchableOpacity
              style={[styles.primaryBtn, otpSending && { opacity: 0.5 }]}
              activeOpacity={0.9}
              onPress={handleSendOtp}
              disabled={otpSending}
            >
              <Text style={styles.primaryBtnText}>
                {otpSending ? "Sending..." : "Continue"}
              </Text>
              <MaterialIcons
                name="arrow-forward"
                size={18}
                color={colors.accentText}
              />
            </TouchableOpacity>
          </View>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social */}
          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
              <MaterialIcons
                name="language"
                size={20}
                color={colors.textPrimary}
              />
              <Text style={styles.socialBtnText}>Google</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn} activeOpacity={0.8}>
              <MaterialIcons
                name="apple"
                size={20}
                color={colors.textPrimary}
              />
              <Text style={styles.socialBtnText}>Apple</Text>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to Miles?</Text>
            <TouchableOpacity
              onPress={() => router.push("/signup")}
              activeOpacity={0.7}
            >
              <Text style={styles.footerLink}> Create account</Text>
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
    scroll: {
      flexGrow: 1,
      paddingHorizontal: 24,
      justifyContent: "center",
      gap: 32,
    },

    brand: { alignItems: "center", gap: 10 },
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

    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
    dividerText: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
    },

    socialRow: { flexDirection: "row", gap: 12 },
    socialBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    socialBtnText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textPrimary,
    },

    footer: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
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
