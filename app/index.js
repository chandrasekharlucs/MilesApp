// app/index.js
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { useAuthStore } from "../store/authStore";
import { isOnboarded } from "../utils/auth";

export default function Index() {
  const [route, setRoute] = useState(null);
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);

  useEffect(() => {
    (async () => {
      const onboarded = await isOnboarded();
      if (!onboarded) return setRoute("/onboarding");
      if (loading) return; // wait for restoreSession
      setRoute(user ? "/(tabs)" : "/login");
    })();
  }, [user, loading]);

  if (!route) return null;
  return <Redirect href={route} />;
}
