"use client";

import React, { useId } from "react";

interface DeutschePOFBackgroundProps {
  orientation?: "portrait" | "landscape";
}

export default function DeutschePOFBackground({
  orientation = "portrait",
}: DeutschePOFBackgroundProps) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const patternId = `db-pof-pattern-${rawId}`;
  const filterId = `db-pof-blur-${rawId}`;

  const isLandscape = orientation === "landscape";
  const width = isLandscape ? 1123 : 794;
  const height = isLandscape ? 794 : 1123;

  // Centered large Deutsche Bank square + slash watermark dimensions
  const boxSize = isLandscape ? 350 : 374;
  const boxX = (width - boxSize) / 2;
  const boxY = (height - boxSize) / 2 - (isLandscape ? 0 : 12);
  const borderThickness = 44;
  const innerX = boxX + borderThickness;
  const innerY = boxY + borderThickness;
  const innerSize = boxSize - borderThickness * 2;

  // Iconic Deutsche Bank diagonal slash inside the inner square
  const slashPadX = innerSize * 0.16;
  const slashPadY = innerSize * 0.12;
  const slashWidth = innerSize * 0.21;

  const p1x = innerX + slashPadX;
  const p1y = innerY + innerSize - slashPadY;
  const p2x = p1x + slashWidth;
  const p2y = p1y;
  const p3x = innerX + innerSize - slashPadX;
  const p3y = innerY + slashPadY;
  const p4x = p3x - slashWidth;
  const p4y = p3y;

  return (
    <div
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <defs>
          <filter id={filterId} x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <pattern
            id={patternId}
            x="6"
            y="6"
            width="111"
            height="26"
            patternUnits="userSpaceOnUse"
          >
            <text
              x="2"
              y="18"
              fill="#9ab5d0"
              fillOpacity="0.42"
              fontFamily="Arial, Helvetica, sans-serif"
              fontWeight="700"
              fontSize="13.5"
              letterSpacing="0.1"
            >
              Deutsche Bank
            </text>
          </pattern>
        </defs>

        {/* Soft icy-blue security paper base */}
        <rect x="0" y="0" width={width} height={height} fill="#f1f7fd" />

        {/* Soft sky-blue outer perimeter frame matching POF paper */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill="none"
          stroke="#c9e0f5"
          strokeWidth="28"
          filter={`url(#${filterId})`}
        />

        {/* Large centered Deutsche Bank [ / ] watermark */}
        <g opacity="0.88">
          {/* Outer pale-blue square */}
          <rect
            x={boxX}
            y={boxY}
            width={boxSize}
            height={boxSize}
            fill="#c6ddf3"
          />
          {/* Inner light cutout */}
          <rect
            x={innerX}
            y={innerY}
            width={innerSize}
            height={innerSize}
            fill="#f1f7fd"
          />
          {/* Diagonal slash */}
          <polygon
            points={`${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y} ${p4x},${p4y}`}
            fill="#c6ddf3"
          />
        </g>

        {/* Continuous repeating "Deutsche Bank" watermark rows across entire sheet */}
        <rect
          x="0"
          y="0"
          width={width}
          height={height}
          fill={`url(#${patternId})`}
        />
      </svg>
    </div>
  );
}

