// src/constants/colors.js
// All colors mirror the Tailwind config from the original HTML screens

const colors = {
  // Core backgrounds
  surface: "#060e20",
  background: "#060e20",
  surfaceDim: "#060e20",

  // Surface containers (lightest → highest)
  surfaceContainerLowest: "#000000",
  surfaceContainerLow: "#091328",
  surfaceContainer: "#0f1930",
  surfaceContainerHigh: "#141f38",
  surfaceContainerHighest: "#192540",
  surfaceBright: "#1f2b49",
  surfaceVariant: "#192540",

  // Primary (indigo-purple)
  primary: "#a3a6ff",
  primaryDim: "#6063ee",
  primaryFixed: "#9396ff",
  primaryFixedDim: "#8387ff",
  primaryContainer: "#9396ff",
  inversePrimary: "#494bd7",
  onPrimary: "#0f00a4",
  onPrimaryFixed: "#000000",
  onPrimaryFixedVariant: "#0e009d",
  onPrimaryContainer: "#0a0081",

  // Secondary (lime-green)
  secondary: "#ceee93",
  secondaryDim: "#c0df86",
  secondaryFixed: "#ceee93",
  secondaryFixedDim: "#c0df86",
  secondaryContainer: "#364e03",
  onSecondary: "#41590f",
  onSecondaryFixed: "#304600",
  onSecondaryFixedVariant: "#4a6319",
  onSecondaryContainer: "#bcdb83",

  // Tertiary
  tertiary: "#f1ffd2",
  tertiaryDim: "#cbeb91",
  tertiaryFixed: "#d9f99d",
  tertiaryFixedDim: "#cbeb91",
  tertiaryContainer: "#d7f79b",
  onTertiary: "#4e671c",
  onTertiaryFixed: "#364d02",
  onTertiaryFixedVariant: "#516b20",
  onTertiaryContainer: "#465f14",

  // Error
  error: "#ff6e84",
  errorDim: "#d73357",
  errorContainer: "#a70138",
  onError: "#490013",
  onErrorContainer: "#ffb2b9",

  // Surfaces / text
  onSurface: "#dee5ff",
  onBackground: "#dee5ff",
  onSurfaceVariant: "#a3aac4",
  inverseSurface: "#faf8ff",
  inverseOnSurface: "#4d556b",

  // Outlines
  outline: "#6d758c",
  outlineVariant: "#40485d",

  // Misc
  surfaceTint: "#a3a6ff",

  // App-specific aliases (used by AppHeader, BottomTabBar, all screens)
  headerBg: "#091328",
  navBg: "#091328", // alias of headerBg
  bottomNavBg: "#000000",
  tabBarBg: "#000000", // alias of bottomNavBg
  indigo400: "#818cf8",

  // Gradient stops for LinearGradient (kinetic-gradient)
  kineticStart: "#a3a6ff",
  kineticEnd: "#6063ee",

  // Default export convenience
  default: undefined,
};

// ─────────────────────────────────────────────────────────────────────────────
// Font families
//
// WHY Platform.select() HERE?
//
//   On iOS/Android (native):
//     useFonts() in app/_layout.js registers each .ttf under the exact key
//     string, e.g. 'Lexend_900Black'. StyleSheet fontFamily must match that key.
//
//   On Web/Chrome:
//     Our CSS @import in app/_layout.js loads fonts from Google Fonts CDN.
//     The CSS font-family name is simply 'Lexend' — not 'Lexend_900Black'.
//     Chrome uses font-weight (400/700/900 etc.) to pick the correct weight
//     within the same family — that's how web fonts work.
//
//   Platform.select():
//     Returns the value matching the current platform.
//     'native' covers both iOS and Android.
//     'web' covers Chrome, Firefox, Safari via React Native Web.
//
//   RESULT:
//     On native → fontFamily: 'Lexend_900Black'  (registered by useFonts)
//     On web    → fontFamily: 'Lexend'            (declared by @import CSS)
//
// ─────────────────────────────────────────────────────────────────────────────
import { Platform } from "react-native";

const fonts = {
  // ── Lexend (headlines, brand, stats, buttons) ──────────────────────────
  // Native uses the specific weight key; web uses the family name + fontWeight.
  headline: Platform.select({
    native: "Lexend_700Bold",
    web: "Lexend",
    default: "Lexend_700Bold",
  }),
  headlineBlack: Platform.select({
    native: "Lexend_900Black",
    web: "Lexend",
    default: "Lexend_900Black",
  }),
  headlineExtraBold: Platform.select({
    native: "Lexend_800ExtraBold",
    web: "Lexend",
    default: "Lexend_800ExtraBold",
  }),
  headlineSemiBold: Platform.select({
    native: "Lexend_600SemiBold",
    web: "Lexend",
    default: "Lexend_600SemiBold",
  }),
  headlineMedium: Platform.select({
    native: "Lexend_500Medium",
    web: "Lexend",
    default: "Lexend_500Medium",
  }),

  // ── Inter (body text, labels, metadata) ───────────────────────────────
  body: Platform.select({
    native: "Inter_400Regular",
    web: "Inter",
    default: "Inter_400Regular",
  }),
  bodySemiBold: Platform.select({
    native: "Inter_600SemiBold",
    web: "Inter",
    default: "Inter_600SemiBold",
  }),
  bodyMedium: Platform.select({
    native: "Inter_500Medium",
    web: "Inter",
    default: "Inter_500Medium",
  }),
  label: Platform.select({
    native: "Inter_400Regular",
    web: "Inter",
    default: "Inter_400Regular",
  }),
  labelBold: Platform.select({
    native: "Inter_700Bold",
    web: "Inter",
    default: "Inter_700Bold",
  }),
};

export { colors, fonts };
