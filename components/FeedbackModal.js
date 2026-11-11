// src/components/FeedbackModal.js
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useMemo } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { fonts } from "../constants/colors";
import { useTheme } from "../hooks/useTheme";

export default function FeedbackModal({
  visible,
  type = "info", // "info" | "success" | "error"
  title,
  message,
  buttonText = "OK",
  onClose,
}) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors, type), [colors, type]);

  const getIcon = () => {
    if (type === "success") return "check-circle";
    if (type === "error") return "error-outline";
    return "info-outline";
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalCard}>
              {/* Icon */}
              <View style={styles.iconWrapper}>
                <MaterialIcons
                  name={getIcon()}
                  size={32}
                  color={styles.iconColor.color}
                />
              </View>

              {/* Text */}
              <Text style={styles.title}>{title}</Text>
              {!!message && <Text style={styles.message}>{message}</Text>}

              {/* Action Button */}
              <TouchableOpacity
                style={styles.btn}
                onPress={onClose}
                activeOpacity={0.8}
              >
                <Text style={styles.btnText}>{buttonText}</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const createStyles = (colors, type) => {
  const isSuccess = type === "success";
  const isError = type === "error";

  const iconColor = isSuccess
    ? "#4ADE80"
    : isError
      ? colors.error
      : colors.accent;
  const iconBg = isSuccess
    ? "rgba(74, 222, 128, 0.1)"
    : isError
      ? "rgba(255, 90, 95, 0.1)"
      : colors.accentMuted;
  const btnBg = isSuccess ? "#4ADE80" : isError ? colors.error : colors.accent;
  const btnTextColor = isSuccess ? "#000" : "#FFF";

  return StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    },
    modalCard: {
      width: "100%",
      maxWidth: 320,
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 24,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.15,
      shadowRadius: 20,
      elevation: 10,
    },
    iconWrapper: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: iconBg,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    iconColor: { color: iconColor },
    title: {
      fontFamily: fonts.headlineSemiBold,
      fontSize: 20,
      color: colors.textPrimary,
      textAlign: "center",
      marginBottom: 8,
    },
    message: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: "center",
      lineHeight: 20,
      marginBottom: 24,
    },
    btn: {
      width: "100%",
      height: 52,
      borderRadius: 16,
      backgroundColor: btnBg,
      alignItems: "center",
      justifyContent: "center",
    },
    btnText: {
      fontFamily: fonts.bodySemiBold,
      fontSize: 15,
      color: btnTextColor,
    },
  });
};
