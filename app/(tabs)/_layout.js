// app/(tabs)/_layout.js
// Tab group layout with custom bottom tab bar.
//
// NEW: 5-item tab bar with a floating center QR Scan FAB
//
// Layout (left → right):
//   Flash  |  Route  |  [SCAN FAB]  |  Reserve  |  Account
//
// The Scan FAB is NOT a real tab — it's a TouchableOpacity that
// navigates to the scan screen using router.push('/scan').
// This keeps it visually centered and elevated like the HTML design,
// without making it a selectable tab state.
//
// WHY router.push instead of navigation.navigate for Scan:
//   navigation.navigate only works for registered tab routes.
//   The scan screen uses href:null so it's invisible to the tab bar state,
//   meaning router.push is the correct way to open it.

import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Tabs, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "../../constants/colors";

// ─── Tab config ───────────────────────────────────────────────────────────────
// TABS_LEFT  — tabs to the left of the FAB
// TABS_RIGHT — tabs to the right of the FAB
// The FAB lives at index 2 (center), rendered separately.
const TABS_LEFT = [
  { name: "index", icon: "electric-bolt", label: "Flash" },
  { name: "route", icon: "directions-car", label: "Route" },
];
const TABS_RIGHT = [
  { name: "reserve", icon: "ev-station", label: "Reserve" },
  { name: "account", icon: "account-balance-wallet", label: "Account" },
];

// ─── MilesTabBar ──────────────────────────────────────────────────────────────
function MilesTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  // Helper: is a given route name the active tab?
  const isActive = (name) => {
    const route = state.routes[state.index];
    // index.js maps to the 'index' route name
    return route.name === name;
  };

  // Helper: navigate to a tab
  const goTo = (name) => {
    const event = navigation.emit({
      type: "tabPress",
      target: state.routes.find((r) => r.name === name)?.key,
      canPreventDefault: true,
    });
    if (!event.defaultPrevented) {
      navigation.navigate(name);
    }
  };

  const renderTab = ({ name, icon, label }) => {
    const active = isActive(name);
    return (
      <TouchableOpacity
        key={name}
        style={[styles.tab, active && styles.tabActive]}
        onPress={() => goTo(name)}
        activeOpacity={0.75}
        accessibilityRole="button"
        accessibilityState={active ? { selected: true } : {}}
        accessibilityLabel={label}
      >
        <MaterialIcons
          name={icon}
          size={24}
          color={active ? colors.secondary : "#64748b"}
        />
        <Text style={[styles.label, active && styles.labelActive]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.tabBar, { paddingBottom: insets.bottom + 8 }]}>
      {/* Left tabs: Flash + Route */}
      {TABS_LEFT.map(renderTab)}

      {/* ── Center floating QR scan FAB ── */}
      {/*
        Elevated above the bar with a negative marginTop.
        The gradient button + "Scan" label below match the HTML exactly:
          .kinetic-gradient w-16 h-16 rounded-full
          <span class="absolute -bottom-7">Scan</span>
      */}
      <View style={styles.fabWrapper}>
        <TouchableOpacity
          onPress={() => router.push("/scan")}
          activeOpacity={0.85}
          accessibilityLabel="Scan QR code"
          accessibilityRole="button"
        >
          <LinearGradient
            colors={[colors.kineticStart, colors.kineticEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <MaterialIcons
              name="qr-code-scanner"
              size={28}
              color={colors.onPrimaryFixed}
            />
          </LinearGradient>
        </TouchableOpacity>
        <Text style={styles.fabLabel}>Scan</Text>
      </View>

      {/* Right tabs: Reserve + Account */}
      {TABS_RIGHT.map(renderTab)}
    </View>
  );
}

// ─── TabsLayout ───────────────────────────────────────────────────────────────
export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <MilesTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" options={{ title: "Flash" }} />
      <Tabs.Screen name="route" options={{ title: "Route" }} />
      <Tabs.Screen name="reserve" options={{ title: "Reserve" }} />
      <Tabs.Screen name="account" options={{ title: "Account" }} />

      {/*
        scan — declared with href:null so it never appears as a tab.
        It's navigated to via router.push('/scan') from the FAB.
        Without this declaration Expo Router would auto-add it as a 5th tab.
      */}
      <Tabs.Screen name="scan" options={{ title: "Scan", href: null }} />
    </Tabs>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  tabBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "flex-end", // align to bottom so FAB floats up
    justifyContent: "space-between",
    backgroundColor: colors.tabBarBg,
    paddingTop: 8,
    paddingHorizontal: 8,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 20,
  },

  // Regular tab button
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 16,
    gap: 4,
  },
  tabActive: {
    backgroundColor: "rgba(99, 102, 241, 0.10)",
    shadowColor: "rgba(163, 166, 255, 0.2)",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  label: {
    fontFamily: fonts.headline,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    color: "#64748b",
  },
  labelActive: {
    color: colors.secondary,
  },

  // Center FAB wrapper
  // negative marginTop lifts the FAB above the tab bar surface
  fabWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 10,
    gap: 6,
    // Extra bottom padding so 'Scan' label doesn't get clipped
    paddingBottom: 2,
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    // Lift above the tab bar
    marginTop: -28,
    // Glow shadow matching HTML: shadow-[0_8px_25px_rgba(163,166,255,0.4)]
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  fabLabel: {
    fontFamily: fonts.headlineExtraBold,
    fontSize: 9,
    textTransform: "uppercase",
    letterSpacing: 1.5,
    color: colors.primary,
  },
});
