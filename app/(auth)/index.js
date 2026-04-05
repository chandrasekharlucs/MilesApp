// app/(auth)/index.js
// This file is the entry point for the (auth) route group.
// It simply redirects to login — by the time this renders,
// the root Stack in app/_layout.js is fully mounted, so
// Redirect works without the "before mounting" error.
import { Redirect } from "expo-router";

export default function AuthIndex() {
  return <Redirect href="/login" />;
}
