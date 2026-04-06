// src/screens/ReserveListScreen.js
// Parent screen for the Reserve tab.
// Shows search, filter chips, and a list of station cards.
// Tapping a card pushes to /station-detail with the station data as params.

import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import Header from "../components/Header";
import { colors, fonts } from "../constants/colors";

const { width: W } = Dimensions.get("window");

// ─── Station data ─────────────────────────────────────────────────────────────
const STATIONS = [
  {
    id: 1,
    name: "Kinetic Hub - Downtown",
    address: "14 Circuit Ave, Downtown",
    dist: "1.2 mi",
    speed: "350kW",
    speedLabel: "Ultra-Fast",
    price: "$0.42",
    available: "4/6",
    isAvail: true,
    tags: ["Parking", "EVgo Network"],
    bg: colors.surfaceContainerHigh,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuACy6urbz3ENrenJZ8B9iq0LWdbBR0eEEUUsPYjbJqyRUEr0vS1vXfLra-ia5Jv4nwkNZU76XzCKTNaaib0-o8CeWbl00VXFz0DJZ0uzsC2VMsw0ZWtSTodUmjWh164qEkriZZRiQLMg46seJZ8gtJ8QdPGM7Iyg6ida2VbMEy5LU4bNynYMkYfgoetz9yeGXEUMU9O28lm0FwzY0vntR8UhJTAQI6u5yJ6j1H7LqNu9ecPIzgPxWILcYwd6XIREDA7yKD3Dpsk8h8",
  },
  {
    id: 2,
    name: "Neon Pulse Plaza",
    address: "88 Neon Blvd, Midtown",
    dist: "2.8 mi",
    speed: "150kW",
    speedLabel: "Fast Charge",
    price: "$0.38",
    available: "2/8",
    isAvail: true,
    tags: [],
    bg: colors.surfaceContainerLow,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCQjudgXhCbXrNylGNYc9b3GBnfgb8tCAZjhT7emarMlnOYpCoCck-MXG3RMEUqihEBmH-bedaP0zEyviQasGn0cDa6DVHYvphKAw3LoZsvuIwcf28eDdQAGh1NNc2AnI4DyHITmJcsIjdWXmp7cCHGi85eZ6nvgTtbm8kTkbI1aYlBi81T5ht7mV5xNQVm-5dWY8Qjq1g4b5gAzZ6izY6qvJn0krkpDOooLFxeaXfxX-QNCTAOnGCv_KsfFBTzj3N3R8gpIJIOpVw",
  },
  {
    id: 3,
    name: "Circuit City North",
    address: "3 North Grid St",
    dist: "3.5 mi",
    speed: "350kW",
    speedLabel: "Ultra-Fast",
    price: "$0.45",
    available: "0/4",
    isAvail: false,
    tags: [],
    bg: colors.surfaceContainerHigh,
    image:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCQjudgXhCbXrNylGNYc9b3GBnfgb8tCAZjhT7emarMlnOYpCoCck-MXG3RMEUqihEBmH-bedaP0zEyviQasGn0cDa6DVHYvphKAw3LoZsvuIwcf28eDdQAGh1NNc2AnI4DyHITmJcsIjdWXmp7cCHGi85eZ6nvgTtbm8kTkbI1aYlBi81T5ht7mV5xNQVm-5dWY8Qjq1g4b5gAzZ6izY6qvJn0krkpDOooLFxeaXfxX-QNCTAOnGCv_KsfFBTzj3N3R8gpIJIOpVw",
  },
];

const PREMIUM = {
  name: "Volt Reserve Elite",
  address: "1 Premium Drive, Neo-Veridia",
  dist: "4.1 mi",
  speed: "350kW",
  price: "$0.48",
  available: "6/6",
  isAvail: true,
  image:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuACy6urbz3ENrenJZ8B9iq0LWdbBR0eEEUUsPYjbJqyRUEr0vS1vXfLra-ia5Jv4nwkNZU76XzCKTNaaib0-o8CeWbl00VXFz0DJZ0uzsC2VMsw0ZWtSTodUmjWh164qEkriZZRiQLMg46seJZ8gtJ8QdPGM7Iyg6ida2VbMEy5LU4bNynYMkYfgoetz9yeGXEUMU9O28lm0FwzY0vntR8UhJTAQI6u5yJ6j1H7LqNu9ecPIzgPxWILcYwd6XIREDA7yKD3Dpsk8h8",
};

const FILTERS = [
  "CCS",
  "NACS",
  "350kW+",
  "Available Now",
  "Brand",
  "Parking",
  "Fast Charge",
  "24/7",
];

// ─── Station card ─────────────────────────────────────────────────────────────
function StationCard({ station, onPress }) {
  return (
    <TouchableOpacity
      style={[cardStyles.card, { backgroundColor: station.bg }]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      {/* Watermark ev_station icon */}
      <View style={cardStyles.watermark} pointerEvents="none">
        <MaterialIcons name="ev-station" size={96} color={colors.primary} />
      </View>

      {/* Top: name + availability badge */}
      <View style={cardStyles.topRow}>
        <View style={{ flex: 1 }}>
          <Text style={cardStyles.name}>{station.name}</Text>
          <View style={cardStyles.distRow}>
            <MaterialIcons
              name="location-on"
              size={11}
              color={colors.onSurfaceVariant}
            />
            <Text style={cardStyles.dist}>{station.dist}</Text>
          </View>
        </View>
        <View
          style={[
            cardStyles.availBadge,
            !station.isAvail && cardStyles.availBadgeEmpty,
          ]}
        >
          <Text
            style={[
              cardStyles.availText,
              !station.isAvail && { color: colors.error },
            ]}
          >
            {station.available} available
          </Text>
        </View>
      </View>

      {/* Stats row: speed + price */}
      <View style={cardStyles.statsRow}>
        <View style={cardStyles.stat}>
          <View style={cardStyles.statIcon}>
            <MaterialIcons name="bolt" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={cardStyles.statValue}>{station.speed}</Text>
            <Text style={cardStyles.statLabel}>{station.speedLabel}</Text>
          </View>
        </View>
        <View style={cardStyles.stat}>
          <View style={cardStyles.statIcon}>
            <MaterialIcons name="payments" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={cardStyles.statValue}>{station.price}</Text>
            <Text style={cardStyles.statLabel}>per kWh</Text>
          </View>
        </View>
      </View>

      {/* Tags */}
      {station.tags.length > 0 && (
        <View style={cardStyles.tagsRow}>
          {station.tags.map((t) => (
            <View
              key={t}
              style={[
                cardStyles.tag,
                t.includes("Network") ||
                t.includes("EVgo") ||
                t.includes("Partner")
                  ? cardStyles.tagPrimary
                  : cardStyles.tagNeutral,
              ]}
            >
              {!t.includes("Network") && !t.includes("EVgo") && (
                <MaterialIcons
                  name="local-parking"
                  size={10}
                  color={colors.onSurfaceVariant}
                />
              )}
              <Text
                style={[
                  cardStyles.tagText,
                  (t.includes("Network") || t.includes("EVgo")) && {
                    color: colors.primary,
                  },
                ]}
              >
                {t}
              </Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 20,
    gap: 16,
    overflow: "hidden",
    position: "relative",
  },
  watermark: {
    position: "absolute",
    right: -20,
    bottom: -20,
    opacity: 0.07,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  name: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 18,
    color: colors.onSurface,
    lineHeight: 22,
  },
  distRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 4,
  },
  dist: {
    fontFamily: fonts.body,
    fontSize: 12,
    color: colors.onSurfaceVariant,
  },
  availBadge: {
    backgroundColor: "rgba(206,238,147,0.12)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 0,
  },
  availBadgeEmpty: {
    backgroundColor: "rgba(167,1,56,0.12)",
  },
  availText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 11,
    color: colors.secondary,
  },
  statsRow: {
    flexDirection: "row",
    gap: 24,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontFamily: fonts.headlineBlack,
    fontSize: 18,
    color: colors.onSurface,
    lineHeight: 20,
  },
  statLabel: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  tagsRow: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagNeutral: { backgroundColor: colors.surfaceContainer },
  tagPrimary: { backgroundColor: "rgba(163,166,255,0.10)" },
  tagText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 9,
    color: colors.onSurfaceVariant,
  },
});

// ─── Premium featured card ────────────────────────────────────────────────────
function PremiumCard({ station, onPress }) {
  return (
    <TouchableOpacity
      style={premStyles.card}
      onPress={onPress}
      activeOpacity={0.88}
    >
      <View style={premStyles.imageSide}>
        <AppImage
          source={{ uri: station.image }}
          style={premStyles.image}
          resizeMode="cover"
        />
      </View>
      <View style={premStyles.info}>
        <View style={premStyles.badge}>
          <Text style={premStyles.badgeText}>Premium Partner</Text>
        </View>
        <Text style={premStyles.name}>{station.name}</Text>
        <Text style={premStyles.desc}>
          Lightning-fast charging with concierge lounge access and automated
          docking.
        </Text>
        <View style={premStyles.statsRow}>
          <View>
            <Text style={premStyles.statVal}>{station.speed}</Text>
            <Text style={premStyles.statLab}>Speed</Text>
          </View>
          <View>
            <Text style={premStyles.statVal}>{station.price}</Text>
            <Text style={premStyles.statLab}>Price</Text>
          </View>
        </View>
        <View style={premStyles.amenRow}>
          <View style={premStyles.amenItem}>
            <MaterialIcons
              name="local-parking"
              size={14}
              color={colors.secondary}
            />
            <Text style={premStyles.amenText}>VIP Parking</Text>
          </View>
          <View style={premStyles.amenItem}>
            <MaterialIcons
              name="restaurant"
              size={14}
              color={colors.secondary}
            />
            <Text style={premStyles.amenText}>Lounge & Cafe</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const premStyles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: "rgba(147,150,255,0.08)",
    overflow: "hidden",
    flexDirection: "column",
    gap: 0,
  },
  imageSide: {
    height: 180,
    width: "100%",
    borderRadius: 20,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  info: {
    padding: 20,
    gap: 10,
  },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 9,
    color: colors.onPrimaryFixed,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  name: {
    fontFamily: fonts.headlineBlack,
    fontSize: 22,
    color: colors.onSurface,
    letterSpacing: -0.5,
  },
  desc: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: colors.onSurfaceVariant,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: "row",
    gap: 24,
  },
  statVal: {
    fontFamily: fonts.headlineBlack,
    fontSize: 20,
    color: colors.secondary,
    lineHeight: 22,
  },
  statLab: {
    fontFamily: fonts.label,
    fontSize: 9,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  amenRow: {
    flexDirection: "row",
    gap: 16,
  },
  amenItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  amenText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.secondary,
  },
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ReserveScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(0);

  const goToStation = (station) => {
    router.push({
      pathname: "/station-detail",
      params: {
        name: station.name,
        address: station.address,
        dist: station.dist,
        image: station.image,
        price: station.price,
        speed: station.speed,
        speedLabel: station.speedLabel,
        available: station.isAvail,
      },
    });
  };

  return (
    <View style={styles.screen}>
      <Header />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
      >
        {/* ── Sticky search + filters ── */}
        <View style={styles.stickyHeader}>
          {/* Search bar */}
          <View style={styles.searchRow}>
            <MaterialIcons
              name="search"
              size={22}
              color={colors.onSurfaceVariant}
              style={styles.searchIcon}
            />
            <TextInput
              style={styles.searchInput}
              placeholder="Search area or station"
              placeholderTextColor={colors.onSurfaceVariant}
              value={search}
              onChangeText={setSearch}
            />
            <TouchableOpacity style={styles.filterTuneBtn} activeOpacity={0.8}>
              <MaterialIcons name="tune" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Filter chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {FILTERS.map((f, i) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.filterChip,
                  activeFilter === i && styles.filterChipActive,
                ]}
                onPress={() => setActiveFilter(i)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    activeFilter === i && styles.filterChipTextActive,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Section label ── */}
        <Text style={styles.sectionLabel}>Recommended Stations</Text>

        {/* ── Station cards ── */}
        <View style={styles.cardList}>
          {STATIONS.map((s) => (
            <StationCard
              key={s.id}
              station={s}
              onPress={() => goToStation(s)}
            />
          ))}

          {/* Premium card */}
          <PremiumCard station={PREMIUM} onPress={() => goToStation(PREMIUM)} />
        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surface },
  scroll: { paddingHorizontal: 20 },

  stickyHeader: {
    backgroundColor: colors.surface,
    paddingBottom: 16,
    gap: 14,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: 16,
    height: 56,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchIcon: {},
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.onSurface,
  },
  filterTuneBtn: {
    padding: 6,
  },
  filterRow: {
    gap: 8,
    paddingHorizontal: 2,
  },
  filterChip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
  },
  filterChipActive: {
    backgroundColor: colors.secondary,
  },
  filterChipText: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  filterChipTextActive: {
    color: colors.onSecondary,
  },

  sectionLabel: {
    fontFamily: fonts.labelBold,
    fontSize: 11,
    color: colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 3,
    marginBottom: 4,
    marginLeft: 2,
  },

  cardList: {
    gap: 14,
  },
});
