import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import MilesLoader from "../components/MilesLoader";
import { useAuthStore } from "../store/authStore";
import { isOnboarded, peekOnboarded } from "../utils/auth";

export default function Index() {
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

  if (onboarded === null || loading) return <MilesLoader />;

  if (!onboarded) return <Redirect href="/onboarding" />;
  if (user) return <Redirect href="/(tabs)" />;
  return <Redirect href="/login" />;
}
