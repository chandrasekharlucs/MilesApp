// src/screens/SecurityPrivacyScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import ConfirmModal from "../components/ConfirmModal";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";
import { useSettingsStore } from "../store/settingsStore"; // 👈 Import the store

const DATA_ITEMS = [
  {
    icon: "download",
    title: "Export my data",
    body: "Download a copy of your charging history",
  },
];

export default function SecurityPrivacyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const logout = useAuthStore((s) => s.logout);
  const settings = useSettingsStore((s) => s.settings);
  const loading = useSettingsStore((s) => s.loading);
  const processingDelete = useSettingsStore((s) => s.processingDelete);
  const fetchSettings = useSettingsStore((s) => s.fetchSettings);
  const toggleSetting = useSettingsStore((s) => s.toggleSetting);
  const deleteAccount = useSettingsStore((s) => s.deleteAccount);
  const [modalConfig, setModalConfig] = useState(null);
  useEffect(() => {
    if (loading) {
      fetchSettings();
    }
  }, [loading]);

  const showFeedback = (title, message, type = "info") => {
    setModalConfig({ visible: true, kind: "feedback", type, title, message });
  };

  const showConfirm = (
    title,
    message,
    confirmText,
    onConfirm,
    isDestructive = false,
    icon = "help-outline",
  ) => {
    setModalConfig({
      visible: true,
      kind: "confirm",
      title,
      message,
      confirmText,
      onConfirm,
      isDestructive,
      icon,
    });
  };

  const handleDeleteAccount = () => {
    showConfirm(
      "Delete Account?",
      "This will permanently delete your profile, current wallet balance, and RFID cards. Your historical charging receipts will be anonymized for legal compliance. This action cannot be undone.",
      "Delete",
      async () => {
        try {
          await deleteAccount();
          await logout(); // Clears local tokens and logs out
          router.replace("/login");
        } catch (e) {
          showFeedback(
            "Error",
            "Failed to delete account. Please try again.",
            "error",
          );
        }
      },
      true,
      "warning",
    );
  };

  const renderModals = () => (
    <>
      {modalConfig?.visible && modalConfig.kind === "feedback" && (
        <FeedbackModal
          visible={modalConfig.visible}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          onClose={() => setModalConfig(null)}
        />
      )}
      {modalConfig?.visible && modalConfig.kind === "confirm" && (
        <ConfirmModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          isDestructive={modalConfig.isDestructive}
          icon={modalConfig.icon}
          onConfirm={() => {
            setModalConfig(null);
            if (modalConfig.onConfirm) modalConfig.onConfirm();
          }}
          onCancel={() => setModalConfig(null)}
        />
      )}
    </>
  );

  if (loading) {
    return (
      <View
        style={[
          styles.screen,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <BackHeader title="Security & privacy" onBack={() => router.back()} />
      {/* <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security & privacy</Text>
        <View style={{ width: 40 }} />
      </View> */}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 140 },
        ]}
      >
        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          <View style={[styles.toggleRow, styles.rowDivider]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>Charging updates</Text>
              <Text style={styles.toggleSub}>Real-time SoC and completion</Text>
            </View>
            <Switch
              value={settings.notifyCharging}
              onValueChange={(v) => toggleSetting("notifyCharging", v)}
              trackColor={{
                false: colors.surfaceElevated,
                true: colors.accentDim,
              }}
              thumbColor={
                settings.notifyCharging ? colors.accent : colors.textTertiary
              }
            />
          </View>
          <View style={[styles.toggleRow, styles.rowDivider]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>Security alerts</Text>
              <Text style={styles.toggleSub}>Unauthorized access attempts</Text>
            </View>
            <Switch
              value={settings.notifySecurity}
              onValueChange={(v) => toggleSetting("notifySecurity", v)}
              trackColor={{
                false: colors.surfaceElevated,
                true: colors.accentDim,
              }}
              thumbColor={
                settings.notifySecurity ? colors.accent : colors.textTertiary
              }
            />
          </View>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>Promotional offers</Text>
              <Text style={styles.toggleSub}>Network discounts and perks</Text>
            </View>
            <Switch
              value={settings.notifyPromos}
              onValueChange={(v) => toggleSetting("notifyPromos", v)}
              trackColor={{
                false: colors.surfaceElevated,
                true: colors.accentDim,
              }}
              thumbColor={
                settings.notifyPromos ? colors.accent : colors.textTertiary
              }
            />
          </View>
        </View>

        {/* Location Privacy */}
        <Text style={styles.sectionTitle}>Privacy</Text>
        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleLabel}>Location privacy</Text>
              <Text style={styles.toggleSub}>
                Allow precise GPS for charger routing
              </Text>
            </View>
            <Switch
              value={settings.locationPrivacy}
              onValueChange={(v) => toggleSetting("locationPrivacy", v)}
              trackColor={{
                false: colors.surfaceElevated,
                true: colors.accentDim,
              }}
              thumbColor={
                settings.locationPrivacy ? colors.accent : colors.textTertiary
              }
            />
          </View>
        </View>

        {/* Data & privacy */}
        <Text style={styles.sectionTitle}>Data & privacy</Text>
        <View style={styles.card}>
          {DATA_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.title}
              style={styles.dataRow}
              activeOpacity={0.8}
            >
              <View style={styles.dataIcon}>
                <MaterialIcons
                  name={item.icon}
                  size={18}
                  color={colors.textSecondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.dataTitle}>{item.title}</Text>
                <Text style={styles.dataBody}>{item.body}</Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={18}
                color={colors.textTertiary}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Danger */}
        <View style={styles.dangerCard}>
          <Text style={styles.dangerTitle}>Delete account</Text>
          <Text style={styles.dangerBody}>
            Permanently removes your account, charging credits, and history.
            This cannot be undone.
          </Text>
          <TouchableOpacity
            style={styles.dangerBtn}
            activeOpacity={0.9}
            onPress={handleDeleteAccount}
            disabled={processingDelete}
          >
            {processingDelete ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.dangerBtnText}>Delete my account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {renderModals()}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    // ... Keep your existing styles ...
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
    scroll: { paddingHorizontal: 20, gap: 12 },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
      marginTop: 8,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    toggleRow: {
      flexDirection: "row",
      alignItems: "center",
      padding: 16,
      gap: 12,
    },
    toggleLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textPrimary,
    },
    toggleSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    dataRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
    },
    dataIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    dataTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textPrimary,
    },
    dataBody: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    dangerCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: "rgba(255, 90, 95, 0.25)",
      padding: 18,
      gap: 8,
      marginTop: 8,
    },
    dangerTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.error,
    },
    dangerBody: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    dangerBtn: {
      backgroundColor: colors.error,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 8,
    },
    dangerBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.white,
    },
  });
