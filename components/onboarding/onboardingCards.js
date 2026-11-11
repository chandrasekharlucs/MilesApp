// Small shared pieces for the onboarding screens. Pure React Native + your theme; no extra packages.
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Text, View } from "react-native";
import { fonts } from "../../constants/colors";

/** LIVE = implemented today, SOON = in progress / on the roadmap. Keeps the story honest. */
export function StatusBadge({ colors, status }) {
  if (!status) return null;
  const live = status === "live";
  const tone = live ? colors.success : colors.warning;
  return (
    <View
      style={{
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: live ? colors.tileGreen : colors.tileAmber,
        borderWidth: 1,
        borderColor: tone,
      }}
    >
      <Text
        style={{
          fontFamily: fonts.bodySemiBold,
          fontSize: 8.5,
          letterSpacing: 0.7,
          color: tone,
        }}
      >
        {live ? "LIVE" : "SOON"}
      </Text>
    </View>
  );
}

/** Compact feature pill: icon + label + status. */
export function FeatureChip({ colors, icon, label, status }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        paddingVertical: 7,
        paddingLeft: 8,
        paddingRight: 10,
        borderRadius: 14,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 8,
          backgroundColor: colors.accentMuted,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MaterialIcons name={icon} size={14} color={colors.accent} />
      </View>
      <Text
        style={{
          fontFamily: fonts.bodySemiBold,
          fontSize: 12,
          color: colors.textPrimary,
        }}
      >
        {label}
      </Text>
      <StatusBadge colors={colors} status={status} />
    </View>
  );
}
