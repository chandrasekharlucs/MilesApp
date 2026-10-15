// src/screens/PaymentMethodsScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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
import { useTheme } from "../hooks/useTheme";
export default function PaymentMethodsScreen() {
  const insets = useSafeAreaInsets();
  const [applePay, setApplePay] = useState(true);
  const { colors } = useTheme();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.screen}>
      <BackHeader title="Payment methods" onBack={() => router.back()} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Saved cards</Text>
        <View style={styles.cardList}>
          {SAVED_CARDS.map((c, i) => (
            <TouchableOpacity
              key={c.id}
              style={[
                styles.cardRow,
                i < SAVED_CARDS.length - 1 && styles.rowDivider,
              ]}
              activeOpacity={0.8}
            >
              <View style={styles.cardIcon}>
                <MaterialIcons
                  name={c.icon}
                  size={20}
                  color={colors.textSecondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.cardNameRow}>
                  <Text style={styles.cardName}>
                    {c.brand} •••• {c.last4}
                  </Text>
                  {c.isPrimary && (
                    <View style={styles.primaryBadge}>
                      <Text style={styles.primaryBadgeText}>Primary</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.cardExpiry}>
                  {c.type} • Expires {c.expiry}
                </Text>
              </View>
              <MaterialIcons
                name="more-horiz"
                size={20}
                color={colors.textTertiary}
              />
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.addBtn} activeOpacity={0.8}>
          <MaterialIcons name="add" size={18} color={colors.accent} />
          <Text style={styles.addBtnText}>Add new card</Text>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>
          Digital wallets
        </Text>
        <View style={styles.cardList}>
          <View style={[styles.cardRow, styles.rowDivider]}>
            <View style={styles.cardIcon}>
              <MaterialIcons
                name="contactless"
                size={20}
                color={colors.textSecondary}
              />
            </View>
            <Text style={styles.walletName}>Apple Pay</Text>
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
          <TouchableOpacity style={styles.cardRow} activeOpacity={0.8}>
            <View style={styles.cardIcon}>
              <MaterialIcons
                name="account-balance-wallet"
                size={20}
                color={colors.textSecondary}
              />
            </View>
            <Text style={styles.walletName}>Google Pay</Text>
            <Text style={styles.connectLink}>Connect</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.disclaimer}>
          Payments are encrypted and securely processed. Miles never stores your
          full card details.
        </Text>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 12 },

    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
      marginTop: 8,
    },
    cardList: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    cardRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    cardIcon: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    cardNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    cardName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    primaryBadge: {
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    primaryBadgeText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 9,
      color: colors.accent,
      letterSpacing: 0.5,
    },
    cardExpiry: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    walletName: {
      flex: 1,
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    connectLink: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.accent,
    },
    addBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 50,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      backgroundColor: colors.accentMuted,
      marginTop: 4,
    },
    addBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accent,
    },

    disclaimer: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      textAlign: "center",
      lineHeight: 18,
      marginTop: 16,
      paddingHorizontal: 16,
    },
  });
