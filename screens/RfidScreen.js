// src/screens/RfidScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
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

const INITIAL_CARD = {
  type: "digital",
  number: "4492 8812 0034",
  expiry: "12/26",
  status: "active", // "active" | "locked" | "lost" | "none"
};

export default function RfidScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [card, setCard] = useState(INITIAL_CARD);
  const [autoTopUp, setAutoTopUp] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [modalConfig, setModalConfig] = useState(null);

  const isActive = card.status === "active";
  const isLocked = card.status === "locked";
  const isLost = card.status === "lost";
  const hasCard = card.status !== "none";

  // ── Helpers ───────────────────────────────────────────────────────────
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

  const simulateNetwork = (
    callback,
    successTitle,
    successMsg,
    type = "success",
  ) => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      callback();
      showFeedback(successTitle, successMsg, type);
    }, 1500);
  };

  // ── Actions ───────────────────────────────────────────────────────────
  const handleOrderPhysical = () => {
    showConfirm(
      "Order Physical Card",
      "A physical Miles Pass will be delivered to your registered address in 5-7 days. A ₹99 issuance fee applies.",
      "Order Now",
      () => {
        simulateNetwork(
          () => {
            setCard({ ...card, type: "physical", status: "active" });
          },
          "Order Placed",
          "Your physical card is on its way!",
        );
      },
    );
  };

  const handleOrderDigital = () => {
    showConfirm(
      "Get Digital Pass",
      "Instantly generate a digital card to use at supported chargers. No physical card required.",
      "Generate",
      () => {
        simulateNetwork(
          () => {
            setCard({ ...INITIAL_CARD, type: "digital", status: "active" });
          },
          "Pass Ready",
          "Your digital Miles Pass is now active.",
        );
      },
    );
  };

  // 👇 NEW: Switch handler — with a safety toast if accidentally flipped
  const handleToggleLock = (value) => {
    // value = true means "Lock" (switch ON), false means "Unlock"
    simulateNetwork(
      () => {
        setCard({ ...card, status: value ? "locked" : "active" });
      },
      value ? "Card Locked" : "Card Unlocked",
      value
        ? "Your card is temporarily disabled. Toggle off to reactivate."
        : "Your card is now active again.",
      value ? "info" : "success",
    );
  };

  const handleReportLost = () => {
    showConfirm(
      "Report Lost",
      "This will permanently block your current card to prevent unauthorized use. You can order a new one immediately.",
      "Report Lost",
      () => {
        simulateNetwork(
          () => {
            setCard({ ...card, status: "lost" });
          },
          "Card Blocked",
          "The card has been permanently blocked.",
          "error",
        );
      },
      true,
      "report-problem",
    );
  };

  const handleReplace = () => {
    showConfirm(
      "Replace Card",
      "Order a new physical card to replace the lost one.",
      "Order Replacement",
      () => {
        simulateNetwork(
          () => {
            setCard({ ...INITIAL_CARD, type: "physical", status: "active" });
          },
          "Replacement Ordered",
          "Your new card will arrive in 5-7 days.",
        );
      },
    );
  };

  // ── Modals Render ─────────────────────────────────────────────────────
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
        {/* ── Card Visual ────────────────────────────────────────────── */}
        {hasCard ? (
          <View style={[styles.rfidCard, isLost && styles.rfidCardLost]}>
            <View style={styles.rfidTop}>
              <View>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <Text style={styles.rfidLabel}>MILES PASS</Text>
                  {card.type === "digital" ? (
                    <MaterialIcons
                      name="smartphone"
                      size={12}
                      color={colors.accent}
                    />
                  ) : (
                    <MaterialIcons
                      name="credit-card"
                      size={12}
                      color={colors.accent}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.rfidNumber,
                    isLost && {
                      textDecorationLine: "line-through",
                      opacity: 0.5,
                    },
                  ]}
                >
                  {isLost ? "•••• •••• ••••" : card.number}
                </Text>
              </View>
              <MaterialIcons
                name={isLocked ? "lock" : isLost ? "block" : "contactless"}
                size={28}
                color={isLocked || isLost ? colors.error : colors.accent}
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
                  {isActive ? "Active" : isLocked ? "Locked" : "Reported Lost"}
                </Text>
              </View>
              {!isLost && (
                <Text style={styles.rfidExpiry}>EXP {card.expiry}</Text>
              )}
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
                onPress={handleOrderDigital}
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

        {/* ── Action List ────────────────────────────────────────────── */}
        {hasCard && (
          <>
            <Text style={styles.sectionTitle}>Security & Management</Text>
            <View style={styles.actionList}>
              {/* 👇 Lock Card is now a Switch, matching Auto Top-up */}
              {!isLost && (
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
              )}

              {/* 👇 Report Lost stays as an action row (destructive, irreversible) */}
              <TouchableOpacity
                style={styles.actionRow}
                onPress={handleReportLost}
                activeOpacity={0.7}
                disabled={isLost}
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
                    {isLost
                      ? "Card is permanently blocked"
                      : "Permanently block this card"}
                  </Text>
                </View>
                {!isLost && (
                  <MaterialIcons
                    name="chevron-right"
                    size={20}
                    color={colors.textTertiary}
                  />
                )}
              </TouchableOpacity>

              {isLost && (
                <TouchableOpacity
                  style={[styles.actionRow, styles.rowBorder]}
                  onPress={handleReplace}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionIcon}>
                    <MaterialIcons
                      name="add-card"
                      size={20}
                      color={colors.accent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.actionTitle}>Order Replacement</Text>
                    <Text style={styles.actionSub}>
                      Get a new physical card delivered
                    </Text>
                  </View>
                  <MaterialIcons
                    name="chevron-right"
                    size={20}
                    color={colors.textTertiary}
                  />
                </TouchableOpacity>
              )}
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
                  value={autoTopUp}
                  onValueChange={setAutoTopUp}
                  trackColor={{ true: colors.accent, false: colors.border }}
                  thumbColor="#FFF"
                />
              </View>

              <TouchableOpacity
                style={styles.actionRow}
                onPress={() => router.push("/charging-history")}
                activeOpacity={0.7}
              >
                <View style={styles.actionIcon}>
                  <MaterialIcons
                    name="receipt-long"
                    size={20}
                    color={colors.textPrimary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>Card Transactions</Text>
                  <Text style={styles.actionSub}>
                    View all charging sessions on this card
                  </Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={20}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            </View>
          </>
        )}

        {hasCard && !isLost && (
          <TouchableOpacity
            style={styles.upgradeBtn}
            onPress={handleOrderPhysical}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name="local-shipping"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.upgradeBtnText}>
              {card.type === "digital"
                ? "Order a Physical Card (₹99)"
                : "Request a Replacement Card"}
            </Text>
          </TouchableOpacity>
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
    rfidCardLost: {
      borderColor: "rgba(255, 90, 95, 0.3)",
      backgroundColor: "rgba(255, 90, 95, 0.05)",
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
    emptyBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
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
