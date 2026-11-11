// src/screens/PaymentMethodsScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import BackHeader from "../components/BackHeader";
import { fonts } from "../constants/colors";
import { SAVED_CARDS } from "../constants/mockData";
import { usePayment } from "../hooks/usePayment"; // ← NEW
import { useTheme } from "../hooks/useTheme";

const UPI_APPS = [
  {
    id: "gpay",
    name: "Google Pay UPI",
    icon: "account-balance-wallet",
    color: "#4285F4",
  },
  {
    id: "phonepe",
    name: "PhonePe UPI",
    icon: "phone-iphone",
    color: "#5F259F",
  },
  { id: "bhim", name: "BHIM UPI", icon: "bolt", color: "#00A651" },
  { id: "cred", name: "CRED UPI", icon: "star", color: "#1A1A1A" },
  {
    id: "amazonpay",
    name: "Amazon Pay UPI",
    icon: "shopping-bag",
    color: "#FF9900",
  },
  {
    id: "tataneu",
    name: "TataNeu UPI",
    icon: "shopping-cart",
    color: "#E91E63",
  },
  {
    id: "supermoney",
    name: "Supermoney UPI",
    icon: "attach-money",
    color: "#2563EB",
  },
  {
    id: "kotak",
    name: "Kotak 811 UPI",
    icon: "account-balance",
    color: "#EC1C24",
  },
];

const WALLETS = [
  {
    id: "amazonpay",
    name: "Amazon Pay Balance",
    sub: "Link your Amazon Pay Balance wallet",
    icon: "shopping-bag",
    color: "#FF9900",
  },
  {
    id: "mobikwik",
    name: "Mobikwik",
    sub: "Link your Mobikwik wallet",
    icon: "account-balance-wallet",
    color: "#2B7AE8",
  },
];

const PAY_LATER = [
  {
    id: "lazypay",
    name: "LazyPay",
    sub: "Link your LazyPay account",
    icon: "schedule",
    color: "#E63D3D",
  },
];

function BrandTile({ icon, color, styles }) {
  return (
    <View style={[styles.brandTile, { backgroundColor: `${color}18` }]}>
      <MaterialIcons name={icon} size={20} color={color} />
    </View>
  );
}

function MethodRow({
  icon,
  color,
  name,
  sub,
  onPress,
  showAdd,
  showChevron,
  isLast,
  colors,
  styles,
}) {
  return (
    <TouchableOpacity
      style={[styles.row, !isLast && styles.rowDivider]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <BrandTile
        icon={icon}
        color={color || colors.textSecondary}
        styles={styles}
      />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowName}>{name}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      {showAdd && <Text style={styles.addLink}>ADD</Text>}
      {showChevron && !showAdd && (
        <MaterialIcons
          name="chevron-right"
          size={20}
          color={colors.textTertiary}
        />
      )}
    </TouchableOpacity>
  );
}

function Section({ title, children, styles }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

export default function PaymentMethodsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { setSelectedMethod } = usePayment(); // ← NEW

  const params = useLocalSearchParams();
  const isSelectMode = params?.mode === "select";

  const [applePay, setApplePay] = useState(true);

  // Save selection to context, then pop back. No new screen in the stack.
  const handlePickMethod = (id, label) => {
    if (!isSelectMode) return;
    setSelectedMethod({ id, label });
    router.back();
  };

  const handleAddCard = () => {
    // Wire to your add-card flow later
  };

  const RECOMMENDED = UPI_APPS.slice(0, 3);

  return (
    <View style={styles.screen}>
      <BackHeader
        title={isSelectMode ? "Select payment method" : "Payment settings"}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {isSelectMode && (
          <Section title="Recommended" styles={styles}>
            {RECOMMENDED.map((app, i) => (
              <MethodRow
                key={`rec-${app.id}`}
                icon={app.icon}
                color={app.color}
                name={app.name}
                onPress={() => handlePickMethod(app.id, app.name)}
                showChevron
                isLast={i === RECOMMENDED.length - 1}
                colors={colors}
                styles={styles}
              />
            ))}
          </Section>
        )}

        <Section title="Cards" styles={styles}>
          <TouchableOpacity
            style={[styles.row, SAVED_CARDS.length > 0 && styles.rowDivider]}
            onPress={handleAddCard}
            activeOpacity={0.75}
          >
            <View style={styles.addCardTile}>
              <MaterialIcons
                name="add-card"
                size={20}
                color={colors.textSecondary}
              />
            </View>
            <Text style={styles.rowName}>Add credit or debit cards</Text>
            <Text style={styles.addLink}>ADD</Text>
          </TouchableOpacity>

          {SAVED_CARDS.map((c, i) => {
            const label = `${c.brand} •••• ${c.last4}`;
            return (
              <MethodRow
                key={c.id}
                icon={c.icon || "credit-card"}
                color={colors.accent}
                name={label}
                sub={`${c.type} • Expires ${c.expiry}${c.isPrimary ? "  ·  Primary" : ""}`}
                onPress={() => handlePickMethod(c.id, label)}
                showChevron={isSelectMode}
                isLast={i === SAVED_CARDS.length - 1}
                colors={colors}
                styles={styles}
              />
            );
          })}
        </Section>

        <Section title="UPI" styles={styles}>
          {UPI_APPS.map((app, i) => (
            <MethodRow
              key={app.id}
              icon={app.icon}
              color={app.color}
              name={app.name}
              onPress={() => handlePickMethod(app.id, app.name)}
              showChevron={isSelectMode}
              isLast={i === UPI_APPS.length - 1}
              colors={colors}
              styles={styles}
            />
          ))}
        </Section>

        <Section title="Wallets" styles={styles}>
          {WALLETS.map((w, i) => (
            <MethodRow
              key={w.id}
              icon={w.icon}
              color={w.color}
              name={w.name}
              sub={w.sub}
              onPress={() => handlePickMethod(w.id, w.name)}
              showAdd={!isSelectMode}
              showChevron={isSelectMode}
              isLast={i === WALLETS.length - 1}
              colors={colors}
              styles={styles}
            />
          ))}
        </Section>

        <Section title="Pay Later" styles={styles}>
          {PAY_LATER.map((p, i) => (
            <MethodRow
              key={p.id}
              icon={p.icon}
              color={p.color}
              name={p.name}
              sub={p.sub}
              onPress={() => handlePickMethod(p.id, p.name)}
              showAdd={!isSelectMode}
              showChevron={isSelectMode}
              isLast={i === PAY_LATER.length - 1}
              colors={colors}
              styles={styles}
            />
          ))}
        </Section>

        <Section title="Netbanking" styles={styles}>
          <MethodRow
            icon="account-balance"
            color={colors.accent}
            name="Netbanking"
            sub="Pay directly from your bank account"
            onPress={() => handlePickMethod("netbanking", "Netbanking")}
            showAdd={!isSelectMode}
            showChevron={isSelectMode}
            isLast
            colors={colors}
            styles={styles}
          />
        </Section>

        <Section title="Express checkout" styles={styles}>
          <View style={styles.row}>
            <BrandTile
              icon="contactless"
              color={colors.accent}
              styles={styles}
            />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowName}>Apple Pay</Text>
              <Text style={styles.rowSub}>Faster checkout with Face ID</Text>
            </View>
            <Switch
              value={applePay}
              onValueChange={setApplePay}
              trackColor={{
                false: colors.surfaceElevated,
                true: colors.accentDim,
              }}
              thumbColor={applePay ? colors.accent : colors.textTertiary}
              ios_backgroundColor={colors.surfaceElevated}
            />
          </View>
        </Section>

        <View style={styles.disclaimerBox}>
          <MaterialIcons name="lock" size={13} color={colors.textTertiary} />
          <Text style={styles.disclaimer}>
            Payments are encrypted and securely processed. Miles never stores
            your full card details.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles — unchanged ──────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 16 },
    section: { gap: 10 },
    sectionTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: colors.textPrimary,
      letterSpacing: -0.2,
      marginLeft: 2,
    },
    sectionCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    row: { flexDirection: "row", alignItems: "center", gap: 14, padding: 14 },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    rowName: {
      flex: 1,
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    rowSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    brandTile: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    addCardTile: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    addLink: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 12,
      color: colors.accent,
      letterSpacing: 1,
    },
    disclaimerBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 6,
      marginTop: 8,
      paddingHorizontal: 4,
    },
    disclaimer: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      lineHeight: 16,
    },
  });
