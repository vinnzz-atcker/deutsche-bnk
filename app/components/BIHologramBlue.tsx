import React from "react";

export default function BIHologramBlue({
  className = "",
  size = 280,
  opacity = 0.18,
}: {
  className?: string;
  size?: number;
  opacity?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none flex items-center justify-center ${className}`}
      style={{ opacity }}
    >
      <svg
        viewBox="0 0 110 145"
        width={size}
        height={size * 1.32}
        className="max-w-[75vw] max-h-[75vw]"
      >
        <defs>
          <linearGradient id="biLogoBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="50%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e40af" />
          </linearGradient>
        </defs>

        {/* Monogram Huruf BI (Bank Indonesia) Simple Warna Biru */}
        <g fill="url(#biLogoBlue)">
          <rect x="18" y="18" width="13" height="86" />
          <rect x="8" y="18" width="32" height="7" />
          <rect x="8" y="97" width="32" height="7" />
          <path d="M28 18 L60 18 C80 18 89 27 89 40 C89 50 82 57 72 59 C86 62 96 70 96 83 C96 97 83 104 62 104 L28 104 L28 96 L58 96 C72 96 80 91 80 82 C80 71 71 65 56 65 L28 65 L28 56 L54 56 C67 56 74 50 74 41 C74 31 67 26 55 26 L28 26 Z" />
          <rect x="42" y="6" width="11" height="112" />
          <rect x="31" y="6" width="33" height="6" />
          <rect x="31" y="112" width="33" height="6" />
          <rect x="39" y="18" width="3" height="86" fill="#ffffff" />
          <rect x="53" y="18" width="3" height="86" fill="#ffffff" />
        </g>

        {/* Tulisan BANK INDONESIA di Bawah Monogram */}
        <text
          x="55"
          y="138"
          textAnchor="middle"
          fill="url(#biLogoBlue)"
          fontFamily="Georgia, 'Times New Roman', serif"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="1.8"
        >
          BANK INDONESIA
        </text>
      </svg>
    </div>
  );
}
