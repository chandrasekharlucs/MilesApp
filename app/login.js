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

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [phone, setPhone] = useState("");

  const handleSendOtp = () => {
    if (phone.trim().length < 6) return;
    router.push({ pathname: "/verify", params: { phone } });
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
              />
            </View>

            <TouchableOpacity
              style={styles.primaryBtn}
              activeOpacity={0.9}
              onPress={handleSendOtp}
            >
              <Text style={styles.primaryBtnText}>Continue</Text>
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
