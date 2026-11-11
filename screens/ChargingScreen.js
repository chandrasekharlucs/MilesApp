// src/screens/ChargingScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ConfirmModal from "../components/ConfirmModal";
import { fonts } from "../constants/colors";
import { useCharging } from "../hooks/useCharging";
import { useLocation } from "../hooks/useLocation";
import { useTheme } from "../hooks/useTheme";

const { width, height } = Dimensions.get("window");
const BATTERY_HEIGHT = height * 0.48;
const BATTERY_WIDTH = width * 0.48;

export default function ChargingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session, stopSession } = useCharging();
  const { location } = useLocation();
  const { colors } = useTheme();

  const [showStopModal, setShowStopModal] = useState(false);

  const bgColor = "#090A0F";
  const cardBg = "rgba(255, 255, 255, 0.05)";
  const styles = useMemo(() => createStyles(colors, bgColor, cardBg), [colors]);

  const fillAnim = useRef(new Animated.Value(0)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!session) {
      router.replace("/(tabs)");
    }
  }, [session, router]);

  useEffect(() => {
    if (session) {
      Animated.timing(fillAnim, {
        toValue: session.percent,
        duration: 1000,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      }).start();
    }
  }, [session?.percent]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(waveAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, []);

  if (!session) return <View style={{ flex: 1, backgroundColor: bgColor }} />;

  const fillHeight = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  const waveTranslate = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-BATTERY_WIDTH, 0],
  });

  const handleStopPress = () => {
    setShowStopModal(true);
  };

  const handleConfirmStop = () => {
    setShowStopModal(false);
    stopSession();
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => router.replace("/(tabs)")}
        >
          <MaterialIcons name="close" size={22} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE SESSION</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <View style={styles.content}>
        {/* Station Info */}
        <View style={styles.headerInfo}>
          <Text style={styles.stationName}>Tata Power EZ Charge</Text>
          <Text style={styles.stationSub}>{location.address}</Text>
        </View>

        {/* Main Layout */}
        <View style={styles.mainLayout}>
          {/* Fluid Battery */}
          <View style={styles.batteryWrapper}>
            <View style={styles.batteryCap} />
            <View style={styles.batteryBody}>
              <Animated.View style={[styles.fluidFill, { height: fillHeight }]}>
                <Animated.View
                  style={[
                    styles.wave,
                    { transform: [{ translateX: waveTranslate }] },
                  ]}
                />
              </Animated.View>

              <View style={styles.batteryOverlay}>
                <Text style={styles.batteryValue}>
                  {Math.round(session.percent)}
                </Text>
                <Text style={styles.batteryPercent}>%</Text>
              </View>
            </View>

            <View style={styles.rangeBadge}>
              <Text style={styles.rangeText}>+{session.rangeAdded} km</Text>
            </View>
          </View>

          {/* Right Side Stats */}
          <View style={styles.statsColumn}>
            <View style={styles.statCard}>
              <View style={styles.statIconWrap}>
                <MaterialIcons name="bolt" size={20} color="#4ADE80" />
              </View>
              <Text style={styles.statLabel}>Speed</Text>
              <Text style={styles.statValue}>
                {session.power} <Text style={styles.statUnit}>kW</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconWrap}>
                <MaterialIcons name="schedule" size={20} color="#38BDF8" />
              </View>
              <Text style={styles.statLabel}>Remaining</Text>
              <Text style={styles.statValue}>
                {Math.ceil(session.estimatedMinsRemaining)}{" "}
                <Text style={styles.statUnit}>min</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconWrap}>
                <MaterialIcons
                  name="battery-charging-full"
                  size={20}
                  color="#FBBF24"
                />
              </View>
              <Text style={styles.statLabel}>Added</Text>
              <Text style={styles.statValue}>
                {session.energyAdded.toFixed(1)}{" "}
                <Text style={styles.statUnit}>kWh</Text>
              </Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconWrap}>
                <MaterialIcons
                  name="account-balance-wallet"
                  size={20}
                  color="#F472B6"
                />
              </View>
              <Text style={styles.statLabel}>Cost</Text>
              <Text style={styles.statValue}>₹{session.cost.toFixed(0)}</Text>
            </View>
          </View>
        </View>

        {/* Bottom Action */}
        <View style={{ paddingBottom: insets.bottom + 20 }}>
          <TouchableOpacity
            style={styles.stopBtn}
            onPress={handleStopPress}
            activeOpacity={0.8}
          >
            <Text style={styles.stopBtnText}>Stop Charging</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ConfirmModal
        visible={showStopModal}
        title="Stop Charging?"
        message="Are you sure you want to end this session early? Your final amount will be deducted from your wallet."
        confirmText="Proceed"
        cancelText="Charging"
        isDestructive={true}
        icon="power-settings-new"
        onConfirm={handleConfirmStop}
        onCancel={() => setShowStopModal(false)}
      />
    </View>
  );
}

const createStyles = (colors, bgColor, cardBg) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: bgColor },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingBottom: 10,
    },
    closeBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: "rgba(255,255,255,0.1)",
      alignItems: "center",
      justifyContent: "center",
    },
    liveBadge: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "rgba(74, 222, 128, 0.15)",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 20,
      gap: 6,
      borderWidth: 1,
      borderColor: "rgba(74, 222, 128, 0.3)",
    },
    liveDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: "#4ADE80",
    },
    liveText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: "#4ADE80",
      letterSpacing: 1,
    },

    content: { flex: 1, paddingHorizontal: 24, paddingTop: 20 },
    headerInfo: { alignItems: "center", marginBottom: 20 },
    stationName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: "#FFF",
    },
    stationSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: "#888",
      marginTop: 4,
    },

    mainLayout: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      flex: 1,
    },

    batteryWrapper: { alignItems: "center" },
    batteryCap: {
      width: 50,
      height: 12,
      backgroundColor: "#222",
      borderTopLeftRadius: 6,
      borderTopRightRadius: 6,
      marginBottom: 6,
    },
    batteryBody: {
      width: BATTERY_WIDTH,
      height: BATTERY_HEIGHT,
      backgroundColor: "#111",
      borderRadius: 40,
      borderWidth: 6,
      borderColor: "#222",
      overflow: "hidden",
      justifyContent: "flex-end",
      position: "relative",
    },
    fluidFill: {
      width: "100%",
      backgroundColor: "#0EA5E9",
      borderTopLeftRadius: 30,
      borderTopRightRadius: 30,
      overflow: "hidden",
    },
    wave: {
      position: "absolute",
      top: -15,
      left: 0,
      width: BATTERY_WIDTH * 2,
      height: 30,
      backgroundColor: "rgba(255,255,255,0.15)",
      borderRadius: 15,
    },
    batteryOverlay: {
      ...StyleSheet.absoluteFillObject,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
    batteryValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 64,
      color: "#FFF",
      letterSpacing: -3,
    },
    batteryPercent: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 24,
      color: "rgba(255,255,255,0.7)",
      marginTop: 16,
      marginLeft: 4,
    },
    rangeBadge: {
      marginTop: 16,
      backgroundColor: "rgba(255,255,255,0.05)",
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.1)",
    },
    rangeText: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: "#FFF" },

    statsColumn: { flex: 1, marginLeft: 24, gap: 12 },
    statCard: {
      backgroundColor: cardBg,
      borderRadius: 20,
      padding: 16,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.08)",
      gap: 6,
    },
    statIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 10,
      backgroundColor: "rgba(255,255,255,0.05)",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    statLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: "#888",
      letterSpacing: 0.5,
    },
    statValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 22,
      color: "#FFF",
    },
    statUnit: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: "#666" },

    stopBtn: {
      backgroundColor: "#EF4444",
      height: 60,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    stopBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: "#FFF",
    },
  });
