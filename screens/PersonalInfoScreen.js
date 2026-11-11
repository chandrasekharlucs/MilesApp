// src/screens/PersonalInfoScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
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

function memberSinceYear(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.getFullYear();
}

export default function PersonalInfoScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const [modalConfig, setModalConfig] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const isEmailValid =
    email.trim().length === 0 ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleSave = async () => {
    if (!name.trim()) {
      setModalConfig({
        type: "error",
        title: "Invalid Name",
        message: "Name cannot be empty.",
      });
      return;
    }
    if (!isEmailValid) {
      setModalConfig({
        type: "error",
        title: "Invalid Email",
        message: "Please enter a valid email address.",
      });
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        ...(email.trim() ? { email: email.trim() } : {}),
      });
      setModalConfig({
        type: "success",
        title: "Success",
        message: "Your profile has been updated.",
      });
    } catch {
      setModalConfig({
        type: "error",
        title: "Error",
        message: "Failed to update profile. Please try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const avatarLetter = name ? name.charAt(0).toUpperCase() : "U";
  const memberSince = memberSinceYear(user?.createdAt);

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
        <Text style={styles.headerTitle}>Personal info</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.avatarBlock}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarLetter}</Text>
          </View>
          <Text style={styles.avatarName}>{name || "User Name"}</Text>
          {!!memberSince && (
            <Text style={styles.avatarSub}>
              Miles member since {memberSince}
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Personal information</Text>
        <View style={styles.form}>
          <Text style={styles.label}>PHONE (PRIMARY)</Text>
          <View style={[styles.inputWrapper, styles.inputDisabled]}>
            <TextInput
              style={[styles.input, styles.inputDisabledText]}
              value={phone}
              editable={false}
              keyboardType="phone-pad"
            />
            <MaterialIcons name="lock" size={16} color={colors.textTertiary} />
          </View>
          <Text style={styles.helperText}>
            Phone number is tied to your account and cannot be changed.
          </Text>

          <Text style={styles.label}>FULL NAME</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="words"
            />
          </View>

          <Text style={styles.label}>EMAIL</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="you@example.com"
              placeholderTextColor={colors.textTertiary}
            />
          </View>
          <Text style={styles.helperText}>
            Used for receipts and account notifications.
          </Text>

          <TouchableOpacity
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
            activeOpacity={0.9}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color={colors.accentText} />
            ) : (
              <Text style={styles.saveBtnText}>Save changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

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
    headerTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },

    scroll: { paddingHorizontal: 20, gap: 16 },

    avatarBlock: { alignItems: "center", gap: 6, paddingVertical: 16 },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.tileGreen,
      borderWidth: 2,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 8,
    },
    avatarText: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 30,
      color: colors.accent,
    },
    avatarName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
    },
    avatarSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
    },

    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
      marginTop: 8,
    },

    form: { gap: 6 },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      marginLeft: 4,
      marginTop: 10,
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
    inputDisabledText: { color: colors.textSecondary },
    helperText: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      marginLeft: 4,
      marginTop: 2,
    },
    saveBtn: {
      height: 52,
      borderRadius: 14,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 16,
    },
    saveBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
  });
