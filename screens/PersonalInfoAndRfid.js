// src/screens/PersonalInfoAndRfid.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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

export default function PersonalInfoAndRfid() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);

  // Local state for the form
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  // Pre-fill the form when the user data is loaded
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  const handleSave = async () => {
    if (!name.trim()) {
      return Alert.alert("Error", "Name cannot be empty.");
    }

    setSaving(true);
    try {
      // Call the backend API via Zustand store
      await updateProfile({ name, email });
      Alert.alert("Success", "Your profile has been updated successfully.");
    } catch (error) {
      Alert.alert("Error", "Failed to update profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Get the first letter of the name for the avatar
  const avatarLetter = name ? name.charAt(0).toUpperCase() : "U";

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
        <Text style={styles.headerTitle}>Personal info & RFID</Text>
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
        {/* Avatar + name */}
        <View style={styles.avatarBlock}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{avatarLetter}</Text>
          </View>
          <Text style={styles.avatarName}>{name || "User Name"}</Text>
          <Text style={styles.avatarSub}>Miles member since 2024</Text>
        </View>

        {/* Personal info */}
        <Text style={styles.sectionTitle}>Personal information</Text>
        <View style={styles.form}>
          {/* PHONE - Read Only (Primary) */}
          <Text style={styles.label}>PHONE (PRIMARY)</Text>
          <View style={[styles.inputWrapper, { opacity: 0.7 }]}>
            <TextInput
              style={styles.input}
              value={phone}
              editable={false} // Prevents editing
              keyboardType="phone-pad"
            />
          </View>
          <Text style={styles.helperText}>
            Phone number is tied to your account and cannot be changed.
          </Text>

          {/* NAME - Editable */}
          <Text style={styles.label}>FULL NAME</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your full name"
              placeholderTextColor={colors.textTertiary}
            />
          </View>

          {/* EMAIL - Editable (Secondary) */}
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

        {/* RFID */}
        <Text style={styles.sectionTitle}>RFID card</Text>
        <View style={styles.rfidCard}>
          <View style={styles.rfidTop}>
            <View>
              <Text style={styles.rfidLabel}>MILES PASS</Text>
              <Text style={styles.rfidNumber}>4492 8812 0034</Text>
            </View>
            <MaterialIcons name="contactless" size={28} color={colors.accent} />
          </View>
          <View style={styles.rfidBottom}>
            <View style={styles.rfidStatus}>
              <View style={styles.rfidStatusDot} />
              <Text style={styles.rfidStatusText}>Active</Text>
            </View>
            <Text style={styles.rfidExpiry}>EXP 12/26</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.actionBtn} activeOpacity={0.8}>
          <MaterialIcons name="add-card" size={18} color={colors.textPrimary} />
          <Text style={styles.actionBtnText}>Apply for a new card</Text>
          <MaterialIcons
            name="chevron-right"
            size={18}
            color={colors.textTertiary}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.dangerBtn} activeOpacity={0.8}>
          <MaterialIcons name="block" size={18} color={colors.error} />
          <Text style={styles.dangerBtnText}>Deactivate card</Text>
        </TouchableOpacity>
      </ScrollView>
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
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 16,
      height: 52,
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    input: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textPrimary,
    },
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

    rfidCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 24,
    },
    rfidTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    rfidLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
      letterSpacing: 2,
    },
    rfidNumber: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
      letterSpacing: 2,
      marginTop: 8,
    },
    rfidBottom: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    rfidStatus: { flexDirection: "row", alignItems: "center", gap: 6 },
    rfidStatusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },
    rfidStatusText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.accent,
    },
    rfidExpiry: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },

    actionBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionBtnText: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textPrimary,
    },

    dangerBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: "rgba(255, 90, 95, 0.25)",
    },
    dangerBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.error,
    },
  });
