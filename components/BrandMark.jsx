// components/BrandMark.jsx
// The Miles bolt mark: a solid accent tile with the bolt knocked out in the
// background colour. This matches the app-icon treatment used in the
// onboarding illustrations, so the login screen, splash and auth loader all
// show the same logo instead of three different bolts.
import { MaterialIcons } from "@expo/vector-icons";
import { Platform, StyleSheet, View } from "react-native";
import { useTheme } from "../hooks/useTheme";

export default function BrandMark({ size = 64, glow = true, style }) {
  const { colors } = useTheme();
  const radius = Math.round(size * 0.3);
  const bolt = Math.round(size * 0.5);

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel="Miles"
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: radius,
          backgroundColor: colors.accent,
        },
        glow &&
          Platform.OS !== "web" && {
            shadowColor: colors.accent,
            shadowOpacity: 0.35,
            shadowRadius: size * 0.4,
            shadowOffset: { width: 0, height: 0 },
            elevation: 10,
          },
        style,
      ]}
    >
      <MaterialIcons name="bolt" size={bolt} color={colors.accentText} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});
