import React, { useEffect, useState } from "react";
import LumioSplash from "../components/LumioSplash/LumioSplash.jsx";
import { useAuth } from "../features/auth/store/authStore.js";
import SetupPage from "../features/auth/pages/SetupPage.jsx";
import LoginPage from "../features/auth/pages/LoginPage.jsx";
import AppShell from "./AppShell.jsx";

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const phase = useAuth((s) => s.phase);
  const error = useAuth((s) => s.error);
  const bootstrap = useAuth((s) => s.bootstrap);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  if (!splashDone) return <LumioSplash onFinish={() => setSplashDone(true)} />;
  if (phase === "loading") return <main className="boot"><p>Loading...</p></main>;
  if (phase === "error") return <main className="boot"><h1>Cannot start</h1><p>{error}</p></main>;
  if (phase === "setup") return <SetupPage />;
  if (phase === "login") return <LoginPage />;
  return <AppShell />;
}
