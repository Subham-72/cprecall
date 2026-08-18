import React from 'react';

export default function MasteryIndicator({ value = 0, size = 48, strokeWidth = 4, showLabel = true }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeValue = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (safeValue / 100) * circumference;

  const getColor = (v) => {
    if (v >= 80) return { stroke: 'var(--status-success)', text: 'text-[var(--status-success)]' };
    if (v >= 60) return { stroke: 'var(--brand-primary)', text: 'text-[var(--brand-primary)]' };
    if (v >= 40) return { stroke: 'var(--status-warning)', text: 'text-[var(--status-warning)]' };
    return { stroke: 'var(--status-danger)', text: 'text-[var(--status-danger)]' };
  };

  const { stroke, text } = getColor(safeValue);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`font-mono font-bold text-xs ${text}`}>
            {safeValue}
          </span>
        </div>
      )}
    </div>
  );
}
