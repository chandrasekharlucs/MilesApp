// src/screens/TopUpScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import { fonts } from "../constants/colors";
import {
  QUICK_TOPUP_AMOUNTS,
  SAVED_CARDS,
  WALLET,
} from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

export default function TopUpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [amount, setAmount] = useState("500");
  const [activeCard, setActiveCard] = useState(0);
  const parsed = parseFloat(amount) || 0;
  const newBalance = (WALLET.balance + parsed).toFixed(2);

  return (
    <View style={styles.screen}>
      <BackHeader title="Add money" onBack={() => router.back()} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Balance */}
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>CURRENT BALANCE</Text>
            <Text style={styles.balanceValue}>
              ₹{WALLET.balance.toFixed(2)}
            </Text>
            {parsed > 0 && (
              <Text style={styles.newBalance}>
                New balance:{" "}
                <Text style={{ color: colors.accent }}>₹{newBalance}</Text>
              </Text>
            )}
          </View>

          {/* Amount */}
          <View style={styles.amountBlock}>
            <Text style={styles.label}>AMOUNT</Text>
            <View style={styles.amountInputWrapper}>
              <Text style={styles.currencySign}>₹</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                keyboardType="number-pad"
                selectTextOnFocus
                placeholder="0"
                placeholderTextColor={colors.textTertiary}
              />
            </View>

            <View style={styles.quickRow}>
              {QUICK_TOPUP_AMOUNTS.map((q) => {
                const active = parseFloat(amount) === q;
                return (
                  <TouchableOpacity
                    key={q}
                    style={[styles.quickChip, active && styles.quickChipActive]}
                    onPress={() => setAmount(q.toString())}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        active && styles.quickChipTextActive,
                      ]}
                    >
                      +₹{q}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Payment */}
          <View style={styles.section}>
            <Text style={styles.label}>PAY WITH</Text>
            <View style={styles.cardList}>
              {SAVED_CARDS.map((c, i) => {
                const active = activeCard === i;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.cardRow,
                      i < SAVED_CARDS.length - 1 && styles.rowDivider,
                    ]}
                    onPress={() => setActiveCard(i)}
                    activeOpacity={0.8}
                  >
                    <View
                      style={[styles.cardIcon, active && styles.cardIconActive]}
                    >
                      <MaterialIcons
                        name={c.icon}
                        size={18}
                        color={active ? colors.accent : colors.textSecondary}
                      />
                    </View>
                    <Text style={styles.cardName}>
                      {c.brand} •••• {c.last4}
                    </Text>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active && <View style={styles.radioInner} />}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.addCardBtn}
              activeOpacity={0.8}
              onPress={() => router.push("/payment-methods")}
            >
              <MaterialIcons name="add" size={18} color={colors.accent} />
              <Text style={styles.addCardText}>Add new card</Text>
            </TouchableOpacity>
          </View>

          {/* Summary */}
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Amount</Text>
              <Text style={styles.summaryVal}>₹{parsed.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Processing fee</Text>
              <Text style={[styles.summaryVal, { color: colors.accent }]}>
                Free
              </Text>
            </View>
            <View style={[styles.summaryRow, styles.summaryTotal]}>
              <Text style={styles.summaryTotalKey}>Total</Text>
              <Text style={styles.summaryTotalVal}>₹{parsed.toFixed(2)}</Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.payBtn, parsed <= 0 && { opacity: 0.4 }]}
            disabled={parsed <= 0}
            activeOpacity={0.9}
          >
            <Text style={styles.payBtnText}>Pay ₹{parsed.toFixed(2)}</Text>
          </TouchableOpacity>

          <View style={styles.secureRow}>
            <MaterialIcons name="lock" size={12} color={colors.textTertiary} />
            <Text style={styles.secureText}>
              Secured by Razorpay • 256-bit SSL encryption
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 20 },

    // Balance card
    balanceCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 6,
    },
    balanceLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
    },
    balanceValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 38,
      color: colors.textPrimary,
      letterSpacing: -1.5,
      lineHeight: 42,
    },
    newBalance: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },

    // Amount
    amountBlock: { gap: 12 },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
      marginLeft: 4,
    },
    amountInputWrapper: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      backgroundColor: colors.surface,
      borderRadius: 18,
      paddingVertical: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    currencySign: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 28,
      color: colors.textSecondary,
    },
    amountInput: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 48,
      color: colors.textPrimary,
      letterSpacing: -2,
      lineHeight: 52,
      minWidth: 100,
      textAlign: "center",
    },

    // Quick amounts
    quickRow: { flexDirection: "row", gap: 8 },
    quickChip: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    quickChipActive: {
      backgroundColor: colors.accentMuted,
      borderColor: colors.accent,
    },
    quickChipText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textSecondary,
    },
    quickChipTextActive: { color: colors.accent },

    // Payment section
    section: { gap: 12 },
    cardList: {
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
    cardRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
    },
    cardIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    cardIconActive: { backgroundColor: colors.tileGreen },
    cardName: {
      flex: 1,
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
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
    radioActive: { borderColor: colors.accent },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.accent,
    },

    // Add card button
    addCardBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 46,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentMuted,
    },
    addCardText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
    },

    // Summary
    summary: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 10,
    },
    summaryRow: { flexDirection: "row", justifyContent: "space-between" },
    summaryKey: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
    },
    summaryVal: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textPrimary,
    },
    summaryTotal: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
      marginTop: 4,
    },
    summaryTotalKey: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    summaryTotalVal: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 17,
      color: colors.textPrimary,
    },

    // Pay button
    payBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 4,
    },
    payBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },

    // Secure footer
    secureRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      marginTop: 4,
    },
    secureText: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },
  });
