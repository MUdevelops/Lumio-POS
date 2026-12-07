import React from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router-dom"; // HashRouter: required for file:// in Electron
import App from "./app/App.jsx";
import "./app/global.css";
import "./shared/ui.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
