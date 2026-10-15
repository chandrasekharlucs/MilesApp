// src/screens/GarageScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import BackHeader from "../components/BackHeader";
import { fonts } from "../constants/colors";
import { DIAGNOSTICS, VEHICLES } from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";
const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDAPZPBmP5IUxTB0Ldm7ZIap9etSL2hxZPOtuGa8rd5ODBgJKWl_wYxom2zLkEfIUCHtRzOVuCA-e21WAFCc1ocTC2gpz-yq7DrjIniIVEMYbN5e-89b_Lf65JKcz8dWOAXLeNRdZzyI7NxASsPHpBHguwzA_YaQNSW-RFRYsrn4qK3S519p9Ome9akfs_O4cw8uTVlWNxNkWyALt362H6ZagMTOOHgmK5aMn4GHciHqDz_W-l6ZNz3qev9i_P8oTeev171i2YMmPg";

export default function GarageScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const primaryVehicle = VEHICLES.find((v) => v.isPrimary) || VEHICLES[0];

  return (
    <View style={styles.screen}>
      <BackHeader title="My Garage" onBack={() => router.back()} />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 76, paddingBottom: insets.bottom + 40 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero vehicle */}
        <View style={styles.heroCard}>
          <View style={styles.heroImageWrap}>
            <AppImage
              source={{ uri: HERO_IMAGE }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.heroImageOverlay} />
          </View>
          <View style={styles.heroBody}>
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroName}>{primaryVehicle.name}</Text>
                <Text style={styles.heroSub}>
                  {primaryVehicle.model} • {primaryVehicle.year}
                </Text>
              </View>
              <View style={styles.connectedBadge}>
                <View style={styles.connectedDot} />
                <Text style={styles.connectedText}>Connected</Text>
              </View>
            </View>

            <View style={styles.heroStats}>
              <View style={styles.heroStat}>
                <MaterialIcons name="bolt" size={16} color={colors.accent} />
                <Text style={styles.heroStatValue}>{primaryVehicle.soc}%</Text>
                <Text style={styles.heroStatLabel}>Battery</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStat}>
                <MaterialIcons
                  name="favorite"
                  size={16}
                  color={colors.accent}
                />
                <Text style={styles.heroStatValue}>
                  {primaryVehicle.health}/100
                </Text>
                <Text style={styles.heroStatLabel}>Health</Text>
              </View>
              <View style={styles.heroStatDivider} />
              <View style={styles.heroStat}>
                <MaterialIcons name="route" size={16} color={colors.accent} />
                <Text style={styles.heroStatValue}>
                  {primaryVehicle.range} km
                </Text>
                <Text style={styles.heroStatLabel}>Range</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Diagnostics */}
        <Text style={styles.sectionTitle}>System diagnostics</Text>
        <View style={styles.card}>
          {DIAGNOSTICS.map((d, i) => (
            <TouchableOpacity
              key={d.id}
              style={[
                styles.diagRow,
                i < DIAGNOSTICS.length - 1 && styles.rowDivider,
              ]}
              activeOpacity={0.8}
            >
              <View style={styles.diagIcon}>
                <MaterialIcons
                  name={d.icon}
                  size={18}
                  color={colors.textSecondary}
                />
              </View>
              <Text style={styles.diagLabel}>{d.label}</Text>
              <Text style={styles.diagValue}>{d.value}</Text>
              <MaterialIcons
                name="chevron-right"
                size={18}
                color={colors.textTertiary}
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Fleet */}
        <View style={styles.fleetHeader}>
          <Text style={styles.sectionTitle}>All vehicles</Text>
          <TouchableOpacity
            onPress={() => router.push("/add-vehicle")}
            activeOpacity={0.7}
          >
            <Text style={styles.addLink}>+ Add</Text>
          </TouchableOpacity>
        </View>

        <View style={{ gap: 10 }}>
          {VEHICLES.map((v) => (
            <View key={v.id} style={styles.vehicleRow}>
              <View style={styles.vehicleIcon}>
                <MaterialIcons name={v.icon} size={20} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.vehicleNameRow}>
                  <Text style={styles.vehicleName}>{v.name}</Text>
                  {v.isPrimary && (
                    <View style={styles.primaryBadge}>
                      <Text style={styles.primaryBadgeText}>Primary</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.vehicleType}>
                  {v.type} • {v.range} km range
                </Text>
              </View>
              <View style={styles.socBlock}>
                <Text style={styles.socValue}>{v.soc}%</Text>
                <View style={styles.socBar}>
                  <View style={[styles.socFill, { width: `${v.soc}%` }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 20 },

    heroCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    heroImageWrap: { height: 160, position: "relative" },
    heroImage: { width: "100%", height: "100%" },
    heroImageOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.2)",
    },
    heroBody: { padding: 18, gap: 18 },
    heroTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    heroName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 18,
      color: colors.textPrimary,
    },
    heroSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    connectedBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    connectedDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.accent,
    },
    connectedText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.accent,
    },
    heroStats: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: 4,
    },
    heroStat: { flex: 1, alignItems: "center", gap: 6 },
    heroStatDivider: { width: 1, height: 32, backgroundColor: colors.border },
    heroStatValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    heroStatLabel: {
      fontFamily: fonts.body,
      fontSize: 10,
      color: colors.textTertiary,
      letterSpacing: 0.5,
    },

    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
      marginLeft: 2,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: "hidden",
    },
    diagRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 14,
    },
    rowDivider: {
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    diagIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
      justifyContent: "center",
    },
    diagLabel: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
    },
    diagValue: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },

    fleetHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    addLink: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.accent,
    },

    vehicleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border,
    },
    vehicleIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.tileGreen,
      alignItems: "center",
      justifyContent: "center",
    },
    vehicleNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
    vehicleName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    vehicleType: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    primaryBadge: {
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
    },
    primaryBadgeText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 9,
      color: colors.accent,
      letterSpacing: 0.5,
    },
    socBlock: { alignItems: "flex-end", gap: 6, minWidth: 60 },
    socValue: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
    socBar: {
      width: 56,
      height: 4,
      backgroundColor: colors.surfaceElevated,
      borderRadius: 999,
      overflow: "hidden",
    },
    socFill: {
      height: "100%",
      backgroundColor: colors.accent,
      borderRadius: 999,
    },
  });
