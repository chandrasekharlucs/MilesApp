// app/signup.js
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
import FeedbackModal from "../components/FeedbackModal"; // 👈 NEW
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

export default function ProfileCompletionScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalConfig, setModalConfig] = useState(null); // 👈 NEW

  useEffect(() => {
    if (!user) router.replace("/login");
  }, [user, router]);

  const isEmailValid =
    email.trim().length === 0 ||
    (email.includes("@") && email.trim().endsWith(".com")) ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const isValid = name.trim().length > 1 && isEmailValid && agreed && !!user;

  const handleSave = async () => {
    if (!isValid || saving) return;
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        ...(email.trim() ? { email: email.trim() } : {}),
      });
      router.replace({ pathname: "/(tabs)", params: { firstGlance: "true" } });
    } catch (err) {
      setModalConfig({
        type: "error",
        title: "Save Failed",
        message: "Could not save your profile. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      {modalConfig && (
        <FeedbackModal
          visible={!!modalConfig}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          onClose={() => setModalConfig(null)}
        />
      )}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: insets.top + 32,
              paddingBottom: insets.bottom + 40,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Almost there</Text>
          <Text style={styles.subtitle}>
            Just a few more details to finish setting up your account.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>PHONE NUMBER</Text>
            <View style={[styles.inputWrapper, styles.inputDisabled]}>
              <Text style={styles.inputDisabledText}>
                {user?.phone || "+91 00000 00000"}
              </Text>
              <MaterialIcons
                name="lock"
                size={16}
                color={colors.textTertiary}
              />
            </View>

            <Text style={styles.label}>FULL NAME</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="Your full name"
                placeholderTextColor={colors.textTertiary}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoFocus
              />
            </View>

            <Text style={styles.label}>EMAIL (OPTIONAL)</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor={colors.textTertiary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {!isEmailValid && (
              <Text style={styles.errorText}>
                Please enter a valid email address.
              </Text>
            )}

            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreed((v) => !v)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
                {agreed && (
                  <MaterialIcons
                    name="check"
                    size={14}
                    color={colors.accentText}
                  />
                )}
              </View>
              <Text style={styles.termsText}>
                I agree to the{" "}
                <Text style={styles.termsLink}>Terms of Service</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>.
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.primaryBtn,
                (!isValid || saving) && { opacity: 0.4 },
              ]}
              onPress={handleSave}
              disabled={!isValid || saving}
              activeOpacity={0.9}
            >
              {saving ? (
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 24, gap: 8 },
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
      lineHeight: 20,
      marginBottom: 20,
    },
    form: { gap: 8 },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
      marginLeft: 4,
      marginTop: 12,
    },
    inputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 16,
      height: 52,
      borderWidth: 1,
      borderColor: colors.border,
    },
    input: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textPrimary,
    },
    inputDisabled: {
      backgroundColor: colors.surfaceElevated,
      borderColor: colors.borderLight,
    },
    inputDisabledText: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textSecondary,
    },
    errorText: {
      color: colors.warning,
      fontSize: 12,
      marginLeft: 4,
      marginTop: 4,
    },
    termsRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      marginTop: 20,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      marginTop: 1,
    },
    checkboxChecked: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    termsText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
    },
    termsLink: { color: colors.accent, fontFamily: fonts.bodyMedium },
    primaryBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      marginTop: 20,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
  });
