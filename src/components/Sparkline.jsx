import React from 'react';

export default function Sparkline({ data, color, width = 90, height = 18, fill = false }) {
  const path = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - v * height;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const fillPath = fill ? `${path} L${width},${height} L0,${height} Z` : null;

  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      {fillPath && <path d={fillPath} fill={color} opacity="0.12" />}
      <path d={path} stroke={color} strokeWidth="1.2" fill="none" opacity="0.85" />
    </svg>
  );
}
