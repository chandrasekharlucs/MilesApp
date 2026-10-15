// constants/colors.js
import { Platform } from "react-native";

// ─────────────────────────────────────────────────────────────────────────────
// DARK PALETTE (default)
// ─────────────────────────────────────────────────────────────────────────────
const darkPalette = {
  // Background layers
  background: "#0A0A0B",
  surface: "#131316",
  surfaceElevated: "#1C1C20",
  surfaceHighlight: "#252529",

  // Borders
  border: "#26262B",
  borderLight: "#1C1C20",

  // Text
  textPrimary: "#F5F5F7",
  textSecondary: "#A0A0AB",
  textTertiary: "#65656F",
  textDisabled: "#3F3F47",

  // Accent — EV green
  accent: "#3DDC84",
  accentDim: "#2BB673",
  accentMuted: "rgba(61, 220, 132, 0.12)",
  accentBorder: "rgba(61, 220, 132, 0.28)",
  accentText: "#0A0A0B",

  // Status
  success: "#3DDC84",
  warning: "#FFB547",
  error: "#FF5A5F",
  info: "#5B9EFF",

  // Icon tile backgrounds
  tileGreen: "rgba(61, 220, 132, 0.14)",
  tileBlue: "rgba(91, 158, 255, 0.14)",
  tileAmber: "rgba(255, 181, 71, 0.14)",
  tileRed: "rgba(255, 90, 95, 0.14)",
  tilePurple: "rgba(155, 115, 255, 0.14)",

  // Absolute
  white: "#FFFFFF",
  black: "#000000",

  // Legacy aliases
  surfaceContainerLowest: "#0A0A0B",
  surfaceContainerLow: "#131316",
  surfaceContainer: "#1C1C20",
  surfaceContainerHigh: "#1C1C20",
  surfaceContainerHighest: "#252529",
  surfaceVariant: "#1C1C20",
  surfaceDim: "#0A0A0B",
  onSurface: "#F5F5F7",
  onBackground: "#F5F5F7",
  onSurfaceVariant: "#A0A0AB",
  outline: "#65656F",
  outlineVariant: "#26262B",
  primary: "#3DDC84",
  primaryDim: "#2BB673",
  primaryFixed: "#3DDC84",
  primaryContainer: "#3DDC84",
  onPrimary: "#0A0A0B",
  onPrimaryFixed: "#0A0A0B",
  secondary: "#3DDC84",
  onSecondary: "#0A0A0B",
  secondaryContainer: "#1C1C20",
  onSecondaryContainer: "#A0A0AB",
  tertiary: "#5B9EFF",
  tertiaryFixed: "#5B9EFF",
  onTertiary: "#0A0A0B",
  errorDim: "#FF5A5F",
  errorContainer: "#FF5A5F",
  onError: "#FFFFFF",
  onErrorContainer: "#FFFFFF",
  headerBg: "#0A0A0B",
  navBg: "#0A0A0B",
  bottomNavBg: "#131316",
  tabBarBg: "#131316",
  indigo400: "#3DDC84",
  kineticStart: "#3DDC84",
  kineticEnd: "#2BB673",
  inverseSurface: "#F5F5F7",
  inverseOnSurface: "#0A0A0B",
  surfaceTint: "#3DDC84",
  surfaceBright: "#252529",
};

// ─────────────────────────────────────────────────────────────────────────────
// LIGHT PALETTE — same keys, inverted for daylight
// ─────────────────────────────────────────────────────────────────────────────
const lightPalette = {
  // Background layers
  background: "#FFFFFF",
  surface: "#F7F7F8",
  surfaceElevated: "#EFEFF1",
  surfaceHighlight: "#E5E5E8",

  // Borders
  border: "#E5E5EA",
  borderLight: "#F0F0F2",

  // Text
  textPrimary: "#0F0F10",
  textSecondary: "#5C5C66",
  textTertiary: "#8E8E98",
  textDisabled: "#C0C0C6",

  // Accent — same EV green (holds up on white)
  accent: "#3DDC84",
  accentDim: "#2BB673",
  accentMuted: "rgba(61, 220, 132, 0.14)",
  accentBorder: "rgba(61, 220, 132, 0.35)",
  accentText: "#0A0A0B",

  // Status
  success: "#22C55E",
  warning: "#D97706",
  error: "#DC2626",
  info: "#2563EB",

  // Icon tile backgrounds
  tileGreen: "rgba(61, 220, 132, 0.16)",
  tileBlue: "rgba(37, 99, 235, 0.10)",
  tileAmber: "rgba(217, 119, 6, 0.10)",
  tileRed: "rgba(220, 38, 38, 0.10)",
  tilePurple: "rgba(139, 92, 246, 0.10)",

  // Absolute
  white: "#FFFFFF",
  black: "#000000",

  // Legacy aliases
  surfaceContainerLowest: "#FFFFFF",
  surfaceContainerLow: "#F7F7F8",
  surfaceContainer: "#EFEFF1",
  surfaceContainerHigh: "#EFEFF1",
  surfaceContainerHighest: "#E5E5E8",
  surfaceVariant: "#EFEFF1",
  surfaceDim: "#FFFFFF",
  onSurface: "#0F0F10",
  onBackground: "#0F0F10",
  onSurfaceVariant: "#5C5C66",
  outline: "#8E8E98",
  outlineVariant: "#E5E5EA",
  primary: "#3DDC84",
  primaryDim: "#2BB673",
  primaryFixed: "#3DDC84",
  primaryContainer: "#3DDC84",
  onPrimary: "#0A0A0B",
  onPrimaryFixed: "#0A0A0B",
  secondary: "#3DDC84",
  onSecondary: "#0A0A0B",
  secondaryContainer: "#EFEFF1",
  onSecondaryContainer: "#5C5C66",
  tertiary: "#2563EB",
  tertiaryFixed: "#2563EB",
  onTertiary: "#FFFFFF",
  errorDim: "#DC2626",
  errorContainer: "#DC2626",
  onError: "#FFFFFF",
  onErrorContainer: "#FFFFFF",
  headerBg: "#FFFFFF",
  navBg: "#FFFFFF",
  bottomNavBg: "#F7F7F8",
  tabBarBg: "#F7F7F8",
  indigo400: "#3DDC84",
  kineticStart: "#3DDC84",
  kineticEnd: "#2BB673",
  inverseSurface: "#0F0F10",
  inverseOnSurface: "#FFFFFF",
  surfaceTint: "#3DDC84",
  surfaceBright: "#E5E5E8",
};

// ─────────────────────────────────────────────────────────────────────────────
// DEFAULT EXPORT — kept as dark for backward compatibility.
// Screens that haven't migrated to useTheme() keep working unchanged.
// ─────────────────────────────────────────────────────────────────────────────
const colors = darkPalette;

// ── Fonts ────────────────────────────────────────────────────────────────────
const fonts = {
  display: Platform.select({
    native: "Lexend_700Bold",
    web: "Lexend",
    default: "Lexend_700Bold",
  }),
  headline: Platform.select({
    native: "Lexend_700Bold",
    web: "Lexend",
    default: "Lexend_700Bold",
  }),
  headlineBlack: Platform.select({
    native: "Lexend_700Bold",
    web: "Lexend",
    default: "Lexend_700Bold",
  }),
  headlineExtraBold: Platform.select({
    native: "Lexend_700Bold",
    web: "Lexend",
    default: "Lexend_700Bold",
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
  body: Platform.select({
    native: "Inter_400Regular",
    web: "Inter",
    default: "Inter_400Regular",
  }),
  bodyMedium: Platform.select({
    native: "Inter_500Medium",
    web: "Inter",
    default: "Inter_500Medium",
  }),
  bodySemiBold: Platform.select({
    native: "Inter_600SemiBold",
    web: "Inter",
    default: "Inter_600SemiBold",
  }),
  label: Platform.select({
    native: "Inter_400Regular",
    web: "Inter",
    default: "Inter_400Regular",
  }),
  labelBold: Platform.select({
    native: "Inter_600SemiBold",
    web: "Inter",
    default: "Inter_600SemiBold",
  }),
};

export { colors, darkPalette, fonts, lightPalette };
