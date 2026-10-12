// src/screens/AccountScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import { colors, fonts } from "../constants/colors";
import { CURRENT_USER, WALLET } from "../constants/mockData";
import { clearAuth } from "../utils/auth";

const ACTIVITY = [
  {
    id: "1",
    icon: "bolt",
    label: "Charging History",
    route: "/charging-history",
  },
  { id: "2", icon: "bookmark-outline", label: "Reservations" },
  { id: "3", icon: "star-outline", label: "Rewards & Referrals" },
];

const PAYMENTS = [
  {
    id: "1",
    icon: "account-balance-wallet",
    label: "Wallet",
    value: `₹${WALLET.balance.toFixed(2)}`,
    route: "/top-up",
  },
  {
    id: "2",
    icon: "credit-card",
    label: "Payment Methods",
    route: "/payment-methods",
  },
  { id: "3", icon: "receipt-long", label: "Billing History" },
];

const MANAGE = [
  { id: "1", icon: "directions-car", label: "My Garage", route: "/garage" },
  {
    id: "2",
    icon: "person-outline",
    label: "Personal Info & RFID",
    route: "/personalInfo",
  },
  {
    id: "3",
    icon: "shield",
    label: "Security & Privacy",
    route: "/security-privacy",
  },
  { id: "4", icon: "palette", label: "Appearance", value: "Dark" },
];

const SUPPORT = [
  { id: "1", icon: "help-outline", label: "Help & FAQ" },
  { id: "2", icon: "chat-bubble-outline", label: "Chat with us" },
  { id: "3", icon: "feedback", label: "Share feedback" },
];

function Row({ icon, label, value, onPress, isLast }) {
  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowBorder]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <MaterialIcons name={icon} size={20} color={colors.textSecondary} />
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {value && <Text style={styles.rowValue}>{value}</Text>}
        <MaterialIcons
          name="chevron-right"
          size={20}
          color={colors.textTertiary}
        />
      </View>
    </TouchableOpacity>
  );
}

function Section({ title, items, router }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>
        {items.map((item, i) => (
          <Row
            key={item.id}
            icon={item.icon}
            label={item.label}
            value={item.value}
            onPress={item.route ? () => router.push(item.route) : undefined}
            isLast={i === items.length - 1}
          />
        ))}
      </View>
    </View>
  );
}

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleSignOut = async () => {
    await clearAuth();
    router.replace("/login");
  };

  return (
    <View style={styles.screen}>
      <BackHeader title="Profile" />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {CURRENT_USER.firstName[0].toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.profileName}>{CURRENT_USER.name}</Text>
            <Text style={styles.profilePhone}>{CURRENT_USER.phone}</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/personalInfo")}
            activeOpacity={0.7}
          >
            <MaterialIcons name="edit" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.passCard} activeOpacity={0.9}>
          <View style={styles.passBadge}>
            <Text style={styles.passBadgeText}>MILES PASS</Text>
          </View>
          <Text style={styles.passText}>
            Unlock express charging at ₹199/mo
          </Text>
          <MaterialIcons name="chevron-right" size={22} color={colors.accent} />
        </TouchableOpacity>

        <Section title="Activity" items={ACTIVITY} router={router} />
        <Section title="Payments" items={PAYMENTS} router={router} />
        <Section title="Manage" items={MANAGE} router={router} />
        <Section title="Support" items={SUPPORT} router={router} />

        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleSignOut}
          activeOpacity={0.85}
        >
          <MaterialIcons name="logout" size={18} color={colors.error} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Miles v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: 20, gap: 24 },

  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.tileGreen,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.accentBorder,
  },
  avatarText: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 22,
    color: colors.accent,
  },
  profileName: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 17,
    color: colors.textPrimary,
  },
  profilePhone: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 3,
  },

  passCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  passBadge: {
    backgroundColor: colors.accentMuted,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  passBadgeText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 10,
    color: colors.accent,
    letterSpacing: 1,
  },
  passText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.textPrimary,
  },

  section: { gap: 10 },
  sectionTitle: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.textTertiary,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  rowLabel: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rowValue: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.textSecondary,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 52,
    borderRadius: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: "rgba(255, 90, 95, 0.25)",
    marginTop: 8,
  },
  logoutText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 15,
    color: colors.error,
  },
  version: {
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: 8,
  },
});
