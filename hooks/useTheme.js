// hooks/useTheme.js
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Animated,
  Dimensions,
  Easing,
  StyleSheet,
  useColorScheme,
  View,
} from "react-native";
import { darkPalette, lightPalette } from "../constants/colors";

const THEME_KEY = "@miles/theme";
const ThemeContext = createContext(null);

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("screen");
const CENTER = { x: SCREEN_W / 2, y: SCREEN_H / 2 };

// ─────────────────────────────────────────────────────────────────────────────
// Overlay — expanding circle
// ─────────────────────────────────────────────────────────────────────────────
function ThemeTransitionOverlay({ color, onMidpoint, onComplete }) {
  const [scaleAnim] = useState(() => new Animated.Value(0));
  const [opacityAnim] = useState(() => new Animated.Value(1));

  // Distance from center to corner — covers the whole screen when scaled
  // to 1. Using "screen" dimensions (not "window") ensures the overlay
  // extends past the status bar and nav bar.
  const maxRadius = useMemo(
    () => Math.sqrt(SCREEN_W ** 2 + SCREEN_H ** 2) / 2,
    [],
  );

  useEffect(() => {
    // Phase 1: expand from 0 to full coverage
    // A slight overshoot factor (1.05) guarantees the corners are fully
    // covered even if the screen dimensions report slightly stale values.
    Animated.timing(scaleAnim, {
      toValue: 1.05,
      duration: 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      // Phase 2: swap theme underneath
      onMidpoint?.();

      // Phase 3: brief hold so the corners are clearly filled, then fade
      setTimeout(() => {
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 340,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }).start(() => onComplete?.());
      }, 80);
    });
  }, [onComplete, onMidpoint, opacityAnim, scaleAnim]);

  return (
    <View
      pointerEvents="none"
      style={{
        ...StyleSheet.absoluteFillObject,
        zIndex: 9999,
      }}
    >
      <Animated.View
        style={[StyleSheet.absoluteFillObject, { opacity: opacityAnim }]}
      >
        <Animated.View
          style={{
            position: "absolute",
            left: CENTER.x - maxRadius,
            top: CENTER.y - maxRadius,
            width: maxRadius * 2,
            height: maxRadius * 2,
            borderRadius: maxRadius,
            backgroundColor: color,
            transform: [{ scale: scaleAnim }],
          }}
        />
      </Animated.View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Provider
// ─────────────────────────────────────────────────────────────────────────────
export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [mode, setModeState] = useState("system");
  const [ready, setReady] = useState(false);
  const [transition, setTransition] = useState(null);
  // transition: { color, targetMode } | null

  // Load saved preference on mount
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (saved === "light" || saved === "dark" || saved === "system") {
          setModeState(saved);
        }
      } catch (e) {
        console.warn("[theme] read failed:", e);
      }
      setReady(true);
    })();
  }, []);

  // Resolve the actual scheme for a given mode
  const resolve = useCallback(
    (m) => (m === "system" ? systemScheme || "dark" : m),
    [systemScheme],
  );

  const resolvedMode = resolve(mode);
  const colors = resolvedMode === "light" ? lightPalette : darkPalette;
  const isDark = resolvedMode === "dark";

  // ── Persist + set (no animation) ──────────────────────────────────────
  const persist = useCallback(async (next) => {
    try {
      await AsyncStorage.setItem(THEME_KEY, next);
    } catch (e) {
      console.warn("[theme] write failed:", e);
    }
  }, []);

  // ── Public setter: animates between themes ────────────────────────────
  const setMode = useCallback(
    (next) => {
      const nextResolved = resolve(next);

      // If the visual theme doesn't change, just persist silently
      if (nextResolved === resolvedMode) {
        setModeState(next);
        persist(next);
        return;
      }

      const targetColor =
        nextResolved === "light"
          ? lightPalette.background
          : darkPalette.background;

      setTransition({ color: targetColor, targetMode: next });
    },
    [resolve, resolvedMode, persist],
  );

  const handleMidpoint = useCallback(() => {
    setTransition((t) => {
      if (t) {
        setModeState(t.targetMode);
        persist(t.targetMode);
      }
      return t;
    });
  }, [persist]);

  const handleComplete = useCallback(() => {
    setTransition(null);
  }, []);

  const label =
    mode === "light" ? "Light" : mode === "dark" ? "Dark" : "System";

  const value = useMemo(
    () => ({
      mode,
      resolvedMode,
      label,
      colors,
      isDark,
      setMode,
      ready,
    }),
    [mode, resolvedMode, label, colors, isDark, setMode, ready],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        {children}
        {transition && (
          <ThemeTransitionOverlay
            color={transition.color}
            onMidpoint={handleMidpoint}
            onComplete={handleComplete}
          />
        )}
      </View>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
