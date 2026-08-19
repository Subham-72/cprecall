import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function MetricCard({ 
  icon: Icon, 
  label, 
  value, 
  subtitle, 
  trend, 
  badge,
  badgeType = 'default' 
}) {
  const badgeStyles = {
    default: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
    danger: 'bg-[var(--status-danger-bg)] text-[var(--status-danger)] border-[var(--status-danger-border)]',
    success: 'bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success-border)]',
    info: 'bg-[var(--status-info-bg)] text-[var(--status-info)] border-[var(--status-info-border)]',
  };

  return (
    <div className="panel-card p-5 flex flex-col justify-between group hover:border-[var(--border-strong)] transition-all duration-200">
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          {label}
        </span>
        {Icon && (
          <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--brand-primary)] group-hover:bg-[var(--brand-light)] transition-colors">
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div>
        <div className="flex items-baseline gap-2">
          <span className="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-[var(--text-primary)]">
            {value}
          </span>
          {trend !== undefined && (
            <span className={`inline-flex items-center text-xs font-semibold ${
              trend > 0 ? 'text-[var(--status-success)]' : trend < 0 ? 'text-[var(--status-danger)]' : 'text-[var(--text-muted)]'
            }`}>
              {trend > 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : trend < 0 ? <TrendingDown className="w-3 h-3 mr-0.5" /> : <Minus className="w-3 h-3 mr-0.5" />}
              {trend > 0 ? '+' : ''}{trend}%
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-1">
            {subtitle}
          </p>
        )}

        {badge && (
          <div className="mt-2.5">
            <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide border ${badgeStyles[badgeType]}`}>
              {badge}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
