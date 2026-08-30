import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, subtitle, trend, color = 'violet' }) {
  const colorMap = {
    violet: {
      bg: 'rgba(99, 102, 241, 0.1)',
      border: 'rgba(99, 102, 241, 0.25)',
      text: 'var(--brand-primary)',
      glow: 'rgba(99, 102, 241, 0.2)',
    },
    cyan: {
      bg: 'rgba(6, 182, 212, 0.1)',
      border: 'rgba(6, 182, 212, 0.25)',
      text: 'var(--brand-secondary)',
      glow: 'rgba(6, 182, 212, 0.2)',
    },
    green: {
      bg: 'rgba(16, 185, 129, 0.1)',
      border: 'rgba(16, 185, 129, 0.25)',
      text: 'var(--status-success)',
      glow: 'rgba(16, 185, 129, 0.2)',
    },
    amber: {
      bg: 'rgba(245, 158, 11, 0.1)',
      border: 'rgba(245, 158, 11, 0.25)',
      text: 'var(--status-warning)',
      glow: 'rgba(245, 158, 11, 0.2)',
    },
    red: {
      bg: 'rgba(244, 63, 94, 0.1)',
      border: 'rgba(244, 63, 94, 0.25)',
      text: 'var(--status-danger)',
      glow: 'rgba(244, 63, 94, 0.2)',
    },
  };

  const scheme = colorMap[color] || colorMap.violet;

  return (
    <div className="panel-card p-5 relative overflow-hidden group hover:scale-[1.01] transition-all duration-300">
      {/* Decorative glow */}
      <div 
        className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-40 group-hover:opacity-70 transition-opacity duration-500"
        style={{ background: scheme.glow }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <p className="label-caps mb-1">
            {label}
          </p>
          <p className="metric-lg text-[var(--text-primary)]">
            {value}
          </p>
          {subtitle && (
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          {Icon && (
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
              style={{ background: scheme.bg, color: scheme.text, border: `1px solid ${scheme.border}` }}
            >
              <Icon className="w-5 h-5" />
            </div>
          )}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-semibold ${
              trend > 0 ? 'text-[var(--status-success)]' : trend < 0 ? 'text-[var(--status-danger)]' : 'text-[var(--text-muted)]'
            }`}>
              {trend > 0 ? <TrendingUp className="w-3 h-3" /> :
               trend < 0 ? <TrendingDown className="w-3 h-3" /> :
               <Minus className="w-3 h-3" />}
              {trend > 0 ? '+' : ''}{trend}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
