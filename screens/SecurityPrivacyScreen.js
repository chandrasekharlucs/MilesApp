// src/screens/SecurityPrivacyScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";

const DATA_ITEMS = [
  {
    icon: "download",
    title: "Export my data",
    body: "Download a copy of your charging history",
  },
  {
    icon: "location-on",
    title: "Location privacy",
    body: "Manage how we use your GPS coordinates",
  },
  {
    icon: "share",
    title: "Third-party access",
    body: "4 external apps have read access",
  },
];

export default function SecurityPrivacyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [chargingAlerts, setChargingAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [promoOffers, setPromoOffers] = useState(false);

  const toggles = [
    {
      label: "Charging updates",
      sub: "Real-time SoC and completion",
      val: chargingAlerts,
      set: setChargingAlerts,
    },
    {
      label: "Security alerts",
      sub: "Unauthorized access attempts",
      val: securityAlerts,
      set: setSecurityAlerts,
    },
    {
      label: "Promotional offers",
      sub: "Network discounts and perks",
      val: promoOffers,
      set: setPromoOffers,
    },
  ];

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
        <Text style={styles.headerTitle}>Security & privacy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          {toggles.map((t, i) => (
            <View
              key={t.label}
              style={[
                styles.toggleRow,
                i < toggles.length - 1 && styles.rowDivider,
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.toggleLabel}>{t.label}</Text>
                <Text style={styles.toggleSub}>{t.sub}</Text>
              </View>
              <Switch
                value={t.val}
                onValueChange={t.set}
                trackColor={{
                  false: colors.surfaceElevated,
                  true: colors.accentDim,
                }}
                thumbColor={t.val ? colors.accent : colors.textTertiary}
                ios_backgroundColor={colors.surfaceElevated}
              />
            </View>
          ))}
        </View>

        {/* 2FA */}
        <View style={styles.twoFaCard}>
          <View style={styles.twoFaTop}>
            <View style={styles.twoFaIcon}>
              <MaterialIcons name="shield" size={22} color={colors.accent} />
            </View>
            <View style={styles.activePill}>
              <Text style={styles.activePillText}>Active</Text>
            </View>
          </View>
          <Text style={styles.twoFaTitle}>Two-factor authentication</Text>
          <Text style={styles.twoFaSub}>
            Verification required for new logins from unrecognized devices.
          </Text>
          <TouchableOpacity style={styles.twoFaBtn} activeOpacity={0.8}>
            <Text style={styles.twoFaBtnText}>Manage authenticators</Text>
          </TouchableOpacity>
        </View>

        {/* Data & privacy */}
        <Text style={styles.sectionTitle}>Data & privacy</Text>
        <View style={styles.card}>
          {DATA_ITEMS.map((item, i) => (
            <TouchableOpacity
              key={item.title}
              style={[
                styles.dataRow,
                i < DATA_ITEMS.length - 1 && styles.rowDivider,
              ]}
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
          <TouchableOpacity style={styles.dangerBtn} activeOpacity={0.9}>
            <Text style={styles.dangerBtnText}>Delete my account</Text>
          </TouchableOpacity>
        </View>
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

    twoFaCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
      gap: 10,
    },
    twoFaTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    twoFaIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    activePill: {
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    activePillText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    twoFaTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
      marginTop: 4,
    },
    twoFaSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 18,
    },
    twoFaBtn: {
      backgroundColor: colors.surfaceElevated,
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: "center",
      marginTop: 6,
    },
    twoFaBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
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
