// src/screens/StationDetailScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import { colors, fonts } from "../constants/colors";
import { STATIONS, TIME_SLOTS } from "../constants/mockData";

const STICKY_BAR_HEIGHT = 54 + 12 + 12;

const AMENITY_ICONS = {
  Parking: "local-parking",
  Restroom: "wc",
  Café: "local-cafe",
  "Wi-Fi": "wifi",
};

export default function StationDetailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [selectedSlot, setSelectedSlot] = useState(2);

  const station = STATIONS.find((s) => s.id === params.id) || STATIONS[0];

  return (
    <View style={styles.screen}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + STICKY_BAR_HEIGHT + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <AppImage
            source={{ uri: station.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.heroOverlay} />

          <View style={[styles.heroTop, { top: insets.top + 8 }]}>
            <TouchableOpacity
              style={styles.heroBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
            >
              <MaterialIcons name="arrow-back" size={20} color={colors.white} />
            </TouchableOpacity>
            <View style={{ flexDirection: "row", gap: 8 }}>
              <TouchableOpacity style={styles.heroBtn} activeOpacity={0.8}>
                <MaterialIcons name="share" size={18} color={colors.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.heroBtn} activeOpacity={0.8}>
                <MaterialIcons
                  name="favorite-border"
                  size={18}
                  color={colors.white}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.heroBottom}>
            <View style={styles.availBadge}>
              <View style={styles.availDot} />
              <Text style={styles.availText}>
                {station.availableLabel} available
              </Text>
            </View>
            <Text style={styles.heroName}>{station.name}</Text>
            <Text style={styles.heroAddress}>
              {station.area} • {station.distance}
            </Text>
          </View>
        </View>

        <View style={styles.body}>
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <MaterialIcons name="bolt" size={18} color={colors.accent} />
              <Text style={styles.statValue}>{station.power}</Text>
              <Text style={styles.statLabel}>Speed</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="payments" size={18} color={colors.accent} />
              <Text style={styles.statValue}>₹{station.pricePerKwh}</Text>
              <Text style={styles.statLabel}>per kWh</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialIcons name="star" size={18} color={colors.warning} />
              <Text style={styles.statValue}>{station.rating}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available connectors</Text>
            <View style={styles.connectorCard}>
              {station.connectorTypes.map((type, i, arr) => (
                <View
                  key={type}
                  style={[
                    styles.connectorRow,
                    i < arr.length - 1 && styles.rowDivider,
                  ]}
                >
                  <View style={styles.connectorIcon}>
                    <MaterialIcons
                      name="ev-station"
                      size={20}
                      color={colors.accent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.connectorType}>{type}</Text>
                    <Text style={styles.connectorPower}>
                      Max {station.power}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.connectorStatus,
                      {
                        color: station.isAvailable
                          ? colors.accent
                          : colors.error,
                      },
                    ]}
                  >
                    {station.isAvailable ? "Free" : "Busy"}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amenities</Text>
            <View style={styles.amenitiesRow}>
              {station.amenities.map((a) => (
                <View key={a} style={styles.amenityPill}>
                  <MaterialIcons
                    name={AMENITY_ICONS[a] || "check"}
                    size={16}
                    color={colors.textSecondary}
                  />
                  <Text style={styles.amenityText}>{a}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select arrival window</Text>
            <View style={styles.slotsGrid}>
              {TIME_SLOTS.map((slot) => {
                const isFull = slot.status === "full";
                const isSelected = selectedSlot === slot.id;
                return (
                  <TouchableOpacity
                    key={slot.id}
                    style={[
                      styles.slot,
                      isSelected && styles.slotSelected,
                      isFull && styles.slotFull,
                    ]}
                    onPress={() => !isFull && setSelectedSlot(slot.id)}
                    disabled={isFull}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.slotLabel,
                        isSelected && { color: colors.accent },
                        isFull && { color: colors.textTertiary },
                      ]}
                    >
                      {slot.label}
                    </Text>
                    <Text
                      style={[
                        styles.slotTime,
                        isSelected && { color: colors.accent },
                        isFull && { color: colors.textDisabled },
                      ]}
                    >
                      {slot.time}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.stickyBar, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.reserveBtn} activeOpacity={0.9}>
          <MaterialIcons
            name="event-available"
            size={20}
            color={colors.accentText}
          />
          <Text style={styles.reserveBtnText}>
            Reserve • {TIME_SLOTS[selectedSlot].time}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },

  hero: { height: 300, position: "relative" },
  heroImage: { width: "100%", height: "100%" },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  heroTop: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 10,
  },
  heroBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroBottom: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    gap: 6,
  },
  availBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.accentMuted,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: colors.accentBorder,
  },
  availDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  availText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.accent,
  },
  heroName: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 26,
    color: colors.white,
    letterSpacing: -0.8,
    marginTop: 4,
  },
  heroAddress: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
  },

  body: { padding: 20, gap: 24, marginTop: 4 },

  statsRow: { flexDirection: "row", gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statValue: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  statLabel: {
    fontFamily: fonts.body,
    fontSize: 11,
    color: colors.textTertiary,
  },

  section: { gap: 12 },
  sectionTitle: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.textTertiary,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginLeft: 2,
  },

  connectorCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  connectorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  connectorIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.tileGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  connectorType: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  connectorPower: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  connectorStatus: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 12,
  },

  amenitiesRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  amenityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  amenityText: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.textSecondary,
  },

  slotsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  slot: {
    flex: 1,
    minWidth: "30%",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  slotSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentMuted,
  },
  slotFull: { opacity: 0.4 },
  slotLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 10,
    color: colors.textTertiary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  slotTime: {
    fontFamily: fonts.headlineSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },

  stickyBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  reserveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.accent,
  },
  reserveBtnText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 15,
    color: colors.accentText,
  },
});
