// src/screens/AccountScreen.js
// Screen 4 — "Account": Wallet balance, vehicle card, transactions, settings

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Header from "../components/Header";
import { colors, fonts } from "../constants/colors";
import { clearAuth } from "../utils/auth";

// ─── Transaction data ─────────────────────────────────────────────────────────
const TRANSACTIONS = [
  {
    id: 1,
    icon: "ev-station",
    iconColor: colors.secondary,
    title: "Downtown Supercharger",
    date: "Oct 24 • 42.5 kWh added",
    amount: "-$18.42",
    status: "Completed",
    isPositive: false,
  },
  {
    id: 2,
    icon: "account-balance-wallet",
    iconColor: colors.primary,
    title: "Wallet Top Up",
    date: "Oct 22 • Visa •••• 8829",
    amount: "+$50.00",
    status: "Success",
    isPositive: true,
  },
  {
    id: 3,
    icon: "ev-station",
    iconColor: colors.secondary,
    title: "Westside Fast Charge",
    date: "Oct 19 • 28.1 kWh added",
    amount: "-$12.15",
    status: "Completed",
    isPositive: false,
  },
];

// ─── Settings items ───────────────────────────────────────────────────────────
const SETTINGS = [
  {
    id: 1,
    icon: "person",
    label: "Personal Information & RFID",
    route: "/personalInfo",
  },
  { id: 2, icon: "commute", label: "Fleet Management", route: "/garage" },
  {
    id: 3,
    icon: "security",
    label: "Security & Privacy",
    route: "/security-privacy",
  },
  { id: 4, icon: "help", label: "Support & FAQ" },
];

// ─── Transaction Row ──────────────────────────────────────────────────────────
function TransactionRow({ item }) {
  return (
    <TouchableOpacity style={txStyles.row} activeOpacity={0.8}>
      {/* Icon */}
      <View style={txStyles.iconCircle}>
        <MaterialIcons name={item.icon} size={22} color={item.iconColor} />
      </View>

      {/* Info */}
      <View style={{ flex: 1 }}>
        <Text style={txStyles.title}>{item.title}</Text>
        <Text style={txStyles.date}>{item.date}</Text>
      </View>

      {/* Amount + status */}
      <View style={{ alignItems: "flex-end" }}>
        <Text
          style={[
            txStyles.amount,
            item.isPositive ? txStyles.amountPositive : txStyles.amountNeutral,
          ]}
        >
          {item.amount}
        </Text>
        <Text
          style={[
            txStyles.status,
            item.isPositive && { color: colors.onSurfaceVariant },
          ]}
        >
          {item.status}
        </Text>
      </View>
    </TouchableOpacity>
  );
}
const txStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 20,
    padding: 16,
    gap: 16,
    marginBottom: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 999,
    backgroundColor: colors.surfaceVariant,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 14,
    color: colors.onSurface,
  },
  date: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  amount: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 15,
  },
  amountPositive: { color: colors.secondary },
  amountNeutral: { color: colors.onSurface },
  status: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 2,
  },
});

// ─── Main Screen ─────────────────────────────────────────────────────────────
export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleSignOut = async () => {
    await clearAuth();
    router.replace("/login");
  };

  return (
    <View style={styles.container}>
      <Header />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Wallet Hero ── */}
        {/* Mimics: relative overflow-hidden bg-surface-container rounded-xl p-8 */}
        <View style={styles.walletCard}>
          {/* Atmospheric glow blobs */}
          <LinearGradient
            colors={["rgba(163,166,255,0.18)", "transparent"]}
            style={[
              styles.glow,
              { right: -40, bottom: -40, width: 180, height: 180 },
            ]}
          />
          <LinearGradient
            colors={["rgba(206,238,147,0.08)", "transparent"]}
            style={[
              styles.glow,
              { left: -40, top: -40, width: 180, height: 180 },
            ]}
          />

          {/* Content */}
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceValue}>$142.50</Text>

          <TouchableOpacity
            style={styles.topUpBtn}
            activeOpacity={0.85}
            onPress={() => router.push("/top-up")}
          >
            <MaterialIcons
              name="add-circle"
              size={20}
              color={colors.onSecondary}
            />
            <Text style={styles.topUpText}>Top Up</Text>
          </TouchableOpacity>
        </View>

        {/* ── Vehicle + Payment bento ── */}
        <View style={styles.bentoRow}>
          {/* Vehicle card — multi-vehicle */}
          <View style={[styles.bentoCard, { flex: 1, marginRight: 6 }]}>
            {/* Header row: title + garage link + avatars */}
            <View style={styles.bentoHeader}>
              {/* <View style={{ flex: 1 }}> */}
              {/* Vehicle count badge */}
              <View style={styles.vehicleCountRow}>
                <View style={styles.vehicleCountBadge}>
                  <Text style={styles.vehicleCountText}>2 Vehicles</Text>
                </View>
              </View>
              {/* Both vehicle names */}
              {/* </View> */}
              {/* Garage link + avatar stack */}
              <View style={styles.garageRight}>
                <TouchableOpacity
                  style={styles.garageLink}
                  activeOpacity={0.7}
                  onPress={() => router.push("/garage")}
                >
                  <Text style={styles.garageLinkText}>Garage</Text>
                  <MaterialIcons
                    name="chevron-right"
                    size={14}
                    color={colors.tertiary}
                  />
                </TouchableOpacity>
                {/* Stacked vehicle avatars */}
                <View style={styles.avatarStack}>
                  <View
                    style={[
                      styles.avatar,
                      styles.avatarSecondary,
                      { zIndex: 2 },
                    ]}
                  >
                    <MaterialIcons
                      name="directions-car"
                      size={14}
                      color={colors.onSecondary}
                    />
                  </View>
                  <View
                    style={[
                      styles.avatar,
                      styles.avatarPrimary,
                      { marginLeft: -8, zIndex: 1 },
                    ]}
                  >
                    <MaterialIcons
                      name="two-wheeler"
                      size={14}
                      color={colors.onPrimary}
                    />
                  </View>
                </View>
              </View>
            </View>
            <View style={styles.vehicleNamesRow}>
              <MaterialIcons
                name="directions-car"
                size={12}
                color={colors.onSurfaceVariant}
              />
              <Text style={styles.vehicleNameText}>Model S</Text>
              <View style={styles.vehicleDot} />
              <MaterialIcons
                name="two-wheeler"
                size={12}
                color={colors.onSurfaceVariant}
              />
              <Text style={styles.vehicleNameText}>Cruiser E</Text>
            </View>
            {/* Active vehicle battery bar */}
            <View style={styles.vehicleBattery}>
              <View style={styles.vehicleBatteryTop}>
                <Text style={styles.vehicleBatteryPct}>84%</Text>
                <Text style={styles.vehicleBatteryMiles}>Model S active</Text>
              </View>
              <View style={styles.vehicleBar}>
                <View style={styles.vehicleBarFill} />
              </View>
            </View>
          </View>

          {/* Payment card */}
          <View style={[styles.bentoCard, { flex: 1, marginLeft: 6 }]}>
            {/* Header row */}
            <View style={styles.bentoHeader}>
              <View>
                <Text style={styles.bentoTitle}>Payment</Text>
                <Text style={styles.bentoSub}>Primary Method</Text>
              </View>
              <View>
                <TouchableOpacity
                  style={styles.garageLink}
                  activeOpacity={0.7}
                  onPress={() => router.push("/payment-methods")}
                >
                  <Text style={styles.garageLinkText}>Manage</Text>
                  <MaterialIcons
                    name="chevron-right"
                    size={14}
                    color={colors.tertiary}
                  />
                  {/* <view> */}
                  {/* </view> */}
                </TouchableOpacity>
                <View style={{ alignSelf: "flex-end" }}>
                  <MaterialIcons
                    name="credit-card"
                    size={22}
                    color={colors.primary}
                  />
                </View>
              </View>
            </View>

            {/* Card info */}
            <View style={styles.paymentRow}>
              <View style={styles.visaBadge}>
                <Text style={styles.visaText}>VISA</Text>
              </View>
              <View>
                <Text style={styles.cardNumber}>•••• 8829</Text>
                <Text style={styles.cardExpiry}>Expires 12/26</Text>
              </View>
            </View>
          </View>
        </View>

        {/* ── Recent Activity ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>recent activity</Text>
          <TouchableOpacity onPress={() => router.push("/charging-history")}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        <View style={{ gap: 4 }}>
          {TRANSACTIONS.map((t) => (
            <TransactionRow key={t.id} item={t} />
          ))}
        </View>

        {/* ── Account Settings ── */}
        <View style={styles.settingsCard}>
          <View style={styles.settingsCardHeader}>
            <Text style={styles.settingsCardTitle}>Account Settings</Text>
          </View>

          {SETTINGS.map((item, index) => (
            <TouchableOpacity
              key={item.id}
              style={[
                styles.settingsRow,
                index < SETTINGS.length - 1 && styles.settingsRowBorder,
              ]}
              activeOpacity={0.8}
              onPress={item.route ? () => router.push(item.route) : null}
            >
              <View style={styles.settingsLeft}>
                <MaterialIcons
                  name={item.icon}
                  size={22}
                  color={colors.onSurfaceVariant}
                />
                <Text style={styles.settingsLabel}>{item.label}</Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={22}
                color={colors.outline}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Sign Out ── */}
        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleSignOut}
          activeOpacity={0.8}
        >
          <MaterialIcons name="logout" size={18} color={colors.errorDim} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <View style={{ height: 16 }} />
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surface },
  scrollContent: { paddingHorizontal: 20 },

  // Wallet
  walletCard: {
    backgroundColor: colors.surfaceContainer,
    borderRadius: 24,
    padding: 32,
    alignItems: "center",
    overflow: "hidden",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 8,
  },
  glow: {
    position: "absolute",
    borderRadius: 999,
  },
  balanceLabel: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: 10,
  },
  balanceValue: {
    fontFamily: fonts.headlineBlack,
    fontSize: 56,
    color: colors.onSurface,
    letterSpacing: -2,
    marginBottom: 24,
  },
  topUpBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.secondary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 20,
    gap: 8,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  topUpText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 15,
    color: colors.onSecondary,
  },

  // Bento cards
  bentoRow: {
    flexDirection: "row",
    marginBottom: 24,
  },
  bentoCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 22,
    padding: 20,
    justifyContent: "space-between",
  },
  bentoHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  bentoTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 15,
    color: colors.onSurface,
  },
  bentoSub: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  // Multi-vehicle card additions
  vehicleCountRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  vehicleCountBadge: {
    backgroundColor: "rgba(163,166,255,0.15)",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  vehicleCountText: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: colors.primary,
    letterSpacing: 0.5,
  },
  vehicleNamesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  vehicleNameText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  vehicleDot: {
    width: 3,
    height: 3,
    borderRadius: 999,
    backgroundColor: colors.outlineVariant,
  },
  garageRight: {
    alignItems: "flex-end",
    gap: 6,
  },
  garageLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  garageLinkText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 10,
    color: colors.tertiary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  avatarStack: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.surfaceContainerHigh,
  },
  avatarSecondary: { backgroundColor: colors.secondary },
  avatarPrimary: { backgroundColor: colors.primary },

  vehicleBattery: {},
  vehicleBatteryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 8,
  },
  vehicleBatteryPct: {
    fontFamily: fonts.headlineBlack,
    fontSize: 26,
    color: colors.onSurface,
  },
  vehicleBatteryMiles: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  vehicleBar: {
    height: 10,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 999,
    overflow: "hidden",
  },
  vehicleBarFill: {
    width: "84%",
    height: "100%",
    backgroundColor: colors.primary,
    borderRadius: 999,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
  },
  paymentRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  visaBadge: {
    width: 48,
    height: 32,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  visaText: {
    fontFamily: fonts.headlineBlack,
    fontStyle: "italic",
    fontSize: 11,
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  cardNumber: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.onSurface,
  },
  cardExpiry: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },

  // Activity section
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 20,
    color: colors.onSurface,
    // "lowercase" from HTML — RN uses textTransform
    textTransform: "lowercase",
  },
  viewAll: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.primary,
  },

  // Settings
  settingsCard: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 22,
    overflow: "hidden",
    marginTop: 24,
    marginBottom: 16,
  },
  settingsCardHeader: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(64,72,93,0.1)",
  },
  settingsCardTitle: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.onSurface,
  },
  settingsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
  },
  settingsRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(64,72,93,0.1)",
  },
  settingsLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  settingsLabel: {
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.onSurface,
  },

  // Sign out
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 12,
    marginHorizontal: 4,
    paddingVertical: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: `${colors.errorDim}33`,
    backgroundColor: `${colors.errorDim}0D`,
  },
  signOutText: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 14,
    color: colors.errorDim,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
});
