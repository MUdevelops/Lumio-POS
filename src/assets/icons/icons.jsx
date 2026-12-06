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
};

export default icons;
export const iconNames = Object.keys(icons);
