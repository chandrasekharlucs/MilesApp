// src/screens/PaymentMethodsScreen.js
// Pushed from Account → Payment card "Manage" link

import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";

const STORED_CARDS = [
  {
    id: 1,
    brand: "Mastercard",
    last4: "4412",
    expiry: "09/25",
    icon: "payments",
  },
  { id: 2, brand: "Visa", last4: "1092", expiry: "04/28", icon: "credit-card" },
];

export default function PaymentMethodsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [applePay, setApplePay] = useState(true);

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
        <Text style={styles.headerTitle}>Payment Methods</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Primary Method ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Primary Method</Text>
          <View style={styles.primaryCard}>
            {/* Glow blob */}
            <View style={styles.primaryGlow} pointerEvents="none" />
            <View style={styles.primaryTop}>
              <View style={styles.primaryLeft}>
                <View style={styles.primaryIconBox}>
                  <MaterialIcons
                    name="credit-card"
                    size={22}
                    color={colors.primary}
                  />
                </View>
                <View style={styles.primaryBadge}>
                  <Text style={styles.primaryBadgeText}>Primary</Text>
                </View>
              </View>
              <View style={styles.primaryActions}>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.editBtn}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={0.7}>
                  <Text style={styles.removeBtn}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
            <Text style={styles.primaryCardName}>Visa ending in 8829</Text>
            <Text style={styles.primaryCardExpiry}>Expires 12/26</Text>
          </View>
        </View>

        {/* ── Stored Cards ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Stored Cards</Text>
          <View style={styles.cardList}>
            {STORED_CARDS.map((card, i) => (
              <View
                key={card.id}
                style={[
                  styles.storedCardRow,
                  i < STORED_CARDS.length - 1 && styles.storedCardBorder,
                ]}
              >
                <View style={styles.storedCardLeft}>
                  <View style={styles.storedCardIcon}>
                    <MaterialIcons
                      name={card.icon}
                      size={20}
                      color={colors.onSurfaceVariant}
                    />
                  </View>
                  <View>
                    <Text style={styles.storedCardName}>
                      {card.brand} •••• {card.last4}
                    </Text>
                    <Text style={styles.storedCardExpiry}>
                      Expires {card.expiry}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity activeOpacity={0.7} style={styles.moreBtn}>
                  <MaterialIcons
                    name="more-vert"
                    size={20}
                    color={colors.outline}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        {/* ── Digital Wallets ── */}
        <View style={styles.sectionBlock}>
          <Text style={styles.sectionLabel}>Digital Wallets</Text>
          <View style={styles.walletsRow}>
            {/* Apple Pay — enabled */}
            <View style={styles.walletCard}>
              <View style={styles.walletTop}>
                <MaterialIcons
                  name="contactless"
                  size={28}
                  color={colors.onSurface}
                />
                {/* Toggle */}
                <TouchableOpacity
                  style={[styles.toggle, applePay && styles.toggleOn]}
                  onPress={() => setApplePay((v) => !v)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.toggleThumb,
                      applePay && styles.toggleThumbOn,
                    ]}
                  />
                </TouchableOpacity>
              </View>
              <Text style={styles.walletName}>Apple Pay</Text>
            </View>

            {/* Google Pay — not connected */}
            <View style={[styles.walletCard, styles.walletCardDim]}>
              <View style={styles.walletTop}>
                <MaterialIcons
                  name="account-balance-wallet"
                  size={28}
                  color={colors.onSurfaceVariant}
                />
                <TouchableOpacity style={styles.connectBtn} activeOpacity={0.8}>
                  <Text style={styles.connectBtnText}>Connect</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.walletName}>Google Pay</Text>
            </View>
          </View>
        </View>

        {/* ── Add new payment ── */}
        <TouchableOpacity style={styles.addBtn} activeOpacity={0.85}>
          <MaterialIcons name="add" size={22} color={colors.onSecondary} />
          <Text style={styles.addBtnText}>Add New Payment Method</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          Your payment information is encrypted and securely stored.{"\n"}
          Miles never sees your full card details.
        </Text>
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
  scroll: { paddingHorizontal: 20, gap: 28 },

  sectionBlock: { gap: 12 },
  sectionLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 2,
  },

  // Primary card
  primaryCard: {
    backgroundColor: colors.surfaceContainerHigh,
    borderRadius: 24,
    padding: 24,
    gap: 6,
    overflow: "hidden",
  },
  primaryGlow: {
    position: "absolute",
    top: -30,
    right: -30,
    width: 140,
    height: 140,
    borderRadius: 999,
    backgroundColor: `${colors.primary}14`,
  },
  primaryTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  primaryLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  primaryIconBox: {
    backgroundColor: `${colors.primary}20`,
    padding: 8,
    borderRadius: 12,
  },
  primaryBadge: {
    backgroundColor: `${colors.secondary}20`,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  primaryBadgeText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 10,
    color: colors.secondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  primaryActions: { flexDirection: "row", gap: 4 },
  editBtn: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.primary,
    padding: 6,
  },
  removeBtn: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    color: colors.error,
    padding: 6,
  },
  primaryCardName: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 20,
    color: colors.onSurface,
  },
  primaryCardExpiry: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },

  // Stored cards list
  cardList: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 20,
    overflow: "hidden",
  },
  storedCardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
  },
  storedCardBorder: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(64,72,93,0.1)",
  },
  storedCardLeft: { flexDirection: "row", alignItems: "center", gap: 14 },
  storedCardIcon: {
    width: 48,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  storedCardName: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurface,
  },
  storedCardExpiry: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  moreBtn: { padding: 6 },

  // Wallets
  walletsRow: { flexDirection: "row", gap: 12 },
  walletCard: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    backgroundColor: "rgba(163,166,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(64,72,93,0.12)",
    gap: 16,
  },
  walletCardDim: { backgroundColor: colors.surfaceContainerLow },
  walletTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  walletName: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 16,
    color: colors.onSurface,
  },

  // Toggle
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerLowest,
    padding: 2,
    justifyContent: "center",
  },
  toggleOn: { backgroundColor: `${colors.secondary}25` },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: colors.onSurfaceVariant,
  },
  toggleThumbOn: { backgroundColor: colors.secondary, marginLeft: "auto" },

  // Connect button
  connectBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: `${colors.primary}40`,
  },
  connectBtnText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 10,
    color: colors.primary,
    letterSpacing: 1,
  },

  // Add button
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.secondary,
    borderRadius: 20,
    paddingVertical: 18,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 4,
  },
  addBtnText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 14,
    color: colors.onSecondary,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  disclaimer: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.outline,
    textAlign: "center",
    lineHeight: 18,
    opacity: 0.7,
  },
});
