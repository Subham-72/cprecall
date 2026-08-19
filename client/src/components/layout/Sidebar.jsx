import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  ChevronLeft,
  ChevronRight,
  Zap,
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUserInitials } from '../../utils/userDisplay';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', badge: 'Command' },
  { to: '/problems', icon: BookOpen, label: 'Problem Library', badge: '4,000+' },
  { to: '/patterns', icon: Layers, label: 'Pattern Mastery', badge: 'FSRS' },
];

export default function Sidebar({ collapsed, setCollapsed, onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className={`
        fixed top-0 left-0 h-screen z-30
        bg-[var(--bg-surface)] border-r border-[var(--border-subtle)]
        flex flex-col justify-between
        transition-all duration-200 ease-in-out
        ${collapsed ? 'w-[70px]' : 'w-[250px]'}
        hidden lg:flex select-none
      `}
    >
      {/* Brand Header */}
      <div>
        <div className={`h-16 flex items-center px-4 border-b border-[var(--border-subtle)] ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)] text-white flex items-center justify-center flex-shrink-0 shadow-sm ring-2 ring-[var(--brand-ring)]">
              <Zap className="w-4 h-4" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-sm tracking-tight text-[var(--text-primary)]">
                  CPRecal
                </span>
                <span className="text-[10px] font-mono font-medium text-[var(--text-muted)] tracking-wider uppercase">
                  Spaced Repetition
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1.5">
          {!collapsed && (
            <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Navigation
            </div>
          )}
          {navItems.map(({ to, icon: Icon, label, badge }) => {
            const isActive = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group relative
                  ${isActive
                    ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] font-semibold shadow-xs'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }
                  ${collapsed ? 'justify-center px-0' : 'justify-between'}
                `}
                title={collapsed ? label : undefined}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'}`} />
                  {!collapsed && <span>{label}</span>}
                </div>
                {!collapsed && badge && (
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                    isActive ? 'bg-[var(--bg-surface)] text-[var(--brand-primary)] font-bold' : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                  }`}>
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Section */}
      <div className="p-3 border-t border-[var(--border-subtle)] space-y-2">
        {user && (
          <div className={`rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] ${collapsed ? 'p-2 flex justify-center' : 'px-3 py-2.5 flex items-center gap-2.5'}`}>
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-bold flex items-center justify-center flex-shrink-0 border border-[var(--border-subtle)]">
              {getUserInitials(user.name)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
                <p className="text-[10px] text-[var(--text-muted)] truncate font-mono">{user.email}</p>
              </div>
            )}
          </div>
        )}

        {!collapsed && (
          <div className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="w-2 h-2 rounded-full bg-[var(--status-success)] animate-pulse" />
              FSRS Engine Ready
            </span>
            <Sparkles className="w-3.5 h-3.5 text-[var(--brand-secondary)]" />
          </div>
        )}

        <div className="flex items-center gap-1">
          <button
            onClick={handleLogout}
            className={`
              flex-1 flex items-center py-2 rounded-lg
              text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--bg-hover)]
              text-xs font-medium transition-colors cursor-pointer
              ${collapsed ? 'justify-center' : 'px-3 gap-2'}
            `}
            title="Logout"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] text-xs font-medium transition-colors cursor-pointer"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </aside>
  );
}
