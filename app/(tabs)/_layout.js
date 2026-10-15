// app/(tabs)/_layout.js
import { MaterialIcons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { useMemo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fonts } from "../../constants/colors";
import { useTheme } from "../../hooks/useTheme";

const TABS_LEFT = [
  { name: "index", icon: "home", label: "Home" },
  { name: "route", icon: "map", label: "Route" },
];
const TABS_RIGHT = [
  { name: "reserve", icon: "ev-station", label: "Charge" },
  { name: "account", icon: "person-outline", label: "Profile" },
];

function MilesTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isActive = (name) => state.routes[state.index].name === name;

  const goTo = (name) => {
    const event = navigation.emit({
      type: "tabPress",
      target: state.routes.find((r) => r.name === name)?.key,
      canPreventDefault: true,
    });
    if (!event.defaultPrevented) navigation.navigate(name);
  };

  const renderTab = ({ name, icon, label }) => {
    const active = isActive(name);
    return (
      <TouchableOpacity
        key={name}
        style={styles.tab}
        onPress={() => goTo(name)}
        activeOpacity={0.7}
        accessibilityLabel={label}
      >
        <MaterialIcons
          name={icon}
          size={22}
          color={active ? colors.textPrimary : colors.textTertiary}
        />
        <Text
          style={[
            styles.label,
            { color: active ? colors.textPrimary : colors.textTertiary },
          ]}
        >
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.tabBarWrapper, { paddingBottom: insets.bottom + 8 }]}>
      <View style={styles.tabBar}>
        {TABS_LEFT.map(renderTab)}

        {/* Center scan button */}
        <TouchableOpacity
          style={styles.scanBtn}
          onPress={() => router.push("/scan")}
          activeOpacity={0.85}
          accessibilityLabel="Scan QR to charge"
        >
          <MaterialIcons
            name="qr-code-scanner"
            size={22}
            color={colors.accentText}
          />
        </TouchableOpacity>

        {TABS_RIGHT.map(renderTab)}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <MilesTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="route" options={{ title: "Route" }} />
      <Tabs.Screen name="reserve" options={{ title: "Charge" }} />
      <Tabs.Screen name="account" options={{ title: "Profile" }} />
      {/* <Tabs.Screen name="scan" options={{ title: "Scan", href: null }} /> */}
    </Tabs>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    tabBarWrapper: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 20,
    },
    tabBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surface,
      borderRadius: 24,
      paddingVertical: 10,
      paddingHorizontal: 8,
      borderWidth: 1,
      borderColor: colors.border,
      // subtle lift
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 20,
      elevation: 16,
    },
    tab: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      paddingVertical: 6,
    },
    label: {
      fontFamily: fonts.bodyMedium,
      fontSize: 10,
      letterSpacing: 0.2,
    },
    scanBtn: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.accent,
      alignItems: "center",
      justifyContent: "center",
      marginHorizontal: 4,
    },
  });
