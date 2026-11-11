// components/BrandMark.jsx
// The Miles bolt mark: a solid accent tile with the bolt knocked out in the
// background colour. This matches the app-icon treatment used in the
// onboarding illustrations, so the login screen, splash and auth loader all
// show the same logo instead of three different bolts.
import { Platform, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme } from "../hooks/useTheme";

// Material "bolt" silhouette, drawn as a path instead of a font glyph.
// An icon-font glyph is laid out inside the text line box, which shaved the
// top and bottom of the bolt on Android; a viewBox scales it without clipping.
const BOLT_PATH =
  "M11 21h-1l1-7H7.5c-.58 0-.57-.32-.38-.66.19-.34.05-.08.07-.12C8.48 10.94 10.42 7.54 13 3h1l-1 7h3.5c.49 0 .56.33.47.51l-.07.15C12.96 17.55 11 21 11 21z";

export default function BrandMark({ size = 64, glow = true, style }) {
  const { colors } = useTheme();
  const radius = Math.round(size * 0.3);
  const bolt = Math.round(size * 0.58);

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
      <Svg width={bolt} height={bolt} viewBox="0 0 24 24">
        <Path d={BOLT_PATH} fill={colors.accentText} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: "center", justifyContent: "center" },
});
