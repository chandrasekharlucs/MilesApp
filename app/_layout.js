// app/_layout.js
// Import each weight directly: the package index pulls every weight (and every
// Inter italic) into the native bundle, which added several MB to the APK.
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_500Medium } from "@expo-google-fonts/lexend/500Medium";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { Lexend_700Bold } from "@expo-google-fonts/lexend/700Bold";
import { Lexend_800ExtraBold } from "@expo-google-fonts/lexend/800ExtraBold";
import { Lexend_900Black } from "@expo-google-fonts/lexend/900Black";
import { ExposeOTPVerification } from "@msg91comm/react-native-sendotp";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import MilesLoader from "../components/MilesLoader";
import { ThemeProvider, useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";
import { useLocationStore } from "../store/locationStore";
import { isOnboarded } from "../utils/auth";

// Keep the native window up until the animated loader has painted. The native
// splash is a plain brand-coloured window (no static logo), so the hand-off is
// invisible: background -> animated logo.
SplashScreen.preventAutoHideAsync();

// The loader writes the wordmark between ~1.9 s and ~2.6 s, so keep it on
// screen at least that long even when the session restore answers instantly.
// It never delays a slow auth call — the boot gate also waits on the request.
const MIN_BOOT_MS = 2600;

function injectWebFonts() {
  if (typeof document === "undefined") return;
  if (document.getElementById("miles-fonts")) return;
  const s = document.createElement("style");
  s.id = "miles-fonts";
  s.textContent = `@import url('https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700&display=swap');`;
  document.head.appendChild(s);
}

export default function RootLayout() {
  if (Platform.OS === "web") injectWebFonts();
  const [fontsLoaded, fontError] = useFonts(
    Platform.select({
      native: {
        Lexend_400Regular,
        Lexend_500Medium,
        Lexend_600SemiBold,
        Lexend_700Bold,
        Lexend_800ExtraBold,
        Lexend_900Black,
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
      },
      web: {},
      default: {},
    }),
  );
  const otpRef = useRef(null);
  const { setOtpRef, onMsg91Completion } = useAuthStore();

  useEffect(() => {
    setOtpRef(otpRef);
  }, [otpRef, setOtpRef]);

  useEffect(() => {
    useLocationStore.getState().hydrate();
    useAuthStore.getState().restoreSession();
  }, []);

  return (
    <ThemeProvider>
      <ExposeOTPVerification
        ref={otpRef}
        widgetId={process.env.EXPO_PUBLIC_MSG91_WIDGET_ID}
        authToken={process.env.EXPO_PUBLIC_MSG91_AUTH_TOKEN}
        onCompletion={onMsg91Completion}
      />
      <AppShell fontsReady={fontsLoaded || Boolean(fontError)} />
    </ThemeProvider>
  );
}

// The boot gate stays up from the very first JS frame (fonts/theme still
// loading) until the session-restore request has answered. While it is up the
// only thing on screen is the animated Miles logo — no static images or
// spinners — and it is removed only after the first screen has laid out.
function AppShell({ fontsReady }) {
  const { colors, isDark, ready: themeReady } = useTheme();
  const authLoading = useAuthStore((s) => s.loading);
  const splashHidden = useRef(false);
  const [storageReady, setStorageReady] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  // The navigator is mounted only after the boot data is ready, then the loader
  // stays on top until the first screen has actually laid out. Mounting it
  // earlier would make the loader wait for the navigator's first render and
  // flash instead of playing; removing the loader earlier would show a blank.
  const [navReady, setNavReady] = useState(false);

  // Read the onboarding flag while the loader is up. The index screen then
  // starts with the value already known, so the loader is never mounted twice.
  useEffect(() => {
    let alive = true;
    isOnboarded().finally(() => {
      if (alive) setStorageReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Runs once, on the first painted layout — the exact moment the loader
  // becomes visible. Starting the clock here (not at mount) guarantees the
  // logo is on screen for MIN_BOOT_MS even on a slow cold start.
  const handleFirstLayout = useCallback(() => {
    if (splashHidden.current) return;
    splashHidden.current = true;
    SplashScreen.hideAsync().catch(() => {});
    setTimeout(() => setMinElapsed(true), MIN_BOOT_MS);
  }, []);

  const bootDataReady =
    fontsReady && themeReady && !authLoading && storageReady && minElapsed;

  // Never keep the loader up forever if the navigator somehow fails to report
  // its layout.
  useEffect(() => {
    if (!bootDataReady) return;
    const id = setTimeout(() => setNavReady(true), 4000);
    return () => clearTimeout(id);
  }, [bootDataReady]);

  // Let the navigator paint one frame under the opaque loader before it is
  // removed, so there is no blank frame between the logo and the first screen.
  const handleNavLayout = useCallback(() => {
    setTimeout(() => setNavReady(true), 200);
  }, []);

  return (
    <GestureHandlerRootView
      style={[styles.root, { backgroundColor: colors.background }]}
      onLayout={handleFirstLayout}
    >
      <SafeAreaProvider style={styles.root}>
        <StatusBar
          style={isDark ? "light" : "dark"}
          backgroundColor={colors.background}
        />
        {bootDataReady ? (
          <View key="nav" style={styles.root} onLayout={handleNavLayout}>
            <RootNavigator />
          </View>
        ) : null}
        {bootDataReady && navReady ? null : (
          <View
            key="boot"
            style={[
              StyleSheet.absoluteFill,
              styles.bootOverlay,
              { backgroundColor: colors.background },
            ]}
          >
            <MilesLoader />
          </View>
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function RootNavigator() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen
        name="login"
        options={{ headerShown: false, animation: "fade" }}
      />
      <Stack.Screen
        name="signup"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="verify"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="onboarding"
        options={{ headerShown: false, animation: "fade" }}
      />
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false, animation: "fade" }}
      />
      <Stack.Screen
        name="scan"
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="charging"
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "default",
        }}
      />
      <Stack.Screen
        name="top-up"
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "slide_from_bottom",
        }}
      />
      <Stack.Screen
        name="personalInfo"
        options={{
          headerShown: false,
          presentation: "modal",
          animation: "default",
        }}
      />
      <Stack.Screen
        name="station-detail"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="security-privacy"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="garage"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="add-vehicle"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="payment-methods"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="charging-history"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="rfid"
        options={{ headerShown: false, animation: "slide_from_right" }}
      />
      <Stack.Screen
        name="add-station"
        options={{ headerShown: false, animation: "slide_from_bottom" }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  bootOverlay: { zIndex: 10 },
});
