// screens/AccountScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  LayoutAnimation,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { WALLET } from "../constants/mockData";
import { useHideOnScroll } from "../hooks/useTabBarVisibility";
import { useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";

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
  {
    id: "3",
    icon: "receipt-long",
    label: "Billing History",
    route: "/billing-history",
  },
];

const MANAGE = [
  { id: "1", icon: "directions-car", label: "My Garage", route: "/garage" },
  {
    id: "3",
    icon: "contactless",
    label: "RFID Card",
    route: "/rfid",
  },
  {
    id: "4",
    icon: "shield",
    label: "Security & Privacy",
    route: "/security-privacy",
  },
];

const COMMUNITY = [
  {
    id: "1",
    icon: "add-location-alt",
    label: "Add a charging station",
    route: "/add-station",
  },
];

const SUPPORT = [
  {
    id: "1",
    icon: "help-outline",
    label: "Help & FAQ",
    route: "https://mileselectric.in/faqs",
  },
  { id: "2", icon: "chat-bubble-outline", label: "Chat with us" },
  { id: "3", icon: "feedback", label: "Share feedback" },
];

const THEME_OPTIONS = [
  { id: "light", icon: "light-mode", label: "Light Theme" },
  { id: "dark", icon: "dark-mode", label: "Dark Theme" },
  { id: "system", icon: "brightness-6", label: "System Theme" },
];

function Row({ icon, label, value, onPress, isLast, styles, colors }) {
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

function ThemeOptionRow({ option, selected, onPress, colors, styles }) {
  return (
    <TouchableOpacity
      style={styles.themeRow}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <MaterialIcons
        name={option.icon}
        size={18}
        color={selected ? colors.accent : colors.textSecondary}
      />
      <Text style={[styles.themeLabel, selected && styles.themeLabelSelected]}>
        {option.label}
      </Text>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected && <View style={styles.radioInner} />}
      </View>
    </TouchableOpacity>
  );
}

function AppearanceAccordion({ isLast, colors, styles }) {
  const { mode, label, setMode } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const rotate = useRef(new Animated.Value(0)).current;
  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const next = !expanded;
    setExpanded(next);
    Animated.timing(rotate, {
      toValue: next ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const chevronRotation = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View>
      <TouchableOpacity
        style={[styles.row, (!isLast || expanded) && styles.rowBorder]}
        onPress={toggle}
        activeOpacity={0.75}
      >
        <MaterialIcons
          name={
            mode === "light"
              ? "light-mode"
              : mode === "dark"
                ? "dark-mode"
                : "brightness-6"
          }
          size={20}
          color={colors.textSecondary}
        />
        <Text style={styles.rowLabel}>Appearance</Text>
        <View style={styles.rowRight}>
          <Text style={styles.rowValue}>{label.toUpperCase()}</Text>
          <Animated.View style={{ transform: [{ rotate: chevronRotation }] }}>
            <MaterialIcons
              name="keyboard-arrow-down"
              size={20}
              color={colors.textTertiary}
            />
          </Animated.View>
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.themeList}>
          {THEME_OPTIONS.map((opt) => (
            <ThemeOptionRow
              key={opt.id}
              option={opt}
              selected={mode === opt.id}
              onPress={() => {
                (setMode(opt.id), toggle());
              }}
              colors={colors}
              styles={styles}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function Section({ title, items, router, footer, colors, styles }) {
  const handlePress = (route) => {
    if (route.startsWith("http")) {
      Linking.openURL(route);
    } else {
      router.push(route);
    }
  };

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
            onPress={item.route ? () => handlePress(item.route) : undefined}
            isLast={i === items.length - 1 && !footer}
            colors={colors}
            styles={styles}
          />
        ))}
        {footer}
      </View>
    </View>
  );
}

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const onScroll = useHideOnScroll();
  const { colors } = useTheme();
  const appVersion = Constants.expoConfig?.version || "1.0.0";
  const styles = useMemo(() => createStyles(colors), [colors]);
  const logout = useAuthStore((s) => s.logout);
  const user = useAuthStore((s) => s.user);

  const [signingOut, setSigningOut] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    router.replace("/login");
    await logout();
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
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.[0]?.toUpperCase() ||
                user?.email?.[0]?.toUpperCase() ||
                "U"}
            </Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.profileName}>{user?.name || "Miles User"}</Text>
            <Text style={styles.profilePhone}>
              {user?.email || user?.phone || "No email"}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/personalInfo")}
            activeOpacity={0.7}
          >
            <MaterialIcons name="edit" size={18} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.passCard}
          activeOpacity={0.9}
          onPress={() => setShowPassModal(true)}
        >
          <View style={styles.passBadge}>
            <Text style={styles.passBadgeText}>MILES PASS</Text>
          </View>
          <Text style={styles.passText}>
            Unlock express charging at ₹199/mo
          </Text>
          <MaterialIcons name="chevron-right" size={22} color={colors.accent} />
        </TouchableOpacity>

        <Section
          title="Activity"
          items={ACTIVITY}
          router={router}
          colors={colors}
          styles={styles}
        />
        <Section
          title="Payments"
          items={PAYMENTS}
          router={router}
          colors={colors}
          styles={styles}
        />
        <Section
          title="Manage"
          items={MANAGE}
          router={router}
          colors={colors}
          styles={styles}
          footer={
            <AppearanceAccordion isLast colors={colors} styles={styles} />
          }
        />

        <Section
          title="Community"
          items={COMMUNITY}
          router={router}
          colors={colors}
          styles={styles}
        />

        <Section
          title="Support"
          items={SUPPORT}
          router={router}
          colors={colors}
          styles={styles}
        />

        <TouchableOpacity
          style={[styles.logoutBtn, signingOut && { opacity: 0.6 }]}
          onPress={handleSignOut}
          activeOpacity={0.85}
          disabled={signingOut}
        >
          <MaterialIcons name="logout" size={18} color={colors.error} />
          <Text style={styles.logoutText}>Log out</Text>
        </TouchableOpacity>

        <Text style={styles.version}>Miles v{appVersion}</Text>
      </ScrollView>

      <FeedbackModal
        visible={showPassModal}
        type="info"
        title="Miles Pass"
        message="Miles Pass subscription is coming soon. Stay tuned for exclusive charging benefits!"
        onClose={() => setShowPassModal(false)}
      />
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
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
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
      letterSpacing: 0.8,
    },

    themeList: {
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
      paddingVertical: 4,
    },
    themeRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 14,
      paddingLeft: 50,
      paddingRight: 16,
      gap: 12,
    },
    themeLabel: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textSecondary,
    },
    themeLabelSelected: {
      color: colors.textPrimary,
      fontFamily: fonts.bodySemiBold,
    },
    radio: {
      width: 22,
      height: 22,
      borderRadius: 11,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    radioSelected: { borderColor: colors.accent },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.accent,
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
