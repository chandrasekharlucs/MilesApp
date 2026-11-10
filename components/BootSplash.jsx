// components/BootSplash.jsx
// Shown while the app is restoring the session, checking onboarding state, or
// mounting the tabs. It paints the themed background immediately so the native
// white window never shows through during a route change.
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import BrandMark from "./BrandMark";

export default function BootSplash({ showWord = true }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <BrandMark size={64} />
      {showWord ? (
        <Text style={[styles.word, { color: colors.textPrimary }]}>Miles</Text>
      ) : null}
      <ActivityIndicator
        size="small"
        color={colors.accent}
        style={styles.spinner}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  word: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 26,
    letterSpacing: -1,
    marginTop: 18,
  },
  spinner: { marginTop: 14 },
});
