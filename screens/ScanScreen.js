// src/screens/ScanScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { useCharging } from "../hooks/useCharging";
import { useTheme } from "../hooks/useTheme";

const AUTO_TIMEOUT_MS = 10000;

const VIN_FEATURES = [
  {
    icon: "bolt",
    title: "Automatic vehicle specs",
    sub: "Battery, connectors, max speed — pulled instantly",
  },
  {
    icon: "verified-user",
    title: "Secure authentication",
    sub: "Trusted handshake between vehicle and charger",
  },
  {
    icon: "auto-graph",
    title: "Predictive range",
    sub: "AI predicts range based on your exact model",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// MODE TOGGLE
// ─────────────────────────────────────────────────────────────────────────────
function ModeToggle({ mode, onChange, disabled, colors, styles }) {
  const anim = useRef(new Animated.Value(mode === "qr" ? 0 : 1)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: mode === "qr" ? 0 : 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [mode]);

  const pillWidth = 148;
  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, pillWidth],
  });

  return (
    <View style={styles.toggle}>
      <Animated.View
        style={[
          styles.toggleSlider,
          { width: pillWidth, transform: [{ translateX }] },
        ]}
      />
      <Pressable
        style={[styles.toggleBtn, { width: pillWidth }]}
        onPress={() => !disabled && onChange("qr")}
      >
        <MaterialIcons
          name="qr-code-scanner"
          size={16}
          color={mode === "qr" ? colors.accentText : colors.textSecondary}
        />
        <Text
          style={[styles.toggleText, mode === "qr" && styles.toggleTextActive]}
        >
          QR Code
        </Text>
      </Pressable>
      <Pressable
        style={[styles.toggleBtn, { width: pillWidth }]}
        onPress={() => !disabled && onChange("vin")}
      >
        <MaterialIcons
          name="directions-car"
          size={16}
          color={mode === "vin" ? colors.accentText : colors.textSecondary}
        />
        <Text
          style={[styles.toggleText, mode === "vin" && styles.toggleTextActive]}
        >
          VIN Scanner
        </Text>
      </Pressable>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LIVE STATUS CHIP
// ─────────────────────────────────────────────────────────────────────────────
function LiveStatusChip({ state, isVin, colors, styles }) {
  if (state === "idle") return null;

  const config = {
    scanning: {
      icon: "autorenew",
      label: isVin ? "Looking for VIN barcode…" : "Looking for QR code…",
      color: colors.textSecondary,
      bg: colors.surface,
      border: colors.border,
    },
    detected: {
      icon: "check-circle",
      label: isVin ? "VIN detected" : "QR code detected",
      color: colors.accent,
      bg: colors.accentMuted,
      border: colors.accentBorder,
    },
    stopped: {
      icon: "pause-circle-outline",
      label: "Camera stopped",
      color: colors.textTertiary,
      bg: colors.surface,
      border: colors.border,
    },
  }[state];

  return (
    <View
      style={[
        styles.statusChip,
        { backgroundColor: config.bg, borderColor: config.border },
      ]}
    >
      <MaterialIcons name={config.icon} size={14} color={config.color} />
      <Text style={[styles.statusChipText, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DETECTED DATA PREVIEW CARD
// ─────────────────────────────────────────────────────────────────────────────
function DetectedPreview({ code, isVin, onConfirm, onRescan, colors, styles }) {
  return (
    <View style={styles.previewCard}>
      <View style={styles.previewHeader}>
        <View style={styles.previewIconBox}>
          <MaterialIcons
            name={isVin ? "directions-car" : "qr-code"}
            size={20}
            color={colors.accent}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.previewTitle}>
            {isVin ? "VIN scanned" : "Charger code"}
          </Text>
          <Text style={styles.previewSub}>
            {isVin
              ? "Verify this matches your vehicle's VIN"
              : "Confirm to start your charging session"}
          </Text>
        </View>
      </View>

      <View style={styles.dataBox}>
        <Text style={styles.dataLabel}>SCANNED DATA</Text>
        <Text
          style={[styles.dataValue, isVin && styles.dataValueVin]}
          selectable
          numberOfLines={2}
        >
          {code}
        </Text>
      </View>

      <View style={styles.previewActions}>
        <TouchableOpacity
          style={styles.rescanBtn}
          onPress={onRescan}
          activeOpacity={0.85}
        >
          <MaterialIcons
            name="refresh"
            size={18}
            color={colors.textSecondary}
          />
          <Text style={styles.rescanBtnText}>Rescan</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.confirmBtn}
          onPress={onConfirm}
          activeOpacity={0.9}
        >
          <Text style={styles.confirmBtnText}>
            {isVin ? "Save VIN" : "Start charging"}
          </Text>
          <MaterialIcons
            name="arrow-forward"
            size={18}
            color={colors.accentText}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CAMERA SCANNER
// ─────────────────────────────────────────────────────────────────────────────
function CameraScanner({
  mode,
  active,
  onDetected,
  onTimeout,
  onRetry,
  hasPermission,
  requestPermission,
  colors,
  styles,
}) {
  const [torch, setTorch] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);
  const lockRef = useRef(false);

  const isVin = mode === "vin";
  const frameW = isVin ? 300 : 240;
  const frameH = isVin ? 110 : 240;

  useEffect(() => {
    if (active) lockRef.current = false;
  }, [active]);

  useEffect(() => {
    if (active && hasPermission?.granted) {
      fadeAnim.setValue(0);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();

      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        onTimeout();
      }, AUTO_TIMEOUT_MS);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [active, hasPermission]);

  const handleBarcodeScanned = useCallback(
    (result) => {
      if (lockRef.current) return;
      lockRef.current = true;
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onDetected(result.data);
    },
    [onDetected],
  );

  if (!hasPermission) return <View style={{ height: frameH }} />;

  if (!hasPermission.granted) {
    return (
      <View style={[styles.permissionBox, { height: frameH }]}>
        <MaterialIcons
          name="camera-alt"
          size={32}
          color={colors.textTertiary}
        />
        <Text style={styles.permissionTitle}>Camera access needed</Text>
        <Text style={styles.permissionSub}>
          Allow camera access to scan charger codes
        </Text>
        <TouchableOpacity
          style={styles.permissionBtn}
          onPress={requestPermission}
          activeOpacity={0.85}
        >
          <Text style={styles.permissionBtnText}>Grant access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ width: frameW, height: frameH }}>
      {active ? (
        <Animated.View
          style={[
            styles.cameraWrap,
            { opacity: fadeAnim, width: frameW, height: frameH },
          ]}
        >
          <CameraView
            key={`camera-${mode}`}
            style={StyleSheet.absoluteFill}
            facing="back"
            enableTorch={torch}
            barcodeScannerSettings={{
              barcodeTypes: isVin
                ? ["code128", "code39", "pdf417", "code93"]
                : ["qr"],
            }}
            onBarcodeScanned={handleBarcodeScanned}
          />

          {[
            {
              top: -2,
              left: -2,
              borderTopWidth: 3,
              borderLeftWidth: 3,
              borderTopLeftRadius: 12,
            },
            {
              top: -2,
              right: -2,
              borderTopWidth: 3,
              borderRightWidth: 3,
              borderTopRightRadius: 12,
            },
            {
              bottom: -2,
              left: -2,
              borderBottomWidth: 3,
              borderLeftWidth: 3,
              borderBottomLeftRadius: 12,
            },
            {
              bottom: -2,
              right: -2,
              borderBottomWidth: 3,
              borderRightWidth: 3,
              borderBottomRightRadius: 12,
            },
          ].map((corner, i) => (
            <View
              key={i}
              style={[styles.corner, corner, { borderColor: colors.accent }]}
            />
          ))}

          <TouchableOpacity
            style={styles.torchBtn}
            onPress={() => setTorch((t) => !t)}
            activeOpacity={0.8}
          >
            <MaterialIcons
              name={torch ? "flashlight-on" : "flashlight-off"}
              size={18}
              color={colors.white}
            />
          </TouchableOpacity>

          <View style={styles.timeoutHint}>
            <MaterialIcons name="timer" size={12} color={colors.white} />
            <Text style={styles.timeoutHintText}>Auto-stops in 10s</Text>
          </View>
        </Animated.View>
      ) : (
        <Pressable
          style={[styles.idleViewfinder, { width: frameW, height: frameH }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onRetry();
          }}
        >
          <MaterialIcons
            name={isVin ? "directions-car" : "qr-code-scanner"}
            size={isVin ? 48 : 72}
            color={colors.accent}
          />
          <Text style={styles.idleHint}>Tap to scan again</Text>
          <Text style={styles.idleSubHint}>Camera stopped</Text>
        </Pressable>
      )}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MANUAL CODE MODAL
// ─────────────────────────────────────────────────────────────────────────────
function ManualCodeModal({ visible, mode, onClose, onSubmit, colors, styles }) {
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const isVin = mode === "vin";

  useEffect(() => {
    if (visible) setCode("");
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      setKeyboardHeight(0);
      return;
    }

    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [visible]);

  const isValid = isVin ? code.trim().length === 17 : code.trim().length >= 4;
  const pushUp = keyboardHeight > 0 ? keyboardHeight : 0;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={[styles.modalRoot, { paddingBottom: pushUp }]}>
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View
          style={[styles.modalSheet, { paddingBottom: insets.bottom + 20 }]}
        >
          <View style={styles.modalHandle} />

          <Text style={styles.modalTitle}>
            {isVin ? "Enter VIN manually" : "Enter charger code"}
          </Text>
          <Text style={styles.modalSub}>
            {isVin
              ? "17-character VIN, printed on your dashboard or door jamb"
              : "The code is printed below the QR on the charger"}
          </Text>

          <View style={styles.modalInputWrap}>
            <TextInput
              style={[
                styles.modalInput,
                isVin && { letterSpacing: 2, fontSize: 16 },
              ]}
              value={code}
              onChangeText={(t) => setCode(t.toUpperCase())}
              placeholder={isVin ? "MALXXXXXXXXXXXXXX" : "CH-AB1234"}
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={isVin ? 17 : 12}
              autoFocus
            />
            {code.length > 0 && (
              <TouchableOpacity
                onPress={() => setCode("")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons
                  name="close"
                  size={18}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            )}
          </View>

          <Text style={styles.modalCounter}>
            {code.length}/{isVin ? 17 : 12} characters
          </Text>

          <TouchableOpacity
            style={[styles.modalSubmit, !isValid && { opacity: 0.4 }]}
            onPress={() => isValid && onSubmit(code.trim())}
            disabled={!isValid}
            activeOpacity={0.9}
          >
            <Text style={styles.modalSubmitText}>
              {isVin ? "Save VIN" : "Start charging"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCREEN
// ─────────────────────────────────────────────────────────────────────────────
export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { startSession } = useCharging();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [permission, requestPermission] = useCameraPermissions();
  const [mode, setMode] = useState("qr");
  const [cameraActive, setCameraActive] = useState(true);
  const [manualVisible, setManualVisible] = useState(false);
  const [detectedCode, setDetectedCode] = useState(null);

  const isVin = mode === "vin";

  const scanStatus = detectedCode
    ? "detected"
    : cameraActive
      ? "scanning"
      : "stopped";

  const handleDetected = useCallback((data) => {
    setDetectedCode(data);
    setCameraActive(false);
  }, []);

  const handleTimeout = useCallback(() => {
    setCameraActive(false);
  }, []);

  const handleRetry = useCallback(() => {
    setDetectedCode(null);
    setCameraActive(true);
  }, []);

  const handleModeChange = useCallback((next) => {
    setMode(next);
    setDetectedCode(null);
    setCameraActive(true);
  }, []);

  const handleConfirmScan = useCallback(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (isVin) {
      router.replace("/(tabs)/account");
      return;
    }

    startSession({
      stationId: "s1",
      vehicleId: "v1",
      percent: 30,
      energyAdded: 0,
      cost: 0,
      power: 148,
    });
    router.replace("/charging");
  }, [isVin, router, startSession]);

  const handleManualSubmit = useCallback(
    (code) => {
      setManualVisible(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (isVin) {
        router.replace("/(tabs)/account");
        return;
      }

      startSession({
        stationId: "s1",
        vehicleId: "v1",
        percent: 30,
        energyAdded: 0,
        cost: 0,
        power: 148,
      });
      router.replace("/charging");
    },
    [isVin, router, startSession],
  );

  const openManual = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCameraActive(false);
    setDetectedCode(null);
    setManualVisible(true);
  }, []);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="close" size={20} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isVin ? "VIN Scanner" : "Scan to Charge"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <ModeToggle
          mode={mode}
          onChange={handleModeChange}
          disabled={detectedCode !== null}
          colors={colors}
          styles={styles}
        />

        <View style={styles.viewfinderArea}>
          <CameraScanner
            mode={mode}
            active={cameraActive && detectedCode === null}
            onDetected={handleDetected}
            onTimeout={handleTimeout}
            onRetry={handleRetry}
            hasPermission={permission}
            requestPermission={requestPermission}
            colors={colors}
            styles={styles}
          />

          <LiveStatusChip
            state={scanStatus}
            isVin={isVin}
            colors={colors}
            styles={styles}
          />

          {!detectedCode && (
            <View style={styles.instructions}>
              <Text style={styles.instructionTitle}>
                {isVin
                  ? "Point at your VIN barcode"
                  : cameraActive
                    ? "Point at the charger QR"
                    : "Camera stopped"}
              </Text>
              <Text style={styles.instructionSub}>
                {isVin
                  ? "Found on the driver's side dashboard or door jamb"
                  : cameraActive
                    ? "Session starts automatically once recognized"
                    : "Tap the viewfinder to scan again"}
              </Text>
            </View>
          )}
        </View>

        {detectedCode && (
          <DetectedPreview
            code={detectedCode}
            isVin={isVin}
            onConfirm={handleConfirmScan}
            onRescan={handleRetry}
            colors={colors}
            styles={styles}
          />
        )}

        {isVin && !detectedCode && (
          <View style={styles.featureCard}>
            <View style={styles.featureBadge}>
              <MaterialIcons name="bolt" size={12} color={colors.accent} />
              <Text style={styles.featureBadgeText}>Plug & Charge</Text>
            </View>
            {VIN_FEATURES.map((f) => (
              <View key={f.title} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <MaterialIcons
                    name={f.icon}
                    size={18}
                    color={colors.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureSub}>{f.sub}</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {!detectedCode && (
          <TouchableOpacity
            style={styles.manualBtn}
            activeOpacity={0.8}
            onPress={openManual}
          >
            <MaterialIcons name="keyboard" size={18} color={colors.accent} />
            <Text style={styles.manualBtnText}>
              {isVin ? "Enter VIN manually" : "Enter code manually"}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <ManualCodeModal
        visible={manualVisible}
        mode={mode}
        onClose={() => setManualVisible(false)}
        onSubmit={handleManualSubmit}
        colors={colors}
        styles={styles}
      />
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STYLES FACTORY
// ─────────────────────────────────────────────────────────────────────────────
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
    closeBtn: {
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

    scroll: { paddingHorizontal: 20, gap: 20 },

    // Toggle
    toggle: {
      flexDirection: "row",
      backgroundColor: colors.surface,
      borderRadius: 999,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.border,
      alignSelf: "center",
      position: "relative",
    },
    toggleSlider: {
      position: "absolute",
      top: 4,
      left: 4,
      bottom: 4,
      backgroundColor: colors.accent,
      borderRadius: 999,
    },
    toggleBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      paddingVertical: 10,
      zIndex: 1,
    },
    toggleText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textSecondary,
    },
    toggleTextActive: {
      color: colors.accentText,
      fontFamily: fonts.bodySemiBold,
    },

    // Viewfinder area
    viewfinderArea: {
      alignItems: "center",
      gap: 16,
      paddingVertical: 16,
      position: "relative",
    },
    cameraWrap: {
      borderRadius: 24,
      overflow: "hidden",
      backgroundColor: colors.surface,
    },
    idleViewfinder: {
      borderRadius: 24,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.accentBorder,
      borderStyle: "dashed",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    idleHint: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accent,
      marginTop: 4,
    },
    idleSubHint: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
    },
    corner: { position: "absolute", width: 24, height: 24 },
    torchBtn: {
      position: "absolute",
      top: 12,
      right: 12,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
      justifyContent: "center",
    },
    timeoutHint: {
      position: "absolute",
      bottom: 12,
      left: 12,
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: "rgba(0,0,0,0.5)",
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
    },
    timeoutHintText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 10,
      color: colors.white,
    },

    // Live status chip
    statusChip: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 999,
      borderWidth: 1,
    },
    statusChipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
    },

    instructions: { alignItems: "center", gap: 6, paddingHorizontal: 20 },
    instructionTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
      textAlign: "center",
    },
    instructionSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 19,
    },

    // Permission
    permissionBox: {
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      paddingHorizontal: 32,
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    permissionTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 17,
      color: colors.textPrimary,
      marginTop: 4,
    },
    permissionSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
    },
    permissionBtn: {
      height: 44,
      paddingHorizontal: 24,
      borderRadius: 12,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
    },
    permissionBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accentText,
    },

    // Detected preview card
    previewCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      gap: 16,
    },
    previewHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
    },
    previewIconBox: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    previewTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    previewSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
      lineHeight: 17,
    },
    dataBox: {
      backgroundColor: colors.background,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 8,
    },
    dataLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 1.2,
    },
    dataValue: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
      lineHeight: 20,
    },
    dataValueVin: {
      letterSpacing: 1.5,
      fontSize: 15,
    },

    previewActions: {
      flexDirection: "row",
      gap: 10,
    },
    rescanBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 6,
      height: 48,
      paddingHorizontal: 18,
      borderRadius: 14,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    rescanBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 13,
      color: colors.textSecondary,
    },
    confirmBtn: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.accent,
    },
    confirmBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accentText,
    },

    // Feature card
    featureCard: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      padding: 18,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 16,
    },
    featureBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      alignSelf: "flex-start",
    },
    featureBadgeText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 10,
      color: colors.accent,
      letterSpacing: 0.5,
    },
    featureRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
    featureIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    featureTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    featureSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
      lineHeight: 17,
    },

    // Manual button
    manualBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 14,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    manualBtnText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.accent,
    },

    // Modal
    modalRoot: {
      flex: 1,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
    },
    modalSheet: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 24,
      paddingTop: 12,
      gap: 14,
    },
    modalHandle: {
      width: 40,
      height: 4,
      borderRadius: 999,
      backgroundColor: colors.border,
      alignSelf: "center",
      marginBottom: 8,
    },
    modalTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
    },
    modalSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
      marginTop: -6,
    },
    modalInputWrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      height: 56,
      paddingHorizontal: 16,
      backgroundColor: colors.background,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalInput: {
      flex: 1,
      fontFamily: fonts.bodyMedium,
      fontSize: 15,
      color: colors.textPrimary,
    },
    modalCounter: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      marginTop: -8,
      marginLeft: 4,
    },
    modalSubmit: {
      height: 54,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 4,
    },
    modalSubmitText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
  });
