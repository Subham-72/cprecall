import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, subtitle, trend, color = 'violet' }) {
  const colorMap = {
    violet: 'from-brand-violet/20 to-brand-violet/5 border-brand-violet/20',
    cyan: 'from-brand-cyan/20 to-brand-cyan/5 border-brand-cyan/20',
    green: 'from-easy/20 to-easy/5 border-easy/20',
    amber: 'from-medium/20 to-medium/5 border-medium/20',
    red: 'from-hard/20 to-hard/5 border-hard/20',
  };

  return (
    <div className={`
      relative overflow-hidden rounded-[var(--radius-card)] p-5
      bg-gradient-to-br ${colorMap[color]}
      border backdrop-blur-xl
      transition-all duration-300 hover:scale-[1.02] hover:shadow-[var(--shadow-glow-violet)]
      group
    `}>
      {/* Decorative glow */}
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-brand-violet/10 blur-2xl 
                      group-hover:bg-brand-violet/20 transition-all duration-500" />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1">
          <p className="text-text-secondary text-xs font-medium uppercase tracking-wider mb-1">
            {label}
          </p>
          <p className="text-3xl font-bold text-text-primary">
            {value}
          </p>
          {subtitle && (
            <p className="text-text-muted text-sm mt-1">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2">
          {Icon && (
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
              <Icon className="w-5 h-5 text-text-accent" />
            </div>
          )}
          {trend !== undefined && (
            <div className={`flex items-center gap-1 text-xs font-medium ${
              trend > 0 ? 'text-easy' : trend < 0 ? 'text-hard' : 'text-text-muted'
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
