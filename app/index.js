// app/index.js
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { isAuthenticated, isOnboarded } from "../utils/auth";

export default function Index() {
  const [route, setRoute] = useState(null);

  useEffect(() => {
    (async () => {
      const onboarded = await isOnboarded();
      if (!onboarded) return setRoute("/onboarding");

      const authed = await isAuthenticated();
      if (authed) return setRoute("/(tabs)");
      setRoute("/login");
    })();
  }, []);

  if (!route) return null;
  return <Redirect href={route} />;
}
