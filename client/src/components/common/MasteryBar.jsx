import React from 'react';

export default function MasteryBar({ value = 0, label, weight, showLabel = true, height = 'h-1.5' }) {
  const safeValue = Math.min(Math.max(value, 0), 100);

  const getBarColor = (v) => {
    if (v >= 80) return 'bg-[var(--status-success)]';
    if (v >= 60) return 'bg-[var(--brand-primary)]';
    if (v >= 40) return 'bg-[var(--status-warning)]';
    return 'bg-[var(--status-danger)]';
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5 text-xs">
          <span className="text-[var(--text-secondary)] font-medium">{label}</span>
          <div className="flex items-center gap-1.5">
            {weight && (
              <span className="text-[10px] text-[var(--text-muted)]">({weight}%)</span>
            )}
            <span className="font-mono font-semibold text-[var(--text-primary)]">{safeValue}%</span>
          </div>
        </div>
      )}
      <div className={`w-full ${height} rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden`}>
        <div
          className={`${height} rounded-full ${getBarColor(safeValue)} transition-all duration-500 ease-out`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
