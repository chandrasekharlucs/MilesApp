// src/screens/RfidScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";

// Mock — swap for backend data when the RFID module is ready.
const MOCK_RFID = {
  number: "4492 8812 0034",
  expiry: "12/26",
  status: "active", // "active" | "inactive" | "expired"
};

export default function RfidScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const isActive = MOCK_RFID.status === "active";

  const handleApplyNew = () => {
    Alert.alert(
      "Apply for a new card",
      "RFID card requests will be available soon.",
    );
  };

  const handleDeactivate = () => {
    Alert.alert(
      "Deactivate card",
      `Are you sure you want to deactivate ${MOCK_RFID.number}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Deactivate",
          style: "destructive",
          onPress: () => {
            // TODO: call API to deactivate
          },
        },
      ],
    );
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>RFID card</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.intro}>
          Tap your Miles Pass on any supported charger to start a session
          instantly.
        </Text>

        {/* Card */}
        <View style={styles.rfidCard}>
          <View style={styles.rfidTop}>
            <View>
              <Text style={styles.rfidLabel}>MILES PASS</Text>
              <Text style={styles.rfidNumber}>{MOCK_RFID.number}</Text>
            </View>
            <MaterialIcons name="contactless" size={28} color={colors.accent} />
          </View>
          <View style={styles.rfidBottom}>
            <View style={styles.rfidStatus}>
              <View
                style={[
                  styles.rfidStatusDot,
                  { backgroundColor: isActive ? colors.accent : colors.error },
                ]}
              />
              <Text
                style={[
                  styles.rfidStatusText,
                  { color: isActive ? colors.accent : colors.error },
                ]}
              >
                {isActive ? "Active" : "Inactive"}
              </Text>
            </View>
            <Text style={styles.rfidExpiry}>EXP {MOCK_RFID.expiry}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.actionBtn}
          activeOpacity={0.8}
          onPress={handleApplyNew}
        >
          <MaterialIcons name="add-card" size={18} color={colors.textPrimary} />
          <Text style={styles.actionBtnText}>Apply for a new card</Text>
          <MaterialIcons
            name="chevron-right"
            size={18}
            color={colors.textTertiary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.dangerBtn}
          activeOpacity={0.8}
          onPress={handleDeactivate}
          disabled={!isActive}
        >
          <MaterialIcons name="block" size={18} color={colors.error} />
          <Text style={styles.dangerBtnText}>
            {isActive ? "Deactivate card" : "Card already inactive"}
          </Text>
        </TouchableOpacity>

        <View style={styles.infoBlock}>
          <MaterialIcons
            name="info-outline"
            size={16}
            color={colors.textTertiary}
          />
          <Text style={styles.infoText}>
            Lost your card? Deactivate it here and contact support to order a
            replacement.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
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
      borderRadius: 20,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    headerTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },

    scroll: { paddingHorizontal: 20, gap: 16, paddingTop: 8 },

    intro: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 20,
    },

    rfidCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 24,
    },
    rfidTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    rfidLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
      letterSpacing: 2,
    },
    rfidNumber: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
      letterSpacing: 2,
      marginTop: 8,
    },
    rfidBottom: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    rfidStatus: { flexDirection: "row", alignItems: "center", gap: 6 },
    rfidStatusDot: { width: 6, height: 6, borderRadius: 3 },
    rfidStatusText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
    },
    rfidExpiry: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },

    actionBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionBtnText: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textPrimary,
    },

    dangerBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.surface,
      borderRadius: 14,
      padding: 16,
      borderWidth: 1,
      borderColor: "rgba(255, 90, 95, 0.25)",
    },
    dangerBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.error,
    },

    infoBlock: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      paddingHorizontal: 4,
      marginTop: 4,
    },
    infoText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      lineHeight: 18,
    },
  });
