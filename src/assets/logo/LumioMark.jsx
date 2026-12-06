import React, { useId } from "react";

/**
 * Lumio POS logo mark (L + receipt + light beam + spark), inline SVG.
 * Hand-built vector of the brand icon; use the PNGs in this folder when
 * you need the exact raster artwork.
 *
 * Props: size (px width), animated (adds hooks for the splash animation),
 *        bg (colour used for the receipt notches, match the surface behind it).
 */
export default function LumioMark({
  size = 120,
  animated = false,
  bg = "#0B1220",
  className = "",
  title,
  ...rest
}) {
  const uid = useId().replace(/:/g, "");
  const id = (n) => `lm-${n}-${uid}`;
  const cls = (n) => (animated ? `lumio-mark-${n}` : undefined);

  return (
    <svg
      viewBox="240 250 870 690"
      width={size}
      height={(size * 690) / 870}
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      overflow="visible"
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id={id("stem")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1E7BFF" />
          <stop offset="1" stopColor="#12C2FF" />
        </linearGradient>
        <linearGradient id={id("bar")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0A2EFF" />
          <stop offset=".55" stopColor="#0A8CFF" />
          <stop offset="1" stopColor="#00E6FF" />
        </linearGradient>
        <linearGradient id={id("beam")} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#FFF02A" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
        <radialGradient id={id("star")}>
          <stop offset="0" stopColor="#FFF4C2" />
          <stop offset=".45" stopColor="#FFC933" />
          <stop offset="1" stopColor="#F59E0B" />
        </radialGradient>
      </defs>

      {/* L: stem + bar */}
      <g className={cls("l")}>
        <path
          d="M450 322H540L476 706 282 878C268 862 260 840 263 806L333 412C341 358 392 322 450 322Z"
          fill={`url(#${id("stem")})`}
        />
        <path
          d="M476 706H875C935 706 975 750 975 805 975 865 925 914 862 914H355C325 914 298 900 282 878Z"
          fill={`url(#${id("bar")})`}
        />
        <path
          d="M476 706 282 878C298 900 325 914 355 914H520Z"
          fill="#0020C8"
          opacity=".85"
        />
      </g>

      {/* Receipt */}
      <g className={cls("receipt")}>
        <path
          d="M557 404C557 394 565 388 574 388H765C777 388 785 397 783 408L775 487 526 657Z"
          fill="#F7F8FB"
        />
        <g fill={bg}>
          <circle cx="610" cy="397" r="11" />
          <circle cx="646" cy="397" r="11" />
          <circle cx="684" cy="397" r="11" />
          <circle cx="722" cy="397" r="11" />
        </g>
        <rect x="579" y="452" width="160" height="25" rx="12.5" fill="#5B6785" />
        <rect x="573" y="503" width="114" height="26" rx="13" fill="#5B6785" />
      </g>

      {/* Light beam */}
      <path
        className={cls("beam")}
        d="M947 392 944 546 538 670Z"
        fill={`url(#${id("beam")})`}
        stroke={bg}
        strokeWidth="8"
        strokeLinejoin="round"
        paintOrder="stroke"
      />

      {/* Spark */}
      <path
        className={cls("spark")}
        d="M981 272Q990 366 1085 375 990 384 981 478 972 384 878 375 972 366 981 272Z"
        fill={`url(#${id("star")})`}
      />
    </svg>
  );
}
