// app/index.js
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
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

  // Still loading onboarding state or auth
  if (onboarded === null || loading) return null;

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (user) return <Redirect href="/(tabs)" />;
  return <Redirect href="/login" />;
}
