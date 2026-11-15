// src/screens/RfidScreen.js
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
import BackHeader from "../components/BackHeader";
import ConfirmModal from "../components/ConfirmModal";
import FeedbackModal from "../components/FeedbackModal";
import Skeleton from "../components/Skeleton";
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

  const [localLocked, setLocalLocked] = useState(false);
  const [localAutoTopUp, setLocalAutoTopUp] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);
  const isLost = card?.status === "lost";
  const hasCard = !!card && !isLost;

  useEffect(() => {
    if (!card) fetchCard();
  }, []);

  useEffect(() => {
    if (card) {
      setLocalLocked(card.status === "locked");
      setLocalAutoTopUp(card.autoTopUp);
    }
  }, [card]);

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

  const handleToggleLock = async (value) => {
    setLocalLocked(value);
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
      setLocalLocked(!value);
      showFeedback("Error", "Failed to update card status", "error");
    }
  };

  const handleToggleAutoTopUp = async (value) => {
    setLocalAutoTopUp(value);
    try {
      await toggleAutoTopUp(value);
    } catch (e) {
      setLocalAutoTopUp(!value);
      showFeedback("Error", "Failed to update auto top-up", "error");
    }
  };

  const handleApplyDigital = () => {
    showConfirm(
      "Get Digital Card",
      "Instantly generate a digital RFID card to use at supported chargers.",
      "Generate",
      async () => {
        try {
          await applyDigital();
          showFeedback(
            "Card Ready",
            "Your digital Miles Charge Card is now active.",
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
      "A physical Miles Charge Card will be delivered in 5-7 days. A ₹99 issuance fee applies.",
      "Pay ₹99",
      () => {
        showFeedback("Processing Payment", "Contacting gateway...", "info");

        setTimeout(async () => {
          try {
            const mockPaymentId = "pay_" + Date.now();
            await requestPhysical(mockPaymentId);
            showFeedback(
              "Payment Successful",
              "Your physical card is on its way!",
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
      <View style={styles.screen}>
        <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
          <Skeleton width={40} height={40} borderRadius={20} />
          <Skeleton width={120} height={20} borderRadius={4} />
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll}>
          <View style={styles.rfidCard}>
            <View style={styles.rfidTop}>
              <View style={{ gap: 8 }}>
                <Skeleton width={120} height={16} borderRadius={4} />
                <Skeleton width={200} height={28} borderRadius={6} />
              </View>
              <Skeleton width={28} height={28} borderRadius={14} />
            </View>
            <View style={styles.rfidBottom}>
              <Skeleton width={80} height={16} borderRadius={4} />
              <Skeleton width={60} height={16} borderRadius={4} />
            </View>
          </View>

          {/* List Skeleton */}
          <Skeleton
            width={100}
            height={14}
            borderRadius={4}
            style={{ marginTop: 12 }}
          />
          <View style={styles.actionList}>
            {[1, 2].map((i) => (
              <View
                key={i}
                style={[styles.actionRow, i < 2 && styles.rowBorder]}
              >
                <Skeleton width={36} height={36} borderRadius={10} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Skeleton width={100} height={16} borderRadius={4} />
                  <Skeleton width={150} height={12} borderRadius={4} />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    );
  }

  const displayExpiry = card?.expiryDate
    ? new Date(card.expiryDate).toLocaleDateString(undefined, {
        month: "2-digit",
        year: "2-digit",
      })
    : "";

  const canOrderPhysical = hasCard && !card.hasPhysicalCard && !localLocked;

  return (
    <View style={styles.screen}>
      <BackHeader title="Miles Charge Card" onBack={() => router.back()} />
      {/* <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Miles Charge Card</Text>
        <View style={{ width: 40 }} />
      </View> */}

      {processing && (
        <View style={styles.processingBanner}>
          <ActivityIndicator size="small" color={colors.accent} />
          <Text style={styles.processingText}>Processing…</Text>
        </View>
      )}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 140 },
        ]}
      >
        {hasCard ? (
          <View style={styles.rfidCard}>
            <View style={styles.rfidTop}>
              <View>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={styles.rfidLabel}>MILES CHARGE CARD</Text>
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
                name={localLocked ? "lock" : "contactless"}
                size={28}
                color={localLocked ? colors.error : colors.accent}
              />
            </View>
            <View style={styles.rfidBottom}>
              <View style={styles.rfidStatus}>
                <View
                  style={[
                    styles.rfidStatusDot,
                    {
                      backgroundColor: !localLocked
                        ? colors.accent
                        : colors.error,
                    },
                  ]}
                />
                <Text
                  style={[
                    styles.rfidStatusText,
                    { color: !localLocked ? colors.accent : colors.error },
                  ]}
                >
                  {!localLocked ? "Active" : "Locked"}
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
            <Text style={styles.emptyTitle}>No active card</Text>
            <Text style={styles.emptySub}>
              Get a digital or physical Miles Charge Card to tap and start
              charging instantly.
            </Text>
            <View style={styles.emptyActions}>
              <TouchableOpacity
                style={[styles.emptyBtn, styles.emptyBtnPrimary]}
                onPress={handleApplyDigital}
              >
                <Text style={styles.emptyBtnPrimaryText}>Get Digital</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={handleOrderPhysical}
              >
                <Text style={styles.emptyBtnText}>Order Physical</Text>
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
                    name={localLocked ? "lock" : "lock-open"}
                    size={20}
                    color={localLocked ? colors.error : colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Lock Card</Text>
                  <Text style={styles.actionSub}>
                    {localLocked ? "Card is disabled" : "Card is active"}
                  </Text>
                </View>
                <Switch
                  value={localLocked}
                  onValueChange={handleToggleLock}
                  trackColor={{ true: colors.error, false: colors.border }}
                  thumbColor="#FFF"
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
                  value={localAutoTopUp}
                  onValueChange={handleToggleAutoTopUp}
                  trackColor={{ true: colors.accent, false: colors.border }}
                  thumbColor="#FFF"
                />
              </View>
            </View>
          </>
        )}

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

        {hasCard && !card.hasPhysicalCard && localLocked && (
          <View style={{ alignItems: "center", marginTop: 16 }}>
            <Text
              style={{
                fontFamily: fonts.body,
                fontSize: 13,
                color: colors.textSecondary,
                textAlign: "center",
              }}
            >
              Unlock your card to order a physical Miles Charge Card.
            </Text>
          </View>
        )}
      </ScrollView>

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
      justifyContent: "start",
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
    emptyBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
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
    processingBanner: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.accentMuted,
      paddingVertical: 8,
      marginHorizontal: 20,
      marginBottom: 12,
      borderRadius: 10,
    },
    processingText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.accent,
    },
  });
