// src/screens/SecurityPrivacyScreen.js
// Security & Privacy — pushed from Account Settings

import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";

const DATA_ITEMS = [
  {
    icon: "storage",
    title: "Export My Data",
    body: "Download a JSON archive of your charging history and logs.",
  },
  {
    icon: "location-on",
    title: "Location Privacy",
    body: "Manage how Miles processes your vehicle's GPS coordinates.",
  },
  {
    icon: "ads-click",
    title: "Third-Party Access",
    body: "4 external apps currently have read access to your telemetry.",
  },
];

export default function SecurityPrivacyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [chargingAlerts, setChargingAlerts] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState(true);
  const [promoOffers, setPromoOffers] = useState(false);

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={22} color={colors.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Security & Privacy</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Page heading */}
        <View style={styles.pageHead}>
          <Text style={styles.pageTitle}>security &amp; privacy</Text>
          <Text style={styles.pageSub}>
            Manage your digital footprint and electrification data access.
          </Text>
        </View>

        {/* ── Push Notifications card ── */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons
              name="notifications"
              size={22}
              color={colors.primary}
            />
            <Text style={styles.cardTitle}>Push Notifications</Text>
          </View>

          {[
            {
              label: "Charging Updates",
              sub: "Real-time SoC and completion alerts",
              val: chargingAlerts,
              set: setChargingAlerts,
            },
            {
              label: "Security Alerts",
              sub: "Unauthorized vehicle access attempts",
              val: securityAlerts,
              set: setSecurityAlerts,
            },
            {
              label: "Promotional Offers",
              sub: "Network discounts and partner perks",
              val: promoOffers,
              set: setPromoOffers,
            },
          ].map((item, i) => (
            <View
              key={i}
              style={[styles.toggleRow, i < 2 && styles.toggleRowBorder]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.toggleLabel}>{item.label}</Text>
                <Text style={styles.toggleSub}>{item.sub}</Text>
              </View>
              <Switch
                value={item.val}
                onValueChange={item.set}
                trackColor={{
                  false: colors.surfaceContainerLowest,
                  true: `${colors.secondary}30`,
                }}
                thumbColor={
                  item.val ? colors.secondary : colors.onSurfaceVariant
                }
                ios_backgroundColor={colors.surfaceContainerLowest}
              />
            </View>
          ))}
        </View>

        {/* ── 2FA card ── */}
        <View style={styles.twoFaCard}>
          <View style={styles.twoFaTop}>
            <MaterialIcons name="shield" size={28} color={colors.secondary} />
            <View style={styles.twoFaActiveBadge}>
              <Text style={styles.twoFaActiveBadgeText}>Active</Text>
            </View>
          </View>
          <Text style={styles.twoFaTitle}>2FA Protection</Text>
          <Text style={styles.twoFaSub}>
            Verification required for all new login attempts from unrecognized
            devices.
          </Text>
          <TouchableOpacity style={styles.twoFaBtn} activeOpacity={0.8}>
            <Text style={styles.twoFaBtnText}>Manage Authenticators</Text>
          </TouchableOpacity>
        </View>

        {/* ── Data & Privacy section ── */}
        <Text style={styles.sectionTitle}>Data &amp; Privacy</Text>
        <View style={styles.dataGrid}>
          {DATA_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.title}
              style={styles.dataCard}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={item.icon}
                size={24}
                color={colors.primary}
                style={{ marginBottom: 8 }}
              />
              <Text style={styles.dataCardTitle}>{item.title}</Text>
              <Text style={styles.dataCardBody}>{item.body}</Text>
              <View style={styles.dataCardCta}>
                <Text style={styles.dataCardCtaText}>View</Text>
                <MaterialIcons
                  name="chevron-right"
                  size={14}
                  color={colors.primary}
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Danger zone ── */}
        <View style={styles.dangerCard}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.dangerTitle}>Danger Zone</Text>
            <Text style={styles.dangerSub}>
              Deleting your account is permanent. All charging credits and
              history will be purged.
            </Text>
          </View>
          <TouchableOpacity style={styles.dangerBtn} activeOpacity={0.85}>
            <Text style={styles.dangerBtnText}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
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
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
  },
  scroll: { paddingHorizontal: 20, gap: 16 },

  pageHead: { gap: 6, paddingTop: 4 },
  pageTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 32,
    color: colors.primary,
    letterSpacing: -1,
    textTransform: "lowercase",
  },
  pageSub: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },

  card: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    padding: 22,
    gap: 0,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },
  cardTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.onSurface,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 12,
  },
  toggleRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(64,72,93,0.12)",
  },
  toggleLabel: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 14,
    color: colors.onSurface,
  },
  toggleSub: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceVariant,
  },

  twoFaCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: 24,
    padding: 22,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.10)",
  },
  twoFaTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  twoFaActiveBadge: {
    backgroundColor: `${colors.secondary}18`,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  twoFaActiveBadgeText: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  twoFaTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 17,
    color: colors.onSurface,
  },
  twoFaSub: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    lineHeight: 17,
  },
  twoFaBtn: {
    marginTop: 4,
    backgroundColor: colors.surfaceContainerHighest,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: "center",
  },
  twoFaBtnText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 11,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  sectionTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 19,
    color: colors.onSurface,
    marginTop: 8,
  },
  dataGrid: { gap: 10 },
  dataCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 20,
    padding: 20,
  },
  dataCardTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurface,
    marginBottom: 4,
  },
  dataCardBody: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    lineHeight: 17,
  },
  dataCardCta: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  dataCardCtaText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 10,
    color: colors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },

  dangerCard: {
    backgroundColor: "rgba(167,1,56,0.08)",
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: `${colors.error}30`,
    gap: 16,
  },
  dangerTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.error,
  },
  dangerSub: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
  dangerBtn: {
    backgroundColor: colors.error,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 14,
    elevation: 6,
  },
  dangerBtnText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 14,
    color: colors.onError,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
});
