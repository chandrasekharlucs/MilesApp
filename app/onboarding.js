// app/onboarding.js  (full-screen illustrated onboarding)
// Needs: react-native-svg  ->  npx expo install react-native-svg
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg from "react-native-svg";
import { FeatureChip } from "../components/onboarding/onboardingCards";
import { SCENES, VIEWBOX } from "../components/onboarding/scenes";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { setOnboarded } from "../utils/auth";

// "live" = already in the app today, "soon" = being built. Keep these honest as the product grows.
const SLIDES = [
  {
    id: "idea",
    bg: "#FDDDB0",
    eyebrow: "THE IDEA",
    title: "One app. Every charger.\nEvery journey.",
    sub: "India's EV charging is growing, but every network has its own app, account and wallet. Miles brings them together in one place.",
    alt: "Many separate charging apps merging into one Miles app next to an electric car at a charger",
    chips: [
      { icon: "hub", label: "Every network" },
      { icon: "route", label: "Every journey" },
      { icon: "account-balance-wallet", label: "One wallet", status: "soon" },
    ],
  },
  {
    id: "discover",
    bg: "#FFE3BB",
    eyebrow: "DISCOVER",
    title: "Find a charger that\nactually fits you",
    sub: "See charging stations on one map, matched to your vehicle's connector, with the price shown before you set off.",
    alt: "A rider's view of a phone on the handlebars showing a map with charger pins",
    chips: [
      { icon: "filter-alt", label: "Compatible only", status: "live" },
      { icon: "payments", label: "Prices in ₹", status: "live" },
      { icon: "bolt", label: "Live availability", status: "soon" },
    ],
  },
  {
    id: "plan",
    bg: "#4DB9A8",
    eyebrow: "PLAN",
    title: "Plan trips with smart\ncharging stops",
    sub: "Tell Miles where you're going. It builds the route and adds charging stops exactly where your battery needs them.",
    alt: "An electric car driving a winding road toward a city with charging stops marked",
    chips: [
      { icon: "alt-route", label: "Battery-aware", status: "live" },
      { icon: "ev-station", label: "Compatible stops", status: "live" },
      { icon: "schedule", label: "Arrival estimate", status: "live" },
    ],
  },
  {
    id: "vehicle",
    bg: "#6FC3FF",
    eyebrow: "YOUR VEHICLE",
    title: "Car, bike, cycle\nor truck",
    sub: "Add the vehicles you drive. Miles remembers what plugs in and keeps a history of every journey you take.",
    alt: "A truck, a car, a bike and a cycle lined up, with the car selected",
    chips: [
      { icon: "directions-car", label: "Your vehicles", status: "live" },
      { icon: "history", label: "Journey history", status: "live" },
      { icon: "verified-user", label: "RC verification", status: "soon" },
    ],
  },
  {
    id: "pay",
    bg: "#C9F1DD",
    eyebrow: "PAYMENTS",
    title: "One wallet for\nevery network",
    sub: "No separate accounts or payment methods for each operator. Top up once and pay across networks. We're building this now.",
    alt: "A phone showing the Miles wallet and a successful payment, with an electric car charging behind it",
    chips: [
      {
        icon: "account-balance-wallet",
        label: "Unified wallet",
        status: "soon",
      },
      { icon: "swap-horiz", label: "Cross-network pay", status: "soon" },
      { icon: "receipt-long", label: "Receipts", status: "soon" },
    ],
  },
  {
    id: "vision",
    bg: "#0B2230",
    eyebrow: "OUR VISION",
    title: "Skyscanner for\nEV charging",
    sub: "Miles is growing into one connected ecosystem for EV drivers, charging operators and payment services across India.",
    alt: "Miles at the centre connecting EV drivers, charging operators and payment services over a city at night",
    chips: [
      { icon: "business", label: "CPO partnerships", status: "soon" },
      { icon: "hub", label: "OCPI interoperability", status: "soon" },
      { icon: "bolt", label: "Real-time availability", status: "soon" },
    ],
  },
];

const ART = { w: 610, h: 470, x0: -110, cx: 195 };

// One depth layer of a scene. Layers drift at different speeds as you swipe, which gives the parallax depth.
function ArtLayer({ node, W, artH, scrollX, index, factor, float }) {
  const k = artH / ART.h;
  const layerW = ART.w * k;
  const left = W / 2 - (ART.cx - ART.x0) * k;
  const tx = scrollX.interpolate({
    inputRange: [(index - 1) * W, index * W, (index + 1) * W],
    outputRange: [-W * factor, 0, W * factor],
    extrapolate: "clamp",
  });
  const ty = float
    ? float.interpolate({ inputRange: [0, 1], outputRange: [-3, 3] })
    : 0;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        top: 0,
        left,
        width: layerW,
        height: artH,
        transform: [{ translateX: tx }, { translateY: ty }],
      }}
    >
      <Svg width={layerW} height={artH} viewBox={VIEWBOX}>
        {node}
      </Svg>
    </Animated.View>
  );
}

export default function OnboardingScreen({ initialIndex = 0 }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isNavigating = useRef(false);
  const { colors } = useTheme();
  const { width: W, height: H } = useWindowDimensions();
  const styles = useMemo(() => createStyles(colors, W), [colors, W]);
  const scenes = useMemo(() => SCENES.map((s) => s()), []);
  const scrollRef = useRef(null);
  const scrollX = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = useState(initialIndex);
  const isLast = index === SLIDES.length - 1;
  const artH = Math.round(Math.min((W * ART.h) / 390, H * 0.52));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          toValue: 1,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
        Animated.timing(float, {
          toValue: 0,
          duration: 2600,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: false,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  const goTo = (i, animated = true) => {
    const nextIndex = Math.max(0, Math.min(i, SLIDES.length - 1));

    setIndex(nextIndex);

    scrollRef.current?.scrollTo({
      x: nextIndex * W,
      animated,
    });
  };
  const finish = async () => {
    await setOnboarded();
    router.replace("/login");
  };
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false },
  );

  const handleNext = () => {
    if (isNavigating.current) return;

    if (isLast) {
      finish();
      return;
    }

    isNavigating.current = true;
    goTo(index + 1);
  };

  const onMomentumScrollEnd = (e) => {
    const nextIndex = Math.round(e.nativeEvent.contentOffset.x / W);

    setIndex(nextIndex);
    isNavigating.current = false;
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onMomentumScrollEnd={onMomentumScrollEnd}
        style={{ flex: 1 }}
      >
        {SLIDES.map((s, i) => {
          const op = scrollX.interpolate({
            inputRange: [(i - 0.6) * W, i * W, (i + 0.6) * W],
            outputRange: [0, 1, 0],
            extrapolate: "clamp",
          });
          const dx = scrollX.interpolate({
            inputRange: [(i - 1) * W, i * W, (i + 1) * W],
            outputRange: [60, 0, -60],
            extrapolate: "clamp",
          });
          return (
            <View key={s.id} style={{ width: W, flex: 1 }}>
              <View
                style={{
                  height: artH,
                  backgroundColor: s.bg,
                  overflow: "hidden",
                }}
                accessible
                accessibilityRole="image"
                accessibilityLabel={s.alt}
              >
                <ArtLayer
                  node={scenes[i].back}
                  W={W}
                  artH={artH}
                  scrollX={scrollX}
                  index={i}
                  factor={0.3}
                />
                <ArtLayer
                  node={scenes[i].mid}
                  W={W}
                  artH={artH}
                  scrollX={scrollX}
                  index={i}
                  factor={0.14}
                />
                <ArtLayer
                  node={scenes[i].front}
                  W={W}
                  artH={artH}
                  scrollX={scrollX}
                  index={i}
                  factor={-0.1}
                  float={float}
                />
              </View>
              <Animated.View
                style={[
                  styles.sheet,
                  { opacity: op, transform: [{ translateX: dx }] },
                ]}
              >
                <View style={styles.eyebrowRow}>
                  <View style={styles.eyebrowBar} />
                  <Text style={styles.eyebrow}>
                    {String(i + 1).padStart(2, "0")} · {s.eyebrow}
                  </Text>
                </View>
                <Text style={styles.title}>{s.title}</Text>
                <Text style={styles.sub}>{s.sub}</Text>
                <View style={styles.chips}>
                  {s.chips.map((c) => (
                    <FeatureChip key={c.label} colors={colors} {...c} />
                  ))}
                </View>
              </Animated.View>
            </View>
          );
        })}
      </ScrollView>

      {/* Top bar floats over the art */}
      <View
        pointerEvents="box-none"
        style={[styles.topBar, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.pill}>
          <Text style={styles.brand}>miles</Text>
          <View style={styles.brandDot} />
        </View>
        {!isLast ? (
          <TouchableOpacity
            style={styles.pill}
            onPress={finish}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
          >
            <Text style={styles.skip}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => goTo(i)}
              hitSlop={{ top: 10, bottom: 10, left: 4, right: 4 }}
            >
              <View style={[styles.dot, i === index && styles.dotActive]} />
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          style={styles.cta}
          onPress={handleNext}
          activeOpacity={0.9}
          accessibilityRole="button"
        >
          <Text style={styles.ctaText}>
            {isLast ? "Get started" : "Continue"}
          </Text>
          <MaterialIcons
            name="arrow-forward"
            size={18}
            color={colors.accentText}
          />
        </TouchableOpacity>
        {isLast ? (
          <TouchableOpacity onPress={finish} activeOpacity={0.7}>
            <Text style={styles.link}>I already have an account</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const createStyles = (colors, W) => {
  const small = W < 360;
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    topBar: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 18,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    pill: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 2,
      height: 32,
      paddingHorizontal: 14,
      borderRadius: 16,
      backgroundColor: "rgba(255,255,255,0.82)",
      alignItems: "center",
      justifyContent: "center",
    },
    brand: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: "#1D2B3C",
      letterSpacing: -0.4,
    },
    brandDot: {
      width: 5,
      height: 5,
      borderRadius: 1.5,
      backgroundColor: "#1FA85F",
      marginTop: -5,
      marginLeft: 1,
    },
    skip: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: "#1D2B3C" },
    sheet: {
      flex: 1,
      marginTop: -30,
      borderTopLeftRadius: 32,
      borderTopRightRadius: 32,
      backgroundColor: colors.background,
      paddingHorizontal: 24,
      paddingTop: 22,
    },
    eyebrowRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 8,
    },
    eyebrowBar: {
      width: 18,
      height: 2.5,
      borderRadius: 2,
      backgroundColor: colors.accent,
    },
    eyebrow: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      letterSpacing: 1.4,
      color: colors.accent,
    },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: small ? 23 : 26,
      lineHeight: small ? 28 : 31,
      letterSpacing: -0.8,
      color: colors.textPrimary,
    },
    sub: {
      fontFamily: fonts.body,
      fontSize: small ? 13 : 13.5,
      lineHeight: small ? 19 : 20,
      color: colors.textSecondary,
      marginTop: 8,
    },
    chips: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 14 },
    footer: {
      paddingHorizontal: 24,
      paddingTop: 10,
      gap: 14,
      backgroundColor: colors.background,
    },
    dotsRow: { flexDirection: "row", justifyContent: "center", gap: 6 },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.border,
    },
    dotActive: { width: 24, backgroundColor: colors.accent },
    cta: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 54,
      borderRadius: 16,
      backgroundColor: colors.accent,
    },
    ctaText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
    link: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
    },
  });
};
