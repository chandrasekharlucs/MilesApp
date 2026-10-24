// app/onboarding.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { setOnboarded } from "../utils/auth";

const { width: SCREEN_W } = Dimensions.get("window");

const SLIDES = [
  {
    id: "welcome",
    icon: "bolt",
    accent: true,
    title: "Charge\nanywhere",
    sub: "One app for every EV — car, bike, cycle, or truck. Every charging network in India, unified.",
  },
  {
    id: "find",
    icon: "explore",
    accent: false,
    title: "Find the\nnearest charger",
    sub: "Live availability, real prices in ₹, and one-tap navigation to the plug that works with your vehicle.",
  },
  {
    id: "scan",
    icon: "qr-code-scanner",
    accent: true,
    title: "Scan\n& charge",
    sub: "Point at the QR on the charger or tap your phone. Session starts automatically — no cards, no apps to switch.",
  },
  {
    id: "plug",
    icon: "ev-station",
    accent: false,
    title: "Plug &\nCharge",
    sub: "Scan your VIN once. After that, just plug in — the charger recognizes your car and starts automatically.",
  },
  {
    id: "track",
    icon: "analytics",
    accent: true,
    title: "Track\neverything",
    sub: "Battery health, energy used, money spent, CO₂ saved. All your EV data in one clean dashboard.",
  },
];

function Slide({ item, styles }) {
  return (
    <View style={styles.slide}>
      <View
        style={[styles.illustration, item.accent && styles.illustrationAccent]}
      >
        <MaterialIcons
          name={item.icon}
          size={72}
          color={
            item.accent ? styles.ctaText.color : styles.cta.backgroundColor
          }
        />
      </View>

      <View style={styles.slideText}>
        <Text style={styles.slideTitle}>{item.title}</Text>
        <Text style={styles.slideSub}>{item.sub}</Text>
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const scrollRef = useRef(null);
  const [index, setIndex] = useState(0);

  const isLast = index === SLIDES.length - 1;

  const handleNext = () => {
    if (isLast) {
      finish();
      return;
    }
    const next = index + 1;
    scrollRef.current?.scrollTo({ x: next * SCREEN_W, animated: true });
    setIndex(next);
  };

  const finish = async () => {
    await setOnboarded();
    router.replace("/login");
  };

  const handleScroll = (e) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
    if (i !== index) setIndex(i);
  };

  return (
    <View style={styles.screen}>
      {/* Skip */}
      <View style={[styles.topBar, { paddingTop: insets.top + 12 }]}>
        {!isLast ? (
          <TouchableOpacity onPress={finish} activeOpacity={0.7}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
      </View>

      {/* Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {SLIDES.map((s) => (
          <View key={s.id} style={{ width: SCREEN_W, flex: 1 }}>
            <Slide item={s} styles={styles} />
          </View>
        ))}
      </ScrollView>

      {/* Bottom controls */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 24 }]}>
        {/* Progress dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>

        {/* CTA */}
        <TouchableOpacity
          style={styles.cta}
          onPress={handleNext}
          activeOpacity={0.9}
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
      </View>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },

    topBar: {
      paddingHorizontal: 24,
      paddingBottom: 8,
      alignItems: "flex-end",
    },
    skipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textSecondary,
    },

    slide: {
      flex: 1,
      paddingHorizontal: 32,
      justifyContent: "center",
      alignItems: "center",
      gap: 48,
    },
    illustration: {
      width: 160,
      height: 160,
      borderRadius: 48,
      backgroundColor: colors.accentMuted,
      borderWidth: 1,
      borderColor: colors.accentBorder,
      alignItems: "center",
      justifyContent: "center",
    },
    illustrationAccent: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    slideText: { alignItems: "center", gap: 14 },
    slideTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 34,
      color: colors.textPrimary,
      letterSpacing: -1.2,
      textAlign: "center",
      lineHeight: 40,
    },
    slideSub: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 22,
      maxWidth: 300,
    },

    footer: {
      paddingHorizontal: 24,
      gap: 20,
    },
    dotsRow: {
      flexDirection: "row",
      justifyContent: "center",
      gap: 6,
    },
    dot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.border,
    },
    dotActive: {
      width: 24,
      backgroundColor: colors.accent,
    },
    cta: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
    },
    ctaText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
  });
