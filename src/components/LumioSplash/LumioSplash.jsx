import React, { useEffect, useRef, useState } from "react";
import LumioMark from "../../assets/logo/LumioMark.jsx";
import "./LumioSplash.css";

const BRAND = {
  navy: "#0B1220",
  blue: "#2F6BFF",
  gold: "#FFC933",
};

export default function LumioSplash({ onFinish }) {
  const [visible, setVisible] = useState(true);
  const finished = useRef(false);
  const callback = useRef(onFinish);

  useEffect(() => {
    callback.current = onFinish;
  }, [onFinish]);

  const finish = () => {
    if (finished.current) return;

    finished.current = true;
    setVisible(false);
    callback.current?.();
  };

  useEffect(() => {
    const timer = setTimeout(finish, 3000);

    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const letters = "Lumio POS".split("");

  return (
    <div
      className="lumio-splash"
      onClick={finish}
      role="button"
      tabIndex={0}
      aria-label="Lumio POS loading screen. Click to skip."
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          finish();
        }
      }}
    >
      {/* Background glow */}
      <div className="lumio-glow" />
      <div className="lumio-orbit-glow" />

      <div className="lumio-content">
        {/* Real Lumio logo mark (animated) */}
        <div className="lumio-logo">
          <LumioMark className="lumio-mark" size={150} animated bg={BRAND.navy} />
        </div>

        {/* Wordmark */}
        <div className="lumio-wordmark" aria-label="Lumio POS">
          {letters.map((letter, index) => (
            <span
              key={index}
              className={`lumio-letter ${letter === " " ? "lumio-space" : ""}`}
              style={{ animationDelay: `${1.15 + index * 0.075}s` }}
            >
              {letter === " " ? "\u00A0" : letter}
            </span>
          ))}
        </div>

        {/* Subtitle */}
        <p className="lumio-tagline">SMARTER BUSINESS. SIMPLER MANAGEMENT.</p>

        {/* Loading */}
        <div className="lumio-loading">
          <div className="lumio-progress-track">
            <div className="lumio-progress-fill" />
          </div>

          <p className="lumio-loading-text">Preparing your workspace...</p>
        </div>
      </div>

      {/* Skip */}
      <button
        className="lumio-skip"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
        aria-label="Skip intro"
      >
        Skip intro <span>→</span>
      </button>

      <div className="lumio-copyright">POWERED BY LUMIO POS</div>
    </div>
  );
}
