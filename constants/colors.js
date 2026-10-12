// src/constants/colors.js
// ─────────────────────────────────────────────────────────────────────────────
// MILES DESIGN SYSTEM — Dark, focused, EV-first
//
// Philosophy:
//   • Depth through layered greys, not shadows
//   • One accent color (EV green), used sparingly
//   • 1px borders for card definition
//   • Generous spacing, clear type hierarchy
//   • Nothing screams. Nothing glows. Everything reads.
// ─────────────────────────────────────────────────────────────────────────────

import { Platform } from "react-native";

const colors = {
  // ── Background layers (deepest → shallowest) ────────────────────────────
  background: "#0A0A0B", // app root
  surface: "#131316", // cards, sheets, tab bar
  surfaceElevated: "#1C1C20", // nested cards, inputs
  surfaceHighlight: "#252529", // chips, hover states

  // ── Borders ─────────────────────────────────────────────────────────────
  border: "#26262B", // default card border
  borderLight: "#1C1C20", // subtle dividers

  // ── Text hierarchy ──────────────────────────────────────────────────────
  textPrimary: "#F5F5F7", // headlines, values
  textSecondary: "#A0A0AB", // descriptions, labels
  textTertiary: "#65656F", // hints, captions
  textDisabled: "#3F3F47",

  // ── Accent (EV green — used for CTAs, active states, success) ───────────
  accent: "#3DDC84",
  accentDim: "#2BB673",
  accentMuted: "rgba(61, 220, 132, 0.12)",
  accentBorder: "rgba(61, 220, 132, 0.28)",
  accentText: "#0A0A0B", // text ON the accent color

  // ── Status ──────────────────────────────────────────────────────────────
  success: "#3DDC84",
  warning: "#FFB547",
  error: "#FF5A5F",
  info: "#5B9EFF",

  // ── Icon tile backgrounds (like District's category tiles) ──────────────
  tileGreen: "rgba(61, 220, 132, 0.14)",
  tileBlue: "rgba(91, 158, 255, 0.14)",
  tileAmber: "rgba(255, 181, 71, 0.14)",
  tileRed: "rgba(255, 90, 95, 0.14)",
  tilePurple: "rgba(155, 115, 255, 0.14)",

  // ── Absolute ────────────────────────────────────────────────────────────
  white: "#FFFFFF",
  black: "#000000",

  // ── Legacy aliases (kept so existing screens don't crash while we migrate) ──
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

// ── Fonts (unchanged — Lexend for brand, Inter for UI) ─────────────────────
const fonts = {
  // Display / headlines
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

  // Body / UI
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

export { colors, fonts };
