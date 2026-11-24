// components/StatusPill.js
// Single source of truth for station/connector status wording and colours.
import { StyleSheet, Text, View } from "react-native";
import { fonts } from "../constants/colors";

const TONES = {
  available: (colors) => ({
    backgroundColor: colors.accentMuted,
    borderColor: colors.accentBorder,
    dot: colors.accent,
    text: colors.accent,
  }),
  busy: (colors) => ({
    backgroundColor: colors.tileAmber,
    borderColor: colors.warning,
    dot: colors.warning,
    text: colors.warning,
  }),
  unavailable: (colors) => ({
    backgroundColor: colors.tileRed,
    borderColor: colors.error,
    dot: colors.error,
    text: colors.error,
  }),
  unknown: (colors) => ({
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    dot: colors.textTertiary,
    text: colors.textSecondary,
  }),
};

export default function StatusPill({ status, colors, compact = false }) {
  const tone = (TONES[status?.tone] || TONES.unknown)(colors);
  return (
    <View
      style={[
        styles.pill,
        compact && styles.compact,
        {
          backgroundColor: tone.backgroundColor,
          borderColor: tone.borderColor,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: tone.dot }]} />
      <Text style={[styles.text, { color: tone.text }]} numberOfLines={1}>
        {status?.label || "Status not available"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: "flex-start",
    maxWidth: "100%",
  },
  compact: { paddingHorizontal: 8, paddingVertical: 4, gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    flexShrink: 1,
  },
});
