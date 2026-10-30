// app/_layout.js
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from "@expo-google-fonts/inter";
import {
  Lexend_400Regular,
  Lexend_500Medium,
  Lexend_600SemiBold,
  Lexend_700Bold,
  Lexend_800ExtraBold,
  Lexend_900Black,
} from "@expo-google-fonts/lexend";
import { MaterialIcons } from "@expo/vector-icons"; // 👈 Add this
import { ExposeOTPVerification } from "@msg91comm/react-native-sendotp";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ActivityIndicator, Platform, View } from "react-native"; // 👈 Add
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ThemeProvider, useTheme } from "../hooks/useTheme";
import { useAuthStore } from "../store/authStore";
import { useLocationStore } from "../store/locationStore";

SplashScreen.preventAutoHideAsync();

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
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  useEffect(() => {
    useLocationStore.getState().hydrate();
    useAuthStore.getState().restoreSession();
  }, []);

  if (!fontsLoaded && !fontError) return null;

  return (
    <ThemeProvider>
      <ExposeOTPVerification
        ref={otpRef}
        widgetId={process.env.EXPO_PUBLIC_MSG91_WIDGET_ID}
        authToken={process.env.EXPO_PUBLIC_MSG91_AUTH_TOKEN}
        onCompletion={onMsg91Completion}
      />
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <RootNavigator />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { isDark, colors } = useTheme();
  const authLoading = useAuthStore((s) => s.loading); // 👈 NEW

  // 👇 Show loader until auth check finishes — no route mounts yet
  if (authLoading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <MaterialIcons name="bolt" size={48} color={colors.accent} />
        <ActivityIndicator
          size="large"
          color={colors.accent}
          style={{ marginTop: 16 }}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar
        style={isDark ? "light" : "dark"}
        backgroundColor={colors.background}
      />
      <Stack screenOptions={{ headerShown: false }}>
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
          name="add-station"
          options={{ headerShown: false, animation: "slide_from_bottom" }}
        />
      </Stack>
    </>
  );
}
