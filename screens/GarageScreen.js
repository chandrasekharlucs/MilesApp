// src/screens/GarageScreen.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppImage from "../components/AppImage";
import BackHeader from "../components/BackHeader";
import ConfirmModal from "../components/ConfirmModal";
import FeedbackModal from "../components/FeedbackModal";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";
import { useVehicleStore } from "../store/vehicleStore";

export default function GarageScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const router = useRouter();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const vehicles = useVehicleStore((s) => s.vehicles);
  const loading = useVehicleStore((s) => s.loading);
  const fetchVehicles = useVehicleStore((s) => s.fetchVehicles);
  const deleteVehicle = useVehicleStore((s) => s.deleteVehicle);

  const [modalState, setModalState] = useState({
    visible: false,
    kind: "feedback",
    type: "info",
    title: "",
    message: "",
    confirmText: "Remove",
    onConfirm: null,
  });

  useEffect(() => {
    fetchVehicles();
  }, []);

  const showError = (title, message) => {
    setModalState({
      visible: true,
      kind: "feedback",
      type: "error",
      title,
      message,
      onConfirm: null,
    });
  };

  const handleDelete = (id, name) => {
    setModalState({
      visible: true,
      kind: "confirm",
      title: "Remove Vehicle",
      message: `Are you sure you want to remove your ${name}?`,
      confirmText: "Remove",
      onConfirm: async () => {
        setModalState((s) => ({ ...s, visible: false }));
        try {
          await deleteVehicle(id);
        } catch (e) {
          showError("Error", "Could not remove vehicle.");
        }
      },
    });
  };

  const renderModals = () => (
    <>
      {modalState.visible && modalState.kind === "feedback" && (
        <FeedbackModal
          visible={modalState.visible}
          type={modalState.type}
          title={modalState.title}
          message={modalState.message}
          onClose={() => setModalState((s) => ({ ...s, visible: false }))}
        />
      )}

      {modalState.visible && modalState.kind === "confirm" && (
        <ConfirmModal
          visible={modalState.visible}
          title={modalState.title}
          message={modalState.message}
          confirmText={modalState.confirmText}
          isDestructive={true}
          icon="delete-outline"
          onConfirm={modalState.onConfirm}
          onCancel={() => setModalState((s) => ({ ...s, visible: false }))}
        />
      )}
    </>
  );

  const primaryVehicle = vehicles[0];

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
        {loading && vehicles.length === 0 ? (
          <ActivityIndicator
            size="large"
            color={colors.accent}
            style={{ marginTop: 40 }}
          />
        ) : vehicles.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons
              name="motorbike-electric"
              size={58}
              color={colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>No vehicles added</Text>
            <Text style={styles.emptySub}>
              Add your EV to get personalized charging experiences.
            </Text>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() => router.push("/add-vehicle")}
            >
              <Text style={styles.addBtnText}>Add Vehicle</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {primaryVehicle && (
              <View style={styles.heroCard}>
                <View style={styles.heroImageWrap}>
                  <AppImage
                    source={{ uri: primaryVehicle.imageUrl }}
                    style={styles.heroImage}
                    resizeMode="cover"
                  />
                  <View style={styles.heroImageOverlay} />
                  <TouchableOpacity
                    style={styles.deleteFab}
                    onPress={() =>
                      handleDelete(primaryVehicle.id, primaryVehicle.model)
                    }
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={20}
                      color="#FFF"
                    />
                  </TouchableOpacity>
                </View>
                <View style={styles.heroBody}>
                  <View style={styles.heroTop}>
                    <View>
                      <Text style={styles.heroName}>
                        {primaryVehicle.make} {primaryVehicle.model}
                      </Text>
                      <Text style={styles.heroSub}>
                        {primaryVehicle.year} •{" "}
                        {primaryVehicle.registrationNumber}
                      </Text>
                    </View>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>
                        {primaryVehicle.connectorType}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            <View style={styles.fleetHeader}>
              <Text style={styles.sectionTitle}>All vehicles</Text>
              <TouchableOpacity onPress={() => router.push("/add-vehicle")}>
                <Text style={styles.addLink}>+ Add</Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 10 }}>
              {vehicles.map((v) => (
                <View key={v.id} style={styles.vehicleRow}>
                  <View style={styles.vehicleIcon}>
                    <MaterialIcons
                      name="electric-car"
                      size={22}
                      color={colors.accent}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.vehicleName}>
                      {v.make} {v.model}
                    </Text>
                    <Text style={styles.vehicleType}>
                      {v.registrationNumber} • {v.year}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDelete(v.id, v.model)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={20}
                      color={colors.error}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
      {renderModals()}
    </View>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    scroll: { paddingHorizontal: 20, gap: 20 },
    emptyState: {
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 12,
    },
    emptyTitle: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      paddingHorizontal: 40,
    },
    addBtn: {
      marginTop: 20,
      backgroundColor: colors.accent,
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 12,
    },
    addBtnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.accentText,
    },
    heroCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      overflow: "hidden",
      borderWidth: 1,
      borderColor: colors.border,
    },
    heroImageWrap: { height: 200, position: "relative" },
    heroImage: { width: "100%", height: "100%" },
    heroImageOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: "rgba(0,0,0,0.15)",
    },
    deleteFab: {
      position: "absolute",
      top: 12,
      right: 12,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "rgba(0,0,0,0.5)",
      alignItems: "center",
      justifyContent: "center",
    },
    heroBody: { padding: 18 },
    heroTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    heroName: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
    },
    heroSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },
    badge: {
      backgroundColor: colors.accentMuted,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
    },
    badgeText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 11,
      color: colors.accent,
    },
    fleetHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginTop: 10,
    },
    sectionTitle: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textTertiary,
      letterSpacing: 1.2,
      textTransform: "uppercase",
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
      padding: 16,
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
    vehicleName: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: colors.textPrimary,
    },
    vehicleType: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 3,
    },
  });
