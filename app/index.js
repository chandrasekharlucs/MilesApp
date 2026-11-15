// app/index.js
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import MilesLoader from "../components/MilesLoader";
import { useAuthStore } from "../store/authStore";
import { isOnboarded, peekOnboarded } from "../utils/auth";

export default function Index() {
  // The root boot gate already awaited this read, so the first render usually
  // knows the answer and the loader is not mounted a second time.
  const [onboarded, setOnboarded] = useState(peekOnboarded());

  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  useEffect(() => {
    let alive = true;
    isOnboarded().then((v) => {
      if (alive) setOnboarded(v);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Still loading onboarding state or auth. Keep the animated Miles logo on
  // screen instead of `null`, otherwise the native window (often white) shows.
  if (onboarded === null || loading) return <MilesLoader />;

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (user) return <Redirect href="/(tabs)" />;
  return <Redirect href="/login" />;
}
