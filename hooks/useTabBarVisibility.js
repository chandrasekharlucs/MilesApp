// hooks/useTabBarVisibility.js
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

const TabBarContext = createContext(null);

// ─────────────────────────────────────────────────────────────────────────────
// Provider — wraps the Tabs navigator once in app/(tabs)/_layout.js
// ─────────────────────────────────────────────────────────────────────────────
export function TabBarProvider({ children }) {
  const [hidden, setHidden] = useState(false);

  return (
    <TabBarContext.Provider value={{ hidden, setHidden }}>
      {children}
    </TabBarContext.Provider>
  );
}

export function useTabBarVisibility() {
  const ctx = useContext(TabBarContext);
  if (!ctx) {
    throw new Error("useTabBarVisibility must be used inside TabBarProvider");
  }
  return ctx;
}

// ─────────────────────────────────────────────────────────────────────────────
// useHideOnScroll — returns an onScroll handler.
//
// Attach to each tab screen's ScrollView:
//   const onScroll = useHideOnScroll();
//   <ScrollView onScroll={onScroll} scrollEventThrottle={16} ...>
//
// Thresholds:
//   • Only hides after the user has scrolled past MIN_SCROLL_TO_HIDE
//   • Needs a vertical delta of at least SCROLL_DELTA to flip state
//     (so a jittery finger or momentum bounce doesn't flip the bar)
//   • Always shows the bar when the user is near the top
// ─────────────────────────────────────────────────────────────────────────────
const MIN_SCROLL_TO_HIDE = 6; // don't hide until this far down the page
const SCROLL_DELTA = 8; // px moved since last event to flip state
const NEAR_TOP_Y = 40; // below this, force show

export function useHideOnScroll() {
  const { setHidden } = useTabBarVisibility();
  const lastY = useRef(0);
  const hiddenRef = useRef(false);

  const onScroll = useCallback(
    (event) => {
      const y = event.nativeEvent.contentOffset.y;
      const delta = y - lastY.current;
      lastY.current = y;

      // Near the top — always show
      if (y < NEAR_TOP_Y) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
        return;
      }

      // Scrolling down (content moves up, y increases)
      if (
        delta > SCROLL_DELTA &&
        !hiddenRef.current &&
        y > MIN_SCROLL_TO_HIDE
      ) {
        hiddenRef.current = true;
        setHidden(true);
        return;
      }

      // Scrolling up (y decreases)
      if (delta < -SCROLL_DELTA && hiddenRef.current) {
        hiddenRef.current = false;
        setHidden(false);
      }
    },
    [setHidden],
  );

  return onScroll;
}
