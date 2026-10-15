// src/screens/AddVehicleScreen.js
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";

const VEHICLE_CLASSES = [
  { id: "car", label: "Car", icon: "directions-car" },
  { id: "bike", label: "Bike", icon: "two-wheeler" },
  { id: "cycle", label: "Cycle", icon: "pedal-bike" },
  { id: "truck", label: "Truck", icon: "local-shipping" },
];

export default function AddVehicleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [vehicleClass, setVehicleClass] = useState("car");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vin, setVin] = useState("");

  const isValid = make.trim() && model.trim() && year.length === 4;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add vehicle</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Add to your garage</Text>
          <Text style={styles.subtitle}>
            We'll use this to recommend the right chargers and range estimates.
          </Text>

          {/* Vehicle class */}
          <Text style={styles.label}>VEHICLE TYPE</Text>
          <View style={styles.classList}>
            {VEHICLE_CLASSES.map((c) => {
              const active = vehicleClass === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.classChip, active && styles.classChipActive]}
                  onPress={() => setVehicleClass(c.id)}
                  activeOpacity={0.8}
                >
                  <MaterialIcons
                    name={c.icon}
                    size={20}
                    color={active ? colors.accent : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.classLabel,
                      active && { color: colors.textPrimary },
                    ]}
                  >
                    {c.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Make + Model */}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>MAKE</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Tesla"
                  placeholderTextColor={colors.textTertiary}
                  value={make}
                  onChangeText={setMake}
                  autoCapitalize="words"
                />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>MODEL</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Model 3"
                  placeholderTextColor={colors.textTertiary}
                  value={model}
                  onChangeText={setModel}
                  autoCapitalize="words"
                />
              </View>
            </View>
          </View>

          {/* Year */}
          <Text style={styles.label}>YEAR</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="2024"
              placeholderTextColor={colors.textTertiary}
              value={year}
              onChangeText={setYear}
              keyboardType="number-pad"
              maxLength={4}
            />
          </View>

          {/* VIN (optional) */}
          <Text style={styles.label}>VIN (OPTIONAL)</Text>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="17-character VIN"
              placeholderTextColor={colors.textTertiary}
              value={vin}
              onChangeText={setVin}
              autoCapitalize="characters"
              maxLength={17}
            />
          </View>

          {/* Scan VIN alternative */}
          <TouchableOpacity style={styles.scanVinBtn} activeOpacity={0.8}>
            <MaterialIcons
              name="qr-code-scanner"
              size={18}
              color={colors.accent}
            />
            <Text style={styles.scanVinText}>Scan VIN barcode instead</Text>
          </TouchableOpacity>

          {/* CTA */}
          <TouchableOpacity
            style={[styles.primaryBtn, !isValid && { opacity: 0.4 }]}
            onPress={() => isValid && router.back()}
            disabled={!isValid}
            activeOpacity={0.9}
          >
            <Text style={styles.primaryBtnText}>Add to garage</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "start",
      paddingHorizontal: 20,
      paddingBottom: 12,
      gap: 20,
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
    headerTitle: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },

    scroll: { paddingHorizontal: 24, gap: 8 },

    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 26,
      color: colors.textPrimary,
      letterSpacing: -0.8,
      marginTop: 8,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 20,
    },

    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
      marginLeft: 4,
      marginTop: 14,
    },
    inputWrapper: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 16,
      height: 52,
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    input: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textPrimary,
    },

    row: { flexDirection: "row", gap: 12 },

    classList: { flexDirection: "row", gap: 8 },
    classChip: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 16,
      borderRadius: 14,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    classChipActive: {
      borderColor: colors.accent,
      backgroundColor: colors.accentMuted,
    },
    classLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textSecondary,
    },

    scanVinBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingVertical: 14,
      marginTop: 8,
    },
    scanVinText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.accent,
    },

    primaryBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 20,
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
  });
