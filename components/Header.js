// src/components/Header.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import AppImage from "./AppImage";

// Addresses longer than this are hidden in the header (tap still opens search)
const MAX_ADDRESS_CHARS = 32;

export default function Header({
  location = "",
  locationSub = "Set your location",
  userName = "User",
  avatarUri,
  onLocationPress,
  onAvatarPress,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const initial = (userName.trim()[0] || "U").toUpperCase();

  const showAddress = !!location && location.length <= MAX_ADDRESS_CHARS;

  const chevron = !!onLocationPress && (
    <MaterialIcons
      name="keyboard-arrow-down"
      size={16}
      color={colors.textSecondary}
    />
  );

  return (
    <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <TouchableOpacity
        style={styles.locationBtn}
        onPress={onLocationPress}
        activeOpacity={0.7}
        disabled={!onLocationPress}
      >
        <MaterialIcons name="location-on" size={18} color={colors.accent} />
        <View style={styles.locationTextWrap}>
          <View style={styles.locationMainRow}>
            <Text style={styles.locationMain} numberOfLines={1}>
              {locationSub}
            </Text>
            {!showAddress && chevron}
          </View>

          {showAddress && (
            <View style={styles.locationRow}>
              <Text style={styles.locationSub} numberOfLines={1}>
                {location}
              </Text>
              {chevron}
            </View>
          )}
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.avatarBtn}
        onPress={onAvatarPress}
        activeOpacity={0.8}
        disabled={!onAvatarPress}
      >
        {avatarUri ? (
          <View style={styles.avatar}>
            <AppImage
              source={{ uri: avatarUri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
            />
          </View>
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarFallback}>{initial}</Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    header: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 50,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 12,
      backgroundColor: colors.background,
    },
    locationBtn: {
      flexDirection: "row",
      alignItems: "center",
      flex: 1,
      marginRight: 12,
    },
    locationTextWrap: { marginLeft: 6, flex: 1 },
    locationMainRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    locationRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      marginTop: 1,
    },
    locationMain: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
      flexShrink: 1,
    },
    locationSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      flexShrink: 1,
    },
    avatarBtn: { padding: 2 },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1.5,
      borderColor: colors.accentBorder,
      overflow: "hidden",
    },
    avatarFallback: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 16,
      color: colors.accent,
    },
  });
