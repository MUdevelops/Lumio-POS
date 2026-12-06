import React from "react";
import icons from "./icons.jsx";
import "./icons.css";

/**
 * <Icon name="cart" size={24} />
 * Blue  -> currentColor (set `color` on the icon or any parent)
 * Gold  -> CSS variable --lumio-gold (defined in icons.css, override anywhere)
 */
export default function Icon({
  name,
  size = 24,
  strokeWidth = 1.75,
  className = "",
  title,
  ...rest
}) {
  const glyph = icons[name];
  if (!glyph) {
    if (import.meta.env?.DEV) console.warn(`[Icon] unknown icon "${name}"`);
    return null;
  }
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`lumio-icon ${className}`.trim()}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
    >
      {title && <title>{title}</title>}
      {glyph}
    </svg>
  );
}
