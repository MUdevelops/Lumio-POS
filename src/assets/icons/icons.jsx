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
};

export default icons;
export const iconNames = Object.keys(icons);
