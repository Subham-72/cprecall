import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function PatternTag({ 
  name, 
  cumulativeMastery, 
  solved, 
  total,
  clickable = true,
  size = 'sm'
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const navigate = useNavigate();

  const getMasteryColor = (m) => {
    if (m >= 80) return 'text-[var(--status-success)]';
    if (m >= 60) return 'text-[var(--brand-secondary)]';
    if (m >= 40) return 'text-[var(--status-warning)]';
    return 'text-[var(--status-danger)]';
  };

  const handleClick = (e) => {
    if (clickable) {
      e.stopPropagation();
      navigate(`/problems?pattern=${encodeURIComponent(name)}`);
    }
  };

  const sizeClasses = size === 'xs'
    ? 'px-2 py-0.5 text-[10px]'
    : 'px-2.5 py-0.5 text-xs';

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={handleClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`
          inline-flex items-center rounded-md font-medium
          bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]
          transition-all duration-150 text-left
          ${clickable ? 'cursor-pointer hover:border-[var(--brand-primary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]' : 'cursor-default'}
          ${sizeClasses}
        `}
      >
        {name}
      </button>

      {showTooltip && cumulativeMastery !== undefined && (
        <div className="
          absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2
          px-3 py-2 rounded-lg
          bg-[var(--bg-surface)] border border-[var(--border-default)]
          shadow-[var(--shadow-dropdown)]
          whitespace-nowrap pointer-events-none
          animate-[fadeIn_0.1s_ease-out]
          min-w-[140px] text-center
        ">
          <p className="text-[9px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
            Pattern Mastery
          </p>
          <p className={`text-sm font-extrabold font-mono mt-0.5 ${getMasteryColor(cumulativeMastery)}`}>
            {cumulativeMastery}%
          </p>
          {solved !== undefined && (
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-mono">
              {solved} / {total} solved
            </p>
          )}
          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px">
            <div className="w-2 h-2 bg-[var(--bg-surface)] border-r border-b border-[var(--border-default)] rotate-45" />
          </div>
        </div>
      )}
    </div>
  );
}
