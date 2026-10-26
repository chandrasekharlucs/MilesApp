// src/components/FilterSheet.js
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import {
  CONNECTOR_TYPES,
  POWER_BUCKETS,
  SORT_OPTIONS,
} from "../constants/mockData";
import { useTheme } from "../hooks/useTheme";
import { useStationStore } from "../store/stationStore";

// ─────────────────────────────────────────────────────────────────────────────
// Chip
// ─────────────────────────────────────────────────────────────────────────────
function Chip({ label, active, onPress, styles }) {
  return (
    <TouchableOpacity
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Normalize connector items — accept string | {type} | {label} | {name}
// ─────────────────────────────────────────────────────────────────────────────
function normalizeConnector(c) {
  if (typeof c === "string") return c.trim();
  if (c && typeof c === "object") {
    return String(c.type || c.label || c.name || "").trim();
  }
  return "";
}

function shortConnectorLabel(type) {
  const str = normalizeConnector(type);
  if (!str) return "";
  return str.replace(/\s*\(.*\)\s*$/, "").trim();
}

// ─────────────────────────────────────────────────────────────────────────────
// Sync draft with incoming filters every time the sheet opens
// ─────────────────────────────────────────────────────────────────────────────
function useStateFromProps(filters, visible) {
  const [state, setState] = useState(filters);
  const [lastVisible, setLastVisible] = useState(visible);
  if (visible !== lastVisible) {
    setLastVisible(visible);
    if (visible) setState(filters);
  }
  return [state, setState];
}

// ─────────────────────────────────────────────────────────────────────────────
// FilterSheet
// ─────────────────────────────────────────────────────────────────────────────
export default function FilterSheet({ visible, filters, onApply, onClose }) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // ── Real facets from backend (nearby subset) ───────────────────────────
  const facets = useStationStore((s) => s.facets);

  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(slide, {
      toValue: visible ? 1 : 0,
      tension: 80,
      friction: 12,
      useNativeDriver: true,
    }).start();
  }, [visible]);

  const [draft, setDraft] = useStateFromProps(filters, visible);

  // ── Connector options: facets first, fallback to mock (normalized) ─────
  const connectorOptions = useMemo(() => {
    const source =
      Array.isArray(facets?.connectors) && facets.connectors.length > 0
        ? facets.connectors
        : CONNECTOR_TYPES || [];

    const seen = new Set();
    return source
      .map(normalizeConnector)
      .filter((s) => {
        if (!s || seen.has(s)) return false;
        seen.add(s);
        return true;
      })
      .slice(0, 10);
  }, [facets?.connectors]);

  // ── Power buckets: facets first, fallback to static ────────────────────
  const powerBuckets = useMemo(() => {
    if (Array.isArray(facets?.powerBuckets) && facets.powerBuckets.length > 0) {
      return facets.powerBuckets;
    }
    return POWER_BUCKETS;
  }, [facets?.powerBuckets]);

  if (!visible) return null;

  const translateY = slide.interpolate({
    inputRange: [0, 1],
    outputRange: [500, 0],
  });

  const toggleConnector = (c) => {
    const has = draft.connectors.includes(c);
    setDraft({
      ...draft,
      connectors: has
        ? draft.connectors.filter((x) => x !== c)
        : [...draft.connectors, c],
    });
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <Animated.View
        style={[
          styles.sheet,
          { paddingBottom: insets.bottom + 16, transform: [{ translateY }] },
        ]}
      >
        <View style={styles.handle} />

        <View style={styles.header}>
          <Text style={styles.title}>Filters</Text>
          <TouchableOpacity
            onPress={() =>
              setDraft({
                sort: "nearest",
                connectors: [],
                minPower: "any",
                availableOnly: false,
              })
            }
            activeOpacity={0.7}
          >
            <Text style={styles.reset}>Reset</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: 20, paddingBottom: 16 }}
        >
          {/* Sort */}
          <View style={styles.group}>
            <Text style={styles.groupLabel}>SORT BY</Text>
            <View style={styles.chipRow}>
              {SORT_OPTIONS.map((s) => (
                <Chip
                  key={s.id}
                  label={s.label}
                  active={draft.sort === s.id}
                  onPress={() => setDraft({ ...draft, sort: s.id })}
                  styles={styles}
                />
              ))}
            </View>
          </View>

          {/* Connector */}
          <View style={styles.group}>
            <Text style={styles.groupLabel}>CONNECTOR TYPE</Text>
            {connectorOptions.length === 0 ? (
              <Text style={styles.emptyHint}>
                No connector data available yet.
              </Text>
            ) : (
              <View style={styles.chipRow}>
                {connectorOptions.map((c) => (
                  <Chip
                    key={c}
                    label={shortConnectorLabel(c)}
                    active={draft.connectors.includes(c)}
                    onPress={() => toggleConnector(c)}
                    styles={styles}
                  />
                ))}
              </View>
            )}
          </View>

          {/* Power */}
          <View style={styles.group}>
            <Text style={styles.groupLabel}>MINIMUM POWER</Text>
            <View style={styles.chipRow}>
              {powerBuckets.map((p) => (
                <Chip
                  key={p.id}
                  label={p.label}
                  active={draft.minPower === p.id}
                  onPress={() => setDraft({ ...draft, minPower: p.id })}
                  styles={styles}
                />
              ))}
            </View>
            <Text style={styles.helperText}>
              Stations with at least this much power are shown.
            </Text>
          </View>

          {/* Availability */}
          <TouchableOpacity
            style={styles.toggleRow}
            onPress={() =>
              setDraft({ ...draft, availableOnly: !draft.availableOnly })
            }
            activeOpacity={0.8}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.toggleTitle}>Available now only</Text>
              <Text style={styles.toggleSub}>
                Hide stations where all connectors are in use
              </Text>
            </View>
            <View
              style={[
                styles.checkbox,
                draft.availableOnly && styles.checkboxChecked,
              ]}
            >
              {draft.availableOnly && (
                <MaterialIcons
                  name="check"
                  size={14}
                  color={colors.accentText}
                />
              )}
            </View>
          </TouchableOpacity>
        </ScrollView>

        <TouchableOpacity
          style={styles.applyBtn}
          onPress={() => {
            onApply(draft);
            onClose();
          }}
          activeOpacity={0.9}
        >
          <Text style={styles.applyBtnText}>Apply filters</Text>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Styles factory — unchanged
// ─────────────────────────────────────────────────────────────────────────────
const createStyles = (colors) =>
  StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.6)",
    },
    sheet: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: colors.surface,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 20,
      paddingTop: 12,
      maxHeight: "85%",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 999,
      backgroundColor: colors.border,
      alignSelf: "center",
      marginBottom: 16,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 20,
    },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
    },
    reset: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.accent,
    },
    group: { gap: 10 },
    groupLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.2,
    },
    chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 999,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    chipText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.textSecondary,
    },
    chipTextActive: {
      color: colors.accentText,
      fontFamily: fonts.bodySemiBold,
    },
    emptyHint: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textTertiary,
      fontStyle: "italic",
      paddingVertical: 4,
    },
    helperText: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.textTertiary,
      marginTop: 2,
      marginLeft: 2,
    },
    toggleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      padding: 16,
      borderRadius: 14,
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
    },
    toggleTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.textPrimary,
    },
    toggleSub: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
    checkbox: {
      width: 22,
      height: 22,
      borderRadius: 6,
      borderWidth: 1.5,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    checkboxChecked: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    applyBtn: {
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 8,
    },
    applyBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
  });
