// src/screens/TopUpScreen.js
// src/screens/TopUpScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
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
import { usePayment } from "../hooks/usePayment"; // ← NEW
import { useTheme } from "../hooks/useTheme";

export default function TopUpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Selected method lives in context — PaymentMethods writes it before
  // calling router.back(), so this updates automatically when we return.
  const { selectedMethod } = usePayment();

  const [amount, setAmount] = useState("500");
  const parsed = parseFloat(amount) || 0;
  const newBalance = (WALLET.balance + parsed).toFixed(2);

  // Display label precedence: explicit choice > first saved card > placeholder
  const defaultCard = SAVED_CARDS[0];
  const defaultLabel = defaultCard
    ? `${defaultCard.brand} •••• ${defaultCard.last4}`
    : "Select method";
  const payUsingLabel = selectedMethod?.label || defaultLabel;

  // Plain push — PaymentMethods calls router.back() when a method is picked,
  // so we pop back to this same TopUp instance (no duplicate screen).
  const handlePayUsing = () => {
    router.push({
      pathname: "/payment-methods",
      params: { mode: "select" },
    });
  };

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
            { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 140 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.currentBalance}>
            Current balance{" "}
            <Text style={styles.currentBalanceValue}>
              ₹{WALLET.balance.toFixed(2)}
            </Text>
          </Text>

          <View style={styles.amountBlock}>
            <Text style={styles.amountLabel}>Enter amount to add</Text>

            <View style={styles.amountInputRow}>
              <Text style={styles.currencySign}>₹</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={(t) => setAmount(t.replace(/[^0-9]/g, ""))}
                keyboardType="number-pad"
                selectTextOnFocus
                placeholder="0"
                placeholderTextColor={colors.textDisabled}
                maxLength={7}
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
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        active && styles.quickChipTextActive,
                      ]}
                    >
                      ₹{q.toLocaleString("en-IN")}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {parsed > 0 && (
              <Text style={styles.newBalance}>
                New balance will be{" "}
                <Text style={styles.newBalanceValue}>₹{newBalance}</Text>
              </Text>
            )}
          </View>

          <View style={styles.divider} />

          <View style={styles.noteBlock}>
            <Text style={styles.noteLabel}>NOTE</Text>

            <View style={styles.noteItem}>
              <View style={styles.noteDot} />
              <Text style={styles.noteText}>
                Wallet balance is valid for 1 year from the date of top-up.
              </Text>
            </View>

            <View style={styles.noteItem}>
              <View style={styles.noteDot} />
              <Text style={styles.noteText}>
                Usable across all charging networks available on Miles.
              </Text>
            </View>

            <View style={styles.noteItem}>
              <View style={styles.noteDot} />
              <Text style={styles.noteText}>
                Cannot be transferred to a bank account as per RBI guidelines.{" "}
                <Text style={styles.noteLink}>Read T&Cs</Text>
              </Text>
            </View>
          </View>

          <View style={styles.illustration}>
            <MaterialIcons
              name="account-balance-wallet"
              size={72}
              color={colors.surfaceElevated}
            />
            <Text style={styles.illustrationText}>
              Enjoy seamless{"\n"}single tap payments
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
          <TouchableOpacity
            style={styles.payUsingBtn}
            onPress={handlePayUsing}
            activeOpacity={0.75}
          >
            <View style={styles.payUsingHeader}>
              <Text style={styles.payUsingLabel}>PAY USING</Text>
              <MaterialIcons
                name="arrow-drop-up"
                size={16}
                color={colors.textTertiary}
              />
            </View>
            <Text style={styles.payUsingValue} numberOfLines={1}>
              {payUsingLabel}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.payBtn, parsed <= 0 && { opacity: 0.4 }]}
            disabled={parsed <= 0}
            activeOpacity={0.9}
          >
            <View>
              <Text style={styles.payBtnAmount}>₹{parsed.toFixed(2)}</Text>
              <Text style={styles.payBtnLabel}>TOTAL</Text>
            </View>
            <Text style={styles.payBtnText}>Add money</Text>
            <MaterialIcons
              name="arrow-forward-ios"
              size={14}
              color={colors.accentText}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// styles: unchanged — paste your existing createStyles() here

// ─────────────────────────────────────────────────────────────────────────────
// Styles — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 24, gap: 24 },
    currentBalance: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: 8,
    },
    currentBalanceValue: {
      fontFamily: fonts.bodySemiBold,
      color: colors.textPrimary,
    },
    amountBlock: { gap: 20, alignItems: "center" },
    amountLabel: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: "center",
    },
    amountInputRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
    },
    currencySign: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 32,
      color: colors.textPrimary,
      marginTop: 6,
    },
    amountInput: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 56,
      color: colors.textPrimary,
      letterSpacing: -2.5,
      lineHeight: 62,
      minWidth: 100,
      textAlign: "center",
      padding: 0,
    },
    quickRow: { flexDirection: "row", gap: 10, justifyContent: "center" },
    quickChip: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.surface,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    quickChipActive: {
      backgroundColor: colors.accentMuted,
      borderColor: colors.accent,
    },
    quickChipText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    quickChipTextActive: { color: colors.accent },
    newBalance: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: -4,
    },
    newBalanceValue: {
      fontFamily: fonts.bodySemiBold,
      color: colors.accent,
    },
    divider: {
      height: 1,
      backgroundColor: colors.borderLight,
      marginHorizontal: -24,
    },
    noteBlock: { gap: 12 },
    noteLabel: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 2,
    },
    noteItem: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    noteDot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.textTertiary,
      marginTop: 8,
      flexShrink: 0,
    },
    noteText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    noteLink: { color: colors.accent, fontFamily: fonts.bodyMedium },
    illustration: {
      alignItems: "center",
      gap: 16,
      paddingVertical: 32,
      opacity: 0.55,
    },
    illustrationText: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textTertiary,
      textAlign: "center",
      letterSpacing: -0.5,
      lineHeight: 28,
    },
    stickyBar: {
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    payUsingBtn: { flex: 1, paddingVertical: 4 },
    payUsingHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    payUsingLabel: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1.4,
    },
    payUsingValue: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
      marginTop: 3,
    },
    payBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      height: 56,
      paddingHorizontal: 20,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    payBtnAmount: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: colors.accentText,
      letterSpacing: -0.3,
    },
    payBtnLabel: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 9,
      color: colors.accentText,
      letterSpacing: 1,
      opacity: 0.75,
      marginTop: 1,
    },
    payBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
  });
