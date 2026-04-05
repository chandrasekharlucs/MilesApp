import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../constants/colors";

export default function PersonalInfoAndRfid() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={20} color={colors.onSurface} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Account</Text>
      </View>

      {/* Profile Section */}
      <View style={styles.profileCard}>
        <Image
          source={{
            uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuCxIWwbF_R_o0nyUZFi3tGrfM5J9u71sBobgoI5MzJeFmj7aHCxZ3EShAYIqAvwmWlZaRHmVmEiA56laLeRIYebg4TMuKKkoYkPWkNtoun4XSMEbc3uTW0IvGuAjd5Tac9Fe0ezX5Jcq8TUaqDSc88njO-MC9CRG12u1r1A98z-BVffwCuvYi2Qe4WkC0hxe8Fe4nE47wKD6_0DiiLNJ7JQCE7RgsOg3GHLiF6mYHZ0tRTGGMn0_Ir8y0-dnxardkIbROYg-V-CirA",
          }}
          style={styles.avatar}
        />
        <Text style={styles.name}>Chandra Sekhar</Text>
        <Text style={styles.subtitle}>Miles Premium Member Since 2026</Text>
      </View>

      {/* Personal Info */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <TextInput
          placeholder="Full Name"
          placeholderTextColor="#aaa"
          style={styles.input}
          defaultValue="Chandra Sekhar"
        />

        <TextInput
          placeholder="Email"
          placeholderTextColor="#aaa"
          style={styles.input}
          defaultValue="chandra.sekhar@miles.io"
        />

        <TextInput
          placeholder="Phone"
          placeholderTextColor="#aaa"
          style={styles.input}
          defaultValue="+91 8523025689"
        />

        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Save Changes</Text>
        </TouchableOpacity>
      </View>

      {/* RFID Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>RFID Management</Text>

        <View style={styles.rfidCard}>
          <Text style={styles.rfidTitle}>Miles Pass</Text>
          <Text style={styles.rfidNumber}>4492 8812 0034</Text>
          <Text style={styles.rfidMeta}>Active • EXP 12/26</Text>
        </View>

        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionText}>Apply for new card</Text>
        </TouchableOpacity>

        {/* <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionText}>Transfer to wallet</Text>
        </TouchableOpacity> */}

        <TouchableOpacity style={styles.danger}>
          <Text style={styles.dangerText}>Deactivate card</Text>
        </TouchableOpacity>
      </View>

      {/* Security */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Security & Preferences</Text>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.optionTitle}>Password</Text>
          <Text style={styles.optionDesc}>Last changed 4 months ago</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.optionTitle}>Two-Factor</Text>
          <Text style={styles.optionDesc}>SMS authentication active</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.option}>
          <Text style={styles.optionTitle}>Notifications</Text>
          <Text style={styles.optionDesc}>Charging alerts & newsletter</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
    padding: 16,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    marginBottom: 20,
    gap: 2,
  },

  headerTitle: {
    color: colors.kineticStart,
    fontSize: 22,
    fontWeight: "bold",
  },

  profileCard: {
    alignItems: "center",
    marginBottom: 24,
    backgroundColor: colors.surfaceContainer,
    padding: 20,
    borderRadius: 16,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },

  name: {
    fontSize: 20,
    color: "#fff",
    fontWeight: "bold",
  },

  subtitle: {
    color: "#aaa",
    fontSize: 12,
  },

  card: {
    backgroundColor: colors.surfaceContainerHigh,
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
  },

  sectionTitle: {
    color: "#fff",
    fontWeight: "bold",
    marginBottom: 12,
    fontSize: 16,
  },

  input: {
    backgroundColor: "#000",
    color: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },

  button: {
    backgroundColor: "#ceee93",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    fontWeight: "bold",
    color: "#000",
  },

  rfidCard: {
    backgroundColor: colors.primaryDim,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },

  rfidTitle: {
    color: "#ddd",
    fontSize: 12,
  },

  rfidNumber: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 6,
  },

  rfidMeta: {
    color: "#ddd",
    fontSize: 12,
  },

  actionBtn: {
    padding: 12,
    backgroundColor: colors.surfaceBright,
    borderRadius: 10,
    marginBottom: 8,
    alignItems: "center",
  },

  actionText: {
    color: "#fff",
  },

  danger: {
    borderWidth: 1,
    borderColor: `${colors.errorDim}33`,
    backgroundColor: `${colors.errorDim}0D`,
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    alignItems: "center",
  },

  dangerText: {
    color: colors.errorDim,
  },

  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },

  optionTitle: {
    color: "#fff",
    fontWeight: "bold",
  },

  optionDesc: {
    color: "#aaa",
    fontSize: 12,
  },
});
