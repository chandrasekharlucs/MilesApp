import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConfirmModal from "../components/ConfirmModal";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useRfidStore } from "../store/rfidStore";

export default function RfidScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const card = useRfidStore((s) => s.card);
  const loading = useRfidStore((s) => s.loading);
  const processing = useRfidStore((s) => s.processing);
  const fetchCard = useRfidStore((s) => s.fetchCard);
  const applyDigital = useRfidStore((s) => s.applyDigital);
  const requestPhysical = useRfidStore((s) => s.requestPhysical);
  const updateStatus = useRfidStore((s) => s.updateStatus);
  const toggleAutoTopUp = useRfidStore((s) => s.toggleAutoTopUp);
  console.log("card", card);
  const [modalConfig, setModalConfig] = useState(null);

  const isActive = card?.status === "active";
  const isLocked = card?.status === "locked";
  const isLost = card?.status === "lost";
  const hasCard = !!card && !isLost;

  useEffect(() => {
    if (!card) fetchCard();
  }, []);

  const showFeedback = (title, message, type = "info") => {
    setModalConfig({ visible: true, kind: "feedback", type, title, message });
  };

  const showConfirm = (
    title,
    message,
    confirmText,
    onConfirm,
    isDestructive = false,
    icon = "help-outline",
  ) => {
    setModalConfig({
      visible: true,
      kind: "confirm",
      title,
      message,
      confirmText,
      onConfirm,
      isDestructive,
      icon,
    });
  };

  // ── Actions ───────────────────────────────────────────────────────────
  const handleApplyDigital = () => {
    showConfirm(
      "Get Digital Pass",
      "Instantly generate a digital card to use at supported chargers.",
      "Generate",
      async () => {
        try {
          await applyDigital();
          showFeedback(
            "Pass Ready",
            "Your digital Miles Pass is now active.",
            "success",
          );
        } catch (e) {
          showFeedback("Error", e.response?.data?.message || "Failed", "error");
        }
      },
    );
  };

  const handleOrderPhysical = () => {
    showConfirm(
      "Order Physical Card",
      "A physical Miles Pass will be delivered in 5-7 days. A ₹99 issuance fee applies.",
      "Pay ₹99",
      () => {
        // 👈 MOCK PAYMENT FLOW
        // In a real app, you would open the Razorpay UI here.
        // Upon success, Razorpay gives you a paymentId.
        showFeedback("Processing Payment", "Contacting gateway...", "info");

        setTimeout(async () => {
          try {
            const mockPaymentId = "pay_" + Date.now();
            await requestPhysical(mockPaymentId);
            showFeedback(
              "Payment Successful",
              "Your physical card is on its way! You can still use your digital card.",
              "success",
            );
          } catch (e) {
            showFeedback(
              "Error",
              e.response?.data?.message || "Failed",
              "error",
            );
          }
        }, 1500);
      },
    );
  };

  const handleToggleLock = async (value) => {
    try {
      await updateStatus(value ? "locked" : "active");
      showFeedback(
        value ? "Card Locked" : "Card Unlocked",
        value
          ? "Your card is temporarily disabled."
          : "Your card is active again.",
        value ? "info" : "success",
      );
    } catch (e) {
      showFeedback("Error", "Failed to update card status", "error");
    }
  };

  const handleReportLost = () => {
    showConfirm(
      "Report Lost",
      "This will permanently block your current card to prevent unauthorized use. You can order a new one immediately.",
      "Report Lost",
      async () => {
        try {
          await updateStatus("lost");
          showFeedback(
            "Card Blocked",
            "The card has been permanently blocked.",
            "error",
          );
        } catch (e) {
          showFeedback("Error", "Failed to report card lost", "error");
        }
      },
      true,
      "report-problem",
    );
  };

  const renderModals = () => (
    <>
      {modalConfig?.visible && modalConfig.kind === "feedback" && (
        <FeedbackModal
          visible={modalConfig.visible}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          onClose={() => setModalConfig(null)}
        />
      )}
      {modalConfig?.visible && modalConfig.kind === "confirm" && (
        <ConfirmModal
          visible={modalConfig.visible}
          title={modalConfig.title}
          message={modalConfig.message}
          confirmText={modalConfig.confirmText}
          isDestructive={modalConfig.isDestructive}
          icon={modalConfig.icon}
          onConfirm={() => {
            setModalConfig(null);
            if (modalConfig.onConfirm) modalConfig.onConfirm();
          }}
          onCancel={() => setModalConfig(null)}
        />
      )}
    </>
  );

  if (loading) {
    return (
      <View
        style={[
          styles.screen,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const displayExpiry = card?.expiryDate
    ? new Date(card.expiryDate).toLocaleDateString(undefined, {
        month: "2-digit",
        year: "2-digit",
      })
    : "";
  const canOrderPhysical = hasCard && !card.hasPhysicalCard && !isLocked;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Miles Pass</Text>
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
        {hasCard ? (
          <View style={styles.rfidCard}>
            <View style={styles.rfidTop}>
              <View>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={styles.rfidLabel}>MILES PASS</Text>
                  {card.hasPhysicalCard ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>PHYSICAL + DIGITAL</Text>
                    </View>
                  ) : (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>DIGITAL</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.rfidNumber}>{card.cardNumber}</Text>
              </View>
              <MaterialIcons
                name={isLocked ? "lock" : "contactless"}
                size={28}
                color={isLocked ? colors.error : colors.accent}
              />
            </View>
            <View style={styles.rfidBottom}>
              <View style={styles.rfidStatus}>
                <View
                  style={[
                    styles.rfidStatusDot,
                    {
                      backgroundColor: isActive ? colors.accent : colors.error,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.rfidStatusText,
                    { color: isActive ? colors.accent : colors.error },
                  ]}
                >
                  {isActive ? "Active" : "Locked"}
                </Text>
              </View>
              <Text style={styles.rfidExpiry}>EXP {displayExpiry}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <MaterialIcons
              name="contactless"
              size={40}
              color={colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No active pass</Text>
            <Text style={styles.emptySub}>
              Get a digital or physical Miles Pass to start charging instantly.
            </Text>
            <View style={styles.emptyActions}>
              <TouchableOpacity
                style={[styles.emptyBtn, styles.emptyBtnPrimary]}
                onPress={handleApplyDigital}
              >
                <Text style={styles.emptyBtnPrimaryText}>Get Digital</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {hasCard && (
          <>
            <Text style={styles.sectionTitle}>Security & Management</Text>
            <View style={styles.actionList}>
              <View style={[styles.actionRow, styles.rowBorder]}>
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name={isLocked ? "lock" : "lock-open"}
                    size={20}
                    color={isLocked ? colors.error : colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Lock Card</Text>
                  <Text style={styles.actionSub}>
                    {isLocked ? "Card is disabled" : "Card is active"}
                  </Text>
                </View>
                <Switch
                  value={isLocked}
                  onValueChange={handleToggleLock}
                  trackColor={{ true: colors.error, false: colors.border }}
                  thumbColor="#FFF"
                  disabled={processing}
                />
              </View>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={handleReportLost}
                activeOpacity={0.7}
                disabled={processing}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name="report-problem"
                    size={20}
                    color={colors.error}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Report Lost / Stolen</Text>
                  <Text style={styles.actionSub}>
                    Permanently block this card
                  </Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={20}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>
              Settings
            </Text>
            <View style={styles.actionList}>
              <View style={[styles.actionRow, styles.rowBorder]}>
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name="autorenew"
                    size={20}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Auto Top-up</Text>
                  <Text style={styles.actionSub}>
                    Reload ₹500 when balance falls below ₹100
                  </Text>
                </View>
                <Switch
                  value={card.autoTopUp}
                  onValueChange={toggleAutoTopUp}
                  trackColor={{ true: colors.accent, false: colors.border }}
                  thumbColor="#FFF"
                />
              </View>
            </View>
          </>
        )}

        {/* 👈 Physical card button hidden if already ordered */}
        {canOrderPhysical && (
          <TouchableOpacity
            style={styles.upgradeBtn}
            onPress={handleOrderPhysical}
            activeOpacity={0.8}
            disabled={processing}
          >
            <MaterialIcons
              name="local-shipping"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.upgradeBtnText}>
              Order a Physical Card (₹99)
            </Text>
          </TouchableOpacity>
        )}
        {hasCard && !card.hasPhysicalCard && isLocked && (
          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Text
              style={{
                fontFamily: fonts.body,
                fontSize: 13,
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Unlock your card to order a physical Miles Pass.
            </Text>
          </View>
        )}
      </ScrollView>

      {processing && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.accent} />
          <Text style={styles.loadingText}>Processing…</Text>
        </View>
      )}

      {renderModals()}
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
    badge: {
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    badgeText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 8,
      color: colors.accent,
      letterSpacing: 0.5,
    },
    rfidNumber: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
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
    rfidStatusText: { fontFamily: fonts.bodyMedium, fontSize: 12 },
    rfidExpiry: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
    },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 24,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      gap: 8,
    },
    emptyTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
      marginTop: 8,
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 12,
    },
    emptyActions: { flexDirection: "row", gap: 12, width: "100%" },
    emptyBtn: {
      flex: 1,
      height: 48,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    emptyBtnPrimary: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    emptyBtnPrimaryText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accentText,
    },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 4,
    },
    actionList: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    actionRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
    },
    rowBorder: {
      borderTopWidth: 1,
      borderTopColor: colors.borderLight,
    },
    actionIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    actionTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    actionSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    upgradeBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 52,
      borderRadius: 14,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      marginTop: 8,
    },
    upgradeBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accent,
    },
    loadingOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 100,
    },
    loadingText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: "#FFF",
      marginTop: 12,
    },
  });
