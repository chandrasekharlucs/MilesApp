// src/screens/TopUpScreen.js
//
// HUBBLE-STYLE TOP-UP FLOW
// ─────────────────────────────────────────────────────────────────────────────
// Stage 1 — HALF SHEET (initial state):
//   Shown at 50% screen height.
//   Contains: balance display, amount input, quick-select chips.
//   User taps "Proceed to Pay" OR drags up → expands.
//
// Stage 2 — FULL SHEET (expanded state):
//   Animates to full screen height.
//   Reveals: UPI apps row, divider, saved cards, "Add card" button.
//   This is where Razorpay / Stripe SDK would be integrated.
//
// The animation uses Animated.spring for a natural snap feel.
// ─────────────────────────────────────────────────────────────────────────────

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";

const { height: SCREEN_H, width: SCREEN_W } = Dimensions.get("window");

const HALF_H = SCREEN_H * 0.52; // collapsed sheet height
const FULL_H = SCREEN_H * 0.95; // expanded sheet height

const QUICK_AMOUNTS = [10, 25, 50, 100];

// ─── UPI apps ─────────────────────────────────────────────────────────────────
// In production these open the UPI deep link / Razorpay UPI intent
const UPI_APPS = [
  {
    id: "gpay",
    label: "GPay",
    icon: "account-balance-wallet",
    color: "#4285F4",
  },
  { id: "phonepe", label: "PhonePe", icon: "phone-iphone", color: "#5F259F" },
  { id: "paytm", label: "Paytm", icon: "local-atm", color: "#00B9F1" },
  { id: "bhim", label: "BHIM", icon: "qr-code", color: "#0D47A1" },
];

// ─── Saved cards ──────────────────────────────────────────────────────────────
const SAVED_CARDS = [
  { id: 1, brand: "Visa", last4: "8829", expiry: "12/26", icon: "credit-card" },
  {
    id: 2,
    brand: "Mastercard",
    last4: "4412",
    expiry: "09/25",
    icon: "payments",
  },
];

export default function TopUpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [amount, setAmount] = useState("50.00");
  const [expanded, setExpanded] = useState(false);
  const [activeCard, setActiveCard] = useState(0);

  // Animated sheet height value
  const sheetHeight = useRef(new Animated.Value(HALF_H)).current;

  const expand = () => {
    setExpanded(true);
    Animated.spring(sheetHeight, {
      toValue: FULL_H,
      tension: 60,
      friction: 12,
      useNativeDriver: false,
    }).start();
  };

  const collapse = () => {
    setExpanded(false);
    Animated.spring(sheetHeight, {
      toValue: HALF_H,
      tension: 60,
      friction: 12,
      useNativeDriver: false,
    }).start();
  };

  // Pan responder for drag-to-expand gesture
  const lastGesture = useRef(0);
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 8,
      onPanResponderMove: (_, g) => {
        if (g.dy < -20 && !expanded) expand();
        if (g.dy > 40 && expanded) collapse();
      },
    }),
  ).current;

  const balance = 142.5;
  const newBalance = (balance + parseFloat(amount || "0")).toFixed(2);

  return (
    <View style={styles.screen}>
      {/* ── Background: balance hero ── */}
      <View style={styles.bg}>
        <View style={styles.bgGlow} pointerEvents="none" />
        <View style={[styles.bgContent, { paddingTop: insets.top + 60 }]}>
          <Text style={styles.bgLabel}>Current Balance</Text>
          <View style={styles.bgAmountRow}>
            <Text style={styles.bgCurrency}>$</Text>
            <Text style={styles.bgAmount}>{balance.toFixed(2)}</Text>
          </View>
          {expanded && parseFloat(amount) > 0 && (
            <Animated.Text style={styles.bgNewBalance}>
              → ${newBalance} after top-up
            </Animated.Text>
          )}
        </View>

        {/* Close button */}
        <TouchableOpacity
          style={[styles.closeBtn, { top: insets.top + 12 }]}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <MaterialIcons name="close" size={20} color={colors.onSurface} />
        </TouchableOpacity>
      </View>

      {/* ── Animated sheet ── */}
      <Animated.View
        style={[styles.sheet, { height: sheetHeight }]}
        {...panResponder.panHandlers}
      >
        {/* Drag handle */}
        <View style={styles.sheetHandle} />

        {/* ── Stage 1 content: amount input (always visible) ── */}
        <View style={styles.amountSection}>
          {!expanded && <Text style={styles.sheetTitle}>Top Up Wallet</Text>}

          {/* Amount input */}
          <View style={styles.amountInputBox}>
            <Text style={styles.amountCurrency}>$</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              selectTextOnFocus
              onFocus={expand}
              placeholder="0.00"
              placeholderTextColor={`${colors.onSurface}30`}
            />
          </View>
          <Text style={styles.kinteticLabel}>
            <MaterialIcons
              name="bolt"
              size={11}
              color={`${colors.primary}80`}
            />{" "}
            Instant Kinetic Load
          </Text>

          {/* Quick-select chips */}
          <View style={styles.quickRow}>
            {QUICK_AMOUNTS.map((q) => {
              const isActive = parseFloat(amount) === q;
              return (
                <TouchableOpacity
                  key={q}
                  style={[styles.quickChip, isActive && styles.quickChipActive]}
                  onPress={() => {
                    setAmount(q.toFixed(2));
                    expand();
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.quickChipText,
                      isActive && styles.quickChipTextActive,
                    ]}
                  >
                    +${q}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Summary */}
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Top up amount</Text>
              <Text style={styles.summaryVal}>
                ${parseFloat(amount || 0).toFixed(2)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Processing fee</Text>
              <Text style={[styles.summaryVal, { color: colors.secondary }]}>
                Free
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.summaryTotalKey}>Total charged</Text>
              <Text style={styles.summaryTotalVal}>
                ${parseFloat(amount || 0).toFixed(2)}
              </Text>
            </View>
          </View>

          {/* Proceed button — only visible in collapsed state */}
          {!expanded && (
            <TouchableOpacity
              style={styles.proceedBtn}
              onPress={expand}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={[colors.secondary, "#b0d075"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.proceedGradient}
              >
                <Text style={styles.proceedText}>Proceed to Pay</Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={20}
                  color={colors.onSecondary}
                />
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {/* ── Stage 2 content: payment methods (only visible expanded) ── */}
        {expanded && (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[
              styles.paymentScroll,
              { paddingBottom: insets.bottom + 24 },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* ── UPI section ── */}
            <View style={styles.upiSection}>
              <View style={styles.methodHeaderRow}>
                <View style={styles.methodDividerLine} />
                <Text style={styles.methodDividerText}>Pay via UPI</Text>
                <View style={styles.methodDividerLine} />
              </View>

              <View style={styles.upiGrid}>
                {UPI_APPS.map((app) => (
                  <TouchableOpacity
                    key={app.id}
                    style={styles.upiApp}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[
                        styles.upiIconBox,
                        { backgroundColor: `${app.color}20` },
                      ]}
                    >
                      <MaterialIcons
                        name={app.icon}
                        size={24}
                        color={app.color}
                      />
                    </View>
                    <Text style={styles.upiLabel}>{app.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* UPI ID input */}
              <View style={styles.upiIdRow}>
                <TextInput
                  style={styles.upiIdInput}
                  placeholder="Enter UPI ID (name@upi)"
                  placeholderTextColor={colors.outline}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.upiVerifyBtn}
                  activeOpacity={0.85}
                >
                  <Text style={styles.upiVerifyText}>Verify</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* ── Cards section ── */}
            <View style={styles.cardsSection}>
              <View style={styles.methodHeaderRow}>
                <View style={styles.methodDividerLine} />
                <Text style={styles.methodDividerText}>
                  Debit / Credit Card
                </Text>
                <View style={styles.methodDividerLine} />
              </View>

              {SAVED_CARDS.map((card, i) => (
                <TouchableOpacity
                  key={card.id}
                  style={[
                    styles.cardRow,
                    activeCard === i && styles.cardRowActive,
                  ]}
                  onPress={() => setActiveCard(i)}
                  activeOpacity={0.85}
                >
                  <View style={styles.cardLeft}>
                    <View
                      style={[
                        styles.cardIconBox,
                        activeCard === i && {
                          backgroundColor: `${colors.primary}20`,
                        },
                      ]}
                    >
                      <MaterialIcons
                        name={card.icon}
                        size={20}
                        color={
                          activeCard === i
                            ? colors.primary
                            : colors.onSurfaceVariant
                        }
                      />
                    </View>
                    <View>
                      <Text style={styles.cardBrand}>
                        {card.brand} •••• {card.last4}
                      </Text>
                      <Text style={styles.cardExpiry}>
                        Expires {card.expiry}
                      </Text>
                    </View>
                  </View>
                  {activeCard === i && (
                    <View style={styles.cardCheckCircle}>
                      <MaterialIcons
                        name="check"
                        size={14}
                        color={colors.onSecondary}
                      />
                    </View>
                  )}
                </TouchableOpacity>
              ))}

              {/* Add new card */}
              <TouchableOpacity
                style={styles.addCardBtn}
                activeOpacity={0.8}
                onPress={() => router.push("payment-methods")}
              >
                <MaterialIcons
                  name="add-card"
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.addCardText}>Add New Card</Text>
              </TouchableOpacity>
            </View>

            {/* ── Pay now CTA ── */}
            <TouchableOpacity activeOpacity={0.85}>
              <LinearGradient
                colors={[colors.secondary, "#b0d075"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.payNowBtn}
              >
                <Text style={styles.payNowText}>
                  Pay ${parseFloat(amount || 0).toFixed(2)}
                </Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={20}
                  color={colors.onSecondary}
                />
              </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.razorpayNote}>
              🔒 Secured by Razorpay · 256-bit SSL encryption
            </Text>
          </ScrollView>
        )}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceDim },

  // Background hero
  bg: { ...StyleSheet.absoluteFillObject, backgroundColor: colors.surfaceDim },
  bgGlow: {
    position: "absolute",
    top: 40,
    left: -60,
    width: 280,
    height: 280,
    borderRadius: 999,
    backgroundColor: `${colors.primary}14`,
  },
  bgContent: { paddingHorizontal: 28 },
  bgLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 3,
    marginBottom: 8,
  },
  bgAmountRow: { flexDirection: "row", alignItems: "flex-start", gap: 4 },
  bgCurrency: {
    fontFamily: fonts.headline,
    fontSize: 26,
    color: colors.primary,
    marginTop: 10,
  },
  bgAmount: {
    fontFamily: fonts.headlineBlack,
    fontSize: 62,
    color: colors.onSurface,
    letterSpacing: -2,
    lineHeight: 68,
  },
  bgNewBalance: {
    fontFamily: fonts.bodyMedium,
    fontSize: 15,
    color: colors.secondary,
    marginTop: 8,
  },
  closeBtn: {
    position: "absolute",
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },

  // Sheet
  sheet: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceContainerHigh,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 20,
  },
  sheetHandle: {
    width: 44,
    height: 4,
    borderRadius: 999,
    backgroundColor: colors.outlineVariant,
    alignSelf: "center",
    marginTop: 14,
    marginBottom: 8,
  },

  // Amount section
  amountSection: { paddingHorizontal: 24, gap: 12 },
  sheetTitle: {
    fontFamily: fonts.headlineBlack,
    fontSize: 22,
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  amountInputBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 24,
    gap: 8,
  },
  amountCurrency: {
    fontFamily: fonts.headline,
    fontSize: 32,
    color: colors.primary,
  },
  amountInput: {
    fontFamily: fonts.headlineBlack,
    fontSize: 60,
    color: colors.onSurface,
    letterSpacing: -2,
    lineHeight: 68,
    minWidth: 120,
    textAlign: "center",
  },
  kinteticLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 10,
    color: `${colors.primary}80`,
    textTransform: "uppercase",
    letterSpacing: 2,
    textAlign: "center",
  },

  // Quick chips
  quickRow: { flexDirection: "row", gap: 10 },
  quickChip: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
  },
  quickChipActive: {
    backgroundColor: `${colors.primary}20`,
    borderWidth: 1,
    borderColor: `${colors.primary}40`,
  },
  quickChipText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurfaceVariant,
  },
  quickChipTextActive: { color: colors.primary },

  // Summary
  summary: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryKey: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
  },
  summaryVal: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    color: colors.onSurface,
  },
  summaryTotal: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(64,72,93,0.12)",
  },
  summaryTotalKey: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 15,
    color: colors.onSurface,
  },
  summaryTotalVal: {
    fontFamily: fonts.headlineBlack,
    fontSize: 17,
    color: colors.onSurface,
  },

  // Proceed button
  proceedBtn: { borderRadius: 20, overflow: "hidden" },
  proceedGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  proceedText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 17,
    color: colors.onSecondary,
  },

  // Payment scroll
  paymentScroll: { paddingHorizontal: 24, gap: 8 },

  // Method divider
  methodHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 12,
  },
  methodDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(64,72,93,0.18)",
  },
  methodDividerText: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },

  // UPI
  upiSection: { gap: 0 },
  upiGrid: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    marginBottom: 14,
  },
  upiApp: { alignItems: "center", gap: 8, flex: 1 },
  upiIconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  upiLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.onSurface,
  },
  upiIdRow: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    padding: 4,
    paddingLeft: 16,
    alignItems: "center",
    marginTop: 4,
  },
  upiIdInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.onSurface,
    paddingVertical: 12,
  },
  upiVerifyBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  upiVerifyText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 13,
    color: colors.onPrimaryFixed,
  },

  // Cards
  cardsSection: { gap: 0 },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: 18,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  cardRowActive: {
    borderColor: `${colors.primary}40`,
    backgroundColor: colors.surfaceContainer,
  },
  cardLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  cardIconBox: {
    width: 44,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBrand: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 14,
    color: colors.onSurface,
  },
  cardExpiry: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
    marginTop: 2,
  },
  cardCheckCircle: {
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: colors.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  addCardBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: `${colors.primary}30`,
    borderStyle: "dashed",
    justifyContent: "center",
    marginBottom: 8,
  },
  addCardText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 13,
    color: colors.primary,
  },

  // Pay now
  payNowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 20,
    borderRadius: 20,
    shadowColor: colors.secondary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 6,
    marginTop: 8,
  },
  payNowText: {
    fontFamily: fonts.headlineBlack,
    fontSize: 18,
    color: colors.onSecondary,
  },

  razorpayNote: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.outline,
    textAlign: "center",
    marginTop: 4,
  },
});
