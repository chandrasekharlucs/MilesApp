// screens/BillingHistoryScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackHeader from "../components/BackHeader";
import { fonts } from "../constants/colors";
import { BILLING_TRANSACTIONS, WALLET } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";

// ─────────────────────────────────────────────────────────────────────────────
// Filter definitions
// ─────────────────────────────────────────────────────────────────────────────
const FILTERS = [
  {
    id: "month",
    label: "This month",
    getStartDate: (now) => new Date(now.getFullYear(), now.getMonth(), 1),
  },
  {
    id: "3months",
    label: "3 months",
    getStartDate: (now) => new Date(now.getFullYear(), now.getMonth() - 2, 1),
  },
  {
    id: "year",
    label: "This year",
    getStartDate: (now) => new Date(now.getFullYear(), 0, 1),
  },
  {
    id: "all",
    label: "All time",
    getStartDate: () => null,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Type → icon + color mapping
// ─────────────────────────────────────────────────────────────────────────────
const TYPE_CONFIG = {
  charging: { icon: "bolt", tone: "negative" },
  topup: { icon: "add-circle-outline", tone: "positive" },
  refund: { icon: "replay", tone: "positive" },
  bonus: { icon: "card-giftcard", tone: "positive" },
};

// ─────────────────────────────────────────────────────────────────────────────
// Format amount as ₹ with thousands separator and sign
// ─────────────────────────────────────────────────────────────────────────────
function formatAmount(n) {
  const abs = Math.abs(n);
  const formatted = abs.toLocaleString("en-IN");
  return n < 0 ? `-₹${formatted}` : `+₹${formatted}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Transaction row
// ─────────────────────────────────────────────────────────────────────────────
function TransactionRow({ item, isLast, colors, styles }) {
  const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.charging;
  const isPositive = item.amount > 0;

  const iconColor = isPositive ? colors.accent : colors.error;
  const iconBg = isPositive ? colors.tileGreen : "rgba(255, 90, 95, 0.12)";

  return (
    <View style={[styles.row, !isLast && styles.rowDivider]}>
      <View style={[styles.iconTile, { backgroundColor: iconBg }]}>
        <MaterialIcons name={config.icon} size={18} color={iconColor} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={styles.rowSub} numberOfLines={1}>
          {item.sub}
        </Text>
        <View style={styles.rowMetaRow}>
          <Text style={styles.rowDate}>{item.date}</Text>
          {item.status && item.status !== "Completed" && (
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>{item.status}</Text>
            </View>
          )}
        </View>
      </View>

      <Text
        style={[
          styles.rowAmount,
          { color: isPositive ? colors.accent : colors.textPrimary },
        ]}
      >
        {formatAmount(item.amount)}
      </Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Empty state
// ─────────────────────────────────────────────────────────────────────────────
function EmptyState({ onClear, colors, styles }) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}>
        <MaterialIcons
          name="receipt-long"
          size={26}
          color={colors.textTertiary}
        />
      </View>
      <Text style={styles.emptyTitle}>No transactions in this range</Text>
      <Text style={styles.emptySub}>
        Try a wider time range to see your billing history
      </Text>
      <TouchableOpacity
        style={styles.emptyBtn}
        onPress={onClear}
        activeOpacity={0.85}
      >
        <Text style={styles.emptyBtnText}>Show all time</Text>
      </TouchableOpacity>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Screen
// ─────────────────────────────────────────────────────────────────────────────
export default function BillingHistoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [filterIndex, setFilterIndex] = useState(0);
  const activeFilter = FILTERS[filterIndex];

  // ── Filter pipeline ─────────────────────────────────────────────────────
  const filteredTransactions = useMemo(() => {
    const now = new Date();
    const start = activeFilter.getStartDate(now);

    if (!start) return BILLING_TRANSACTIONS;

    return BILLING_TRANSACTIONS.filter((t) => {
      const ts = new Date(t.timestamp);
      return ts >= start && ts <= now;
    });
  }, [activeFilter]);

  // ── Summary: money in / money out for the filtered range ────────────────
  const totals = useMemo(() => {
    let moneyIn = 0;
    let moneyOut = 0;
    filteredTransactions.forEach((t) => {
      if (t.amount > 0) moneyIn += t.amount;
      else moneyOut += Math.abs(t.amount);
    });
    return { moneyIn, moneyOut };
  }, [filteredTransactions]);

  const handleClear = () => {
    const allTimeIndex = FILTERS.findIndex((f) => f.id === "all");
    setFilterIndex(allTimeIndex);
  };

  return (
    <View style={styles.screen}>
      <BackHeader title="Billing history" onBack={() => router.back()} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Wallet balance banner ───────────────────────────────────── */}
        <View style={styles.walletCard}>
          <View style={styles.walletIcon}>
            <MaterialIcons
              name="account-balance-wallet"
              size={20}
              color={colors.accent}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.walletLabel}>CURRENT BALANCE</Text>
            <Text style={styles.walletValue}>₹{WALLET.balance.toFixed(2)}</Text>
          </View>
        </View>

        {/* ── Summary (money in / out) ─────────────────────────────────── */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>MONEY IN</Text>
            <View style={styles.summaryValueRow}>
              <Text style={[styles.summaryValue, { color: colors.accent }]}>
                ₹{totals.moneyIn.toLocaleString("en-IN")}
              </Text>
            </View>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>MONEY OUT</Text>
            <View style={styles.summaryValueRow}>
              <Text style={styles.summaryValue}>
                ₹{totals.moneyOut.toLocaleString("en-IN")}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Filters ──────────────────────────────────────────────────── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
        >
          {FILTERS.map((f, i) => {
            const active = filterIndex === i;
            return (
              <TouchableOpacity
                key={f.id}
                style={[styles.filterChip, active && styles.filterChipActive]}
                onPress={() => setFilterIndex(i)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    active && styles.filterChipTextActive,
                  ]}
                >
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Count ────────────────────────────────────────────────────── */}
        <Text style={styles.countLabel}>
          {filteredTransactions.length}{" "}
          {filteredTransactions.length === 1 ? "transaction" : "transactions"}
        </Text>

        {/* ── List ─────────────────────────────────────────────────────── */}
        {filteredTransactions.length === 0 ? (
          <EmptyState onClear={handleClear} colors={colors} styles={styles} />
        ) : (
          <View style={styles.listCard}>
            {filteredTransactions.map((t, i) => (
              <TransactionRow
                key={t.id}
                item={t}
                isLast={i === filteredTransactions.length - 1}
                colors={colors}
                styles={styles}
              />
            ))}
          </View>
        )}

        <Text style={styles.footnote}>
          For invoice downloads or tax documents, contact support.
        </Text>
      </ScrollView>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles factory
// ─────────────────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 16 },

    // Wallet banner
    walletCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    walletIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    walletLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1.2,
    },
    walletValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: colors.textPrimary,
      letterSpacing: -0.5,
      marginTop: 2,
    },

    // Summary
    summaryCard: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    summaryItem: { flex: 1, gap: 6 },
    summaryDivider: {
      width: 1,
      backgroundColor: colors.border,
      marginHorizontal: 12,
    },
    summaryLabel: {
      fontFamily: fonts.body,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1,
    },
    summaryValueRow: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: 3,
    },
    summaryValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },

    // Filters
    filtersRow: { gap: 8 },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterChipActive: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    filterChipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
    },
    filterChipTextActive: {
      color: colors.accentText,
      fontFamily: fonts.bodySemiBold,
    },

    // Count label
    countLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
      marginTop: 4,
    },

    // List
    listCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 16,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    iconTile: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    rowTitle: {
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
    rowMetaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginTop: 4,
    },
    rowDate: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
    },
    statusPill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 6,
      backgroundColor: colors.accentMuted,
    },
    statusPillText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 9,
      color: colors.accent,
      letterSpacing: 0.5,
      textTransform: "uppercase",
    },
    rowAmount: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 14,
    },

    // Empty state
    emptyState: {
      alignItems: "center",
      gap: 8,
      paddingVertical: 40,
      paddingHorizontal: 24,
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 18,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    emptyTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.textPrimary,
      marginTop: 4,
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 18,
    },
    emptyBtn: {
      marginTop: 12,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
    },
    emptyBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
    },

    // Footnote
    footnote: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      textAlign: "center",
      lineHeight: 16,
      marginTop: 8,
      paddingHorizontal: 20,
    },
  });
