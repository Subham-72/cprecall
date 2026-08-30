import React, { useRef } from 'react';

let indicatorCounter = 0;

export default function MasteryIndicator({ value = 0, size = 48, strokeWidth = 4, showLabel = true }) {
  const id = useRef(`mi-${++indicatorCounter}`).current;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeValue = Math.min(Math.max(value, 0), 100);
  const offset = circumference - (safeValue / 100) * circumference;

  const getTier = (v) => {
    if (v >= 80) return { stops: ['#10b981', '#06b6d4'], text: '#10b981' };
    if (v >= 60) return { stops: ['#6366f1', '#8b5cf6'], text: '#818cf8' };
    if (v >= 40) return { stops: ['#f59e0b', '#f97316'], text: '#f59e0b' };
    return          { stops: ['#f43f5e', '#f97316'], text: '#f43f5e' };
  };

  const tier = getTier(safeValue);
  const textSize = size <= 36 ? 8 : size <= 48 ? 9 : size <= 60 ? 11 : 13;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tier.stops[0]} />
            <stop offset="100%" stopColor={tier.stops[1]} />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={safeValue > 0 ? `url(#${id})` : 'var(--border-subtle)'}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-600 ease-out"
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span
            style={{
              fontSize: textSize,
              fontWeight: 700,
              color: safeValue > 0 ? tier.text : 'var(--text-muted)',
              fontFamily: "'JetBrains Mono', monospace",
              lineHeight: 1,
            }}
          >
            {safeValue}
          </span>
        </div>
      )}
    </div>
  );
}
