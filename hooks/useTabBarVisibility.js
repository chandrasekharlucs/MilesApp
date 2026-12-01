import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

const TabBarContext = createContext(null);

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

const MIN_SCROLL_TO_HIDE = 6;
const SCROLL_DELTA = 8;
const NEAR_TOP_Y = 40;

export function useHideOnScroll() {
  const { setHidden } = useTabBarVisibility();
  const lastY = useRef(0);
  const hiddenRef = useRef(false);

  const onScroll = useCallback(
    (event) => {
      const y = event.nativeEvent.contentOffset.y;
      const delta = y - lastY.current;
      lastY.current = y;

      if (y < NEAR_TOP_Y) {
        if (hiddenRef.current) {
          hiddenRef.current = false;
          setHidden(false);
        }
        return;
      }

      if (
        delta > SCROLL_DELTA &&
        !hiddenRef.current &&
        y > MIN_SCROLL_TO_HIDE
      ) {
        hiddenRef.current = true;
        setHidden(true);
        return;
      }

      if (delta < -SCROLL_DELTA && hiddenRef.current) {
        hiddenRef.current = false;
        setHidden(false);
      }
    },
    [setHidden],
  );

  return onScroll;
}
