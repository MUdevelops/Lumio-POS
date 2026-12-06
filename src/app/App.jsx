import React, { useState } from "react";
import LumioSplash from "../components/LumioSplash/LumioSplash.jsx";
import { Icon } from "../assets/icons";

export default function App() {
  const [ready, setReady] = useState(false);
  if (!ready) return <LumioSplash onFinish={() => setReady(true)} />;

  // Step 1 (auth) replaces this placeholder with the PIN login + route guard.
  return (
    <main className="boot">
      <Icon name="register" size={48} className="lumio-icon--brand" />
      <h1>Lumio POS</h1>
      <p>Foundation ready. Next: PIN login.</p>
    </main>
  );
}
