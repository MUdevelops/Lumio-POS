import React from "react";

/*
 * 24x24 line icons. Blue parts inherit `currentColor`;
 * gold accents use the --lumio-gold CSS variable (fallback #FFC933).
 * Stroke width / caps are set once on the <svg> in Icon.jsx.
 */
const GOLD = "var(--lumio-gold, #FFC933)";
const g = { style: { stroke: GOLD } };            // gold stroke
const gf = { style: { stroke: GOLD, fill: GOLD } }; // gold filled

const icons = {
  cart: (
    <>
      <path d="M6 6h14l-1.6 7.2a1 1 0 0 1-1 .8H8.6a1 1 0 0 1-1-.8L5.2 3H3" />
      <circle cx="9.5" cy="18.5" r="1.4" />
      <circle cx="16.5" cy="18.5" r="1.4" />
      <path {...g} d="M1.5 9h3" />
    </>
  ),
  inventory: (
    <>
      <path d="M12 2l4 2.2v4.4L12 10.8 8 8.6V4.2zM8 4.2l4 2.2 4-2.2M12 6.4v4.4" />
      <path d="M6 12l4 2.2v4.4L6 20.8 2 18.6v-4.4zM2 14.2l4 2.2 4-2.2M6 16.4v4.4" />
      <path d="M18 12l4 2.2v4.4l-4 2.2-4-2.2v-4.4zM14 14.2l4 2.2 4-2.2M18 16.4v4.4" />
      <path {...g} d="M10 5l3-1.6" />
    </>
  ),
  warehouse: (
    <>
      <path d="M3 21V9l9-6 9 6v12" />
      <path d="M7 21v-9h10v9" />
      <path {...g} d="M10 21v-4.5h4V21M11.3 14.5h1.4" />
    </>
  ),
  customers: (
    <>
      <circle cx="12" cy="6.5" r="2.6" />
      <circle cx="4.8" cy="9" r="2" />
      <circle cx="19.2" cy="9" r="2" />
      <path d="M1.5 17.5v-1a3 3 0 0 1 3-3M22.5 17.5v-1a3 3 0 0 0-3-3" />
      <path {...gf} d="M8 20v-2.5a4 4 0 0 1 8 0V20z" />
    </>
  ),
  suppliers: (
    <>
      <path d="M2 8l3-1 2 6-3 1zM22 8l-3-1-2 6 3 1z" />
      <path d="M7.5 7.5L12 6l4.5 1.5 1 5.5-4 4.2a1.6 1.6 0 0 1-2.3 0L7 13z" />
      <path d="M10.2 12l1.6 1.6M12.2 11l1.8 1.8M14.2 10l1.6 1.6" />
      <path {...g} d="M12 2.5v1.8M8.8 3.5l1 1.3M15.2 3.5l-1 1.3" />
    </>
  ),
  "sales-order": (
    <>
      <path d="M7 2.5h8l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5.5 19.5v-15A2 2 0 0 1 7 2.5z" />
      <path d="M15 2.5v4h4M8.5 8h4" />
      <path {...g} d="M8.5 12h.8l.8 3.5h4.5l.8-3" />
      <circle {...g} cx="10.6" cy="17.9" r=".6" />
      <circle {...g} cx="14" cy="17.9" r=".6" />
    </>
  ),
  growth: (
    <>
      <path d="M3 15h3v5H3zM8.5 12h3v8h-3zM14 13h3v7h-3zM19.5 9h3v11h-3z" />
      <path {...g} d="M2.5 10.5L7 6.5l3 3L17 3M13.5 3H17v3.5" />
    </>
  ),
  wallet: (
    <>
      <path d="M3 7l12-3 1 3" />
      <path d="M3 7v11a2 2 0 0 0 2 2h8M3 7h14a2 2 0 0 1 2 2v2" />
      <circle {...g} cx="17.5" cy="17" r="3.8" />
      <path {...g} d="M18.8 15.6h-2a1 1 0 0 0 0 2h1.4a1 1 0 0 1 0 2h-2.1M17.5 14.4v1.2M17.5 19.6v1" strokeWidth="1.3" />
    </>
  ),
  register: (
    <>
      <path d="M8 2.5h8v4H8zM12 6.5v4" />
      <path d="M4 21h16v-5H4zM6 16l1.5-5.5h9L18 16" />
      <path {...g} d="M10 4.5h4M9 13.5h.01M12 13.5h.01M15 13.5h.01M10 18.5h4" />
    </>
  ),
  scanner: (
    <>
      <path d="M3.5 6A2.5 2.5 0 0 1 6 3.5h7.5L14.5 9H6A2.5 2.5 0 0 1 3.5 6.5z" />
      <path d="M8 9l-3.2 6.2 3 1.8 2.8-5.2" />
      <path {...g} d="M17 6h4M16.5 9l3.5 1.5M16.5 3l3.5-1.5" />
    </>
  ),
  printer: (
    <>
      <path d="M6 9V3.5h12V9" />
      <path d="M6 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H18" />
      <path d="M6 14h12v6.5H6z" />
      <path {...g} d="M8.5 6.2h4M9 17.2h6" />
    </>
  ),
  discount: (
    <>
      <path d="M3 12.5V4.5A1.5 1.5 0 0 1 4.5 3h8l8.5 8.5a1.5 1.5 0 0 1 0 2.1l-6.8 6.8a1.5 1.5 0 0 1-2.1 0z" />
      <circle cx="7.5" cy="7.5" r="1.2" />
      <path {...g} d="M9 15l5-5" />
      <circle {...g} cx="9.7" cy="10.3" r=".9" />
      <circle {...g} cx="13.3" cy="14.7" r=".9" />
    </>
  ),
  "tax-report": (
    <>
      <path d="M7 2.5h8l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5.5 19.5v-15A2 2 0 0 1 7 2.5z" />
      <path d="M15 2.5v4h4M8.5 19h7" />
      <path {...g} d="M14.5 10.5l-5 6" />
      <circle {...g} cx="9.8" cy="11" r="1" />
      <circle {...g} cx="14.2" cy="16" r="1" />
    </>
  ),
  staff: (
    <>
      <circle cx="10" cy="7.5" r="3.5" />
      <path d="M3 21v-1.5a6 6 0 0 1 6-6h1.5" />
      <circle {...g} cx="17.5" cy="17.5" r="2.2" />
      <path {...g} d="M17.5 13.5v1.2M17.5 20.3v1.2M13.5 17.5h1.2M20.3 17.5h1.2M14.7 14.7l.9.9M19.4 19.4l.9.9M14.7 20.3l.9-.9M19.4 15.6l.9-.9" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="6.2" />
      <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
      <circle {...gf} cx="12" cy="12" r="2.3" />
    </>
  ),
  sync: (
    <>
      <path d="M7 19a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5 4.3 4.3 0 0 1 17.5 19z" />
      <path {...g} d="M9 15a3.2 3.2 0 0 1 5.6-1.8M15 15a3.2 3.2 0 0 1-5.6 1.8M14.8 11.6v1.8H13M9.2 18.4v-1.8h1.8" />
    </>
  ),
  offline: (
    <>
      <path d="M2 9a14 14 0 0 1 20 0M5 12.5a9.5 9.5 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0" />
      <path d="M12 19.5h.01" strokeWidth="2.6" />
      <path {...g} d="M3.5 3.5l17 17" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="7" />
      <path {...g} d="M15.8 15.8l5.2 5.2" strokeWidth="2.4" />
    </>
  ),
  returns: (
    <>
      <path d="M2.5 7l5.5-3 5.5 3v7l-5.5 3-5.5-3z" />
      <path d="M2.5 7L8 10l5.5-3M8 10v7" />
      <path {...g} d="M20.5 20.5h-4a4 4 0 0 1-4-4v-2M10.5 16l2-2 2 2" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16v4M14 8.5h4M14 11.5h4" />
      <circle cx="8" cy="10" r="3" />
      <path {...gf} d="M8 10V7a3 3 0 0 1 3 3z" />
    </>
  ),
  invoice: (
    <>
      <path d="M7 2.5h8l4 4v13a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5.5 19.5v-15A2 2 0 0 1 7 2.5z" />
      <path d="M15 2.5v4h4M8.5 8h4M8.5 11.5h3" />
      <circle {...g} cx="16.5" cy="17.5" r="3.8" />
      <path {...g} d="M17.8 16.1h-2a1 1 0 0 0 0 2h1.4a1 1 0 0 1 0 2h-2.1M16.5 14.9v1.2M16.5 20.1v1" strokeWidth="1.3" />
    </>
  ),
  card: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
      <path d="M2.5 9.5h19" />
      <circle cx="16" cy="15" r="1.8" />
      <circle {...g} cx="18" cy="15" r="1.8" />
      <path {...g} d="M5.5 14h3" />
    </>
  ),
  notifications: (
    <>
      <path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z" />
      <path {...g} d="M3.5 8.5a9 9 0 0 0-.2 6M20.5 8.5a9 9 0 0 1 .2 6M10.5 20.5a1.6 1.6 0 0 0 3 0" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1z" />
    </>
  ),
};

export default icons;
export const iconNames = Object.keys(icons);
