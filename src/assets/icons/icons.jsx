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
};

export default icons;
export const iconNames = Object.keys(icons);
