// src/components/Header.js
// Fixed top navigation bar shared by all four screens

import { MaterialIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../constants/colors";

/**
 * Header component
 * Props:
 *   - title (optional) — shown to the right of the bolt icon; defaults to 'Miles'
 */
export default function Header({ title = "Miles" }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      {/* Left: Logo */}
      <View style={styles.logoRow}>
        <MaterialIcons name="bolt" size={24} color={colors.indigo400} />
        <Text style={styles.logoText}>{title}</Text>
      </View>

      {/* Right: Notification bell */}
      <TouchableOpacity
        style={styles.iconButton}
        activeOpacity={0.7}
        accessibilityLabel="Notifications"
      >
        <MaterialIcons name="notifications" size={24} color="#94a3b8" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    // Mimics: fixed top-0 z-50 bg-[#091328] shadow-[0_20px_40px_rgba(0,0,0,0.4)]
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    backgroundColor: colors.headerBg,
    paddingHorizontal: 24,
    paddingBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    // Shadow (iOS)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    // Elevation (Android)
    elevation: 8,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoText: {
    // font-['Lexend'] font-black italic text-xl text-indigo-400 tracking-tight
    fontFamily: fonts.headlineBlack,
    fontStyle: "italic",
    fontSize: 20,
    color: colors.indigo400,
    letterSpacing: -0.5,
    marginLeft: 8,
  },
  iconButton: {
    padding: 8,
    borderRadius: 999,
  },
});
