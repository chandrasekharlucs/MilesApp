// src/screens/AddVehicleScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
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
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { api } from "../services/api";
import { useVehicleStore } from "../store/vehicleStore";

export default function AddVehicleScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const addVehicleToStore = useVehicleStore((s) => s.addVehicle);

  const [step, setStep] = useState("verify");
  const [regNumber, setRegNumber] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);

  const [details, setDetails] = useState(null);

  const [modalConfig, setModalConfig] = useState(null);

  const handleVerify = async () => {
    if (regNumber.length < 8) {
      setModalConfig({
        type: "error",
        title: "Invalid Number",
        message: "Please enter a valid registration number (e.g. MH12AB1234).",
      });
      return;
    }
    setVerifying(true);
    try {
      const { data } = await api.post("/vehicles/verify", {
        registrationNumber: regNumber,
      });
      if (data.isValid) {
        setDetails(data);
        setStep("details");
      } else {
        setModalConfig({
          type: "error",
          title: "Not Found",
          message: data.message || "Could not verify this vehicle.",
        });
      }
    } catch (e) {
      setModalConfig({
        type: "error",
        title: "Verification Failed",
        message: "Could not connect to the Vahan API. Please try again.",
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await addVehicleToStore({
        registrationNumber: regNumber.toUpperCase(),
        make: details.make,
        model: details.model,
        year: details.year,
        connectorType: details.connectorType,
        imageUrl: details.imageUrl,
      });
      router.back();
    } catch (e) {
      setModalConfig({
        type: "error",
        title: "Save Failed",
        message: "Failed to add vehicle to your garage.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back"
            size={20}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Vehicle</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* STEP 1: VERIFY */}
          {step === "verify" && (
            <View>
              <Text style={styles.title}>Verify your EV</Text>
              <Text style={styles.subtitle}>
                Enter your vehicle registration number. We'll fetch the details
                automatically from the Vahan database.
              </Text>

              <Text style={styles.label}>REGISTRATION NUMBER</Text>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={[styles.input, { textTransform: "uppercase" }]}
                  placeholder="e.g. MH12AB1234"
                  placeholderTextColor={colors.textTertiary}
                  value={regNumber}
                  onChangeText={setRegNumber}
                  autoCapitalize="characters"
                  maxLength={10}
                  editable={!verifying}
                />
              </View>

              <TouchableOpacity
                style={[
                  styles.primaryBtn,
                  (!regNumber || verifying) && { opacity: 0.5 },
                ]}
                onPress={handleVerify}
                disabled={!regNumber || verifying}
              >
                {verifying ? (
                  <ActivityIndicator color={colors.accentText} />
                ) : (
                  <Text style={styles.primaryBtnText}>Verify Vehicle</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* STEP 2: DETAILS */}
          {step === "details" && details && (
            <View>
              <View style={styles.successBanner}>
                <MaterialIcons
                  name="check-circle"
                  size={24}
                  color={colors.accent}
                />
                <Text style={styles.successText}>Vehicle Verified!</Text>
              </View>

              <Text style={styles.title}>
                {details.make} {details.model}
              </Text>

              <View style={styles.detailsCard}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Year</Text>
                  <Text style={styles.detailValue}>{details.year}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Connector</Text>
                  <Text style={styles.detailValue}>
                    {details.connectorType}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Reg No.</Text>
                  <Text style={styles.detailValue}>
                    {regNumber.toUpperCase()}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.primaryBtn, saving && { opacity: 0.5 }]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={colors.accentText} />
                ) : (
                  <Text style={styles.primaryBtnText}>Add to Garage</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Custom Feedback Modal */}
      {modalConfig && (
        <FeedbackModal
          visible={!!modalConfig}
          type={modalConfig.type}
          title={modalConfig.title}
          message={modalConfig.message}
          onClose={() => setModalConfig(null)}
        />
      )}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 12,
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
      marginLeft: 16,
    },
    scroll: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 40 },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 28,
      color: colors.textPrimary,
      marginBottom: 8,
    },
    subtitle: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 24,
    },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 11,
      color: colors.textTertiary,
      letterSpacing: 1.5,
      marginLeft: 4,
      marginBottom: 8,
    },
    inputWrapper: {
      backgroundColor: colors.surface,
      borderRadius: 14,
      paddingHorizontal: 16,
      height: 56,
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 24,
    },
    input: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 18,
      color: colors.textPrimary,
      letterSpacing: 2,
    },
    primaryBtn: {
      height: 56,
      borderRadius: 16,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
    },
    primaryBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 16,
      color: colors.accentText,
    },
    successBanner: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      backgroundColor: colors.accentMuted,
      padding: 12,
      borderRadius: 12,
      marginBottom: 20,
    },
    successText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.accent,
    },
    detailsCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginVertical: 24,
      gap: 16,
    },
    detailRow: {
      flexDirection: "row",
      justifyContent: "space-between",
    },
    detailLabel: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
    },
    detailValue: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 14,
      color: colors.textPrimary,
    },
  });
