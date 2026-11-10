// app/index.js
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import BootSplash from "../components/BootSplash";
import { useAuthStore } from "../store/authStore";
import { isOnboarded } from "../utils/auth";

export default function Index() {
  const [onboarded, setOnboarded] = useState(null);

  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  useEffect(() => {
    (async () => {
      const v = await isOnboarded();
      setOnboarded(v);
    })();
  }, []);

  // Still loading onboarding state or auth. Render the branded splash instead
  // of `null`, otherwise the native window (often white) shows through.
  if (onboarded === null || loading) return <BootSplash />;

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (user) return <Redirect href="/(tabs)" />;
  return <Redirect href="/login" />;
}
