// src/components/BackHeader.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";

/**
 * BackHeader
 *
 * Used on tab screens other than Home. Shows a back arrow + screen title.
 * Tapping back always navigates to the Home tab (index).
 *
 * Props:
 *   title  — screen name shown centered
 *   onBack — optional override; if provided, called instead of default navigation
 */
export default function BackHeader({ title = "", onBack }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleBack = () => {
    if (onBack) return onBack();
    // Default: jump to the Home tab inside the (tabs) group
    router.navigate("/(tabs)");
  };

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <TouchableOpacity
        style={styles.backBtn}
        onPress={handleBack}
        activeOpacity={0.7}
        accessibilityLabel="Go back to home"
        accessibilityRole="button"
      >
        <MaterialIcons name="arrow-back" size={20} color={colors.textPrimary} />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>

      {/* Spacer to keep the title centered */}
      <View style={{ width: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "start",
    gap: 20,
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: colors.background,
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
  title: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 20,
    color: colors.textPrimary,
  },
});
