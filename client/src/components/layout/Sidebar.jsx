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
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUserInitials } from '../../utils/userDisplay';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/problems', icon: BookOpen, label: 'Problem Library' },
  { to: '/patterns', icon: Layers, label: 'Pattern Mastery' },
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
        ${collapsed ? 'w-[68px]' : 'w-[240px]'}
        hidden lg:flex
      `}
    >
      {/* Brand Header */}
      <div>
        <div className={`h-16 flex items-center px-4 border-b border-[var(--border-subtle)] ${collapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)] text-white flex items-center justify-center flex-shrink-0 shadow-sm">
              <Zap className="w-4 h-4" />
            </div>
            {!collapsed && (
              <span className="font-bold text-base tracking-tight text-[var(--text-primary)]">
                CPRecall
              </span>
            )}
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => {
            const isActive = location.pathname === to;
            return (
              <NavLink
                key={to}
                to={to}
                onClick={onNavigate}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all
                  ${isActive
                    ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }
                  ${collapsed ? 'justify-center px-0' : ''}
                `}
                title={collapsed ? label : undefined}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'}`} />
                {!collapsed && <span>{label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Section with Collapse Toggle */}
      <div className="p-3 border-t border-[var(--border-subtle)] space-y-2">
        {user && (
          <div className={`rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] ${collapsed ? 'p-2 flex justify-center' : 'px-3 py-2.5 flex items-center gap-2.5'}`}>
            <div className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-semibold flex items-center justify-center flex-shrink-0">
              {getUserInitials(user.name)}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">{user.email}</p>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`
            w-full flex items-center py-2 rounded-lg
            text-[var(--text-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--bg-hover)]
            text-xs font-medium transition-colors cursor-pointer
            ${collapsed ? 'justify-center' : 'px-3 gap-2'}
          `}
          title="Logout"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>

        {!collapsed && (
          <div className="px-3 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[var(--status-success)]" />
              FSRS Engine Active
            </span>
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`
            w-full flex items-center py-2 rounded-lg
            text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]
            text-xs font-medium transition-colors cursor-pointer
            ${collapsed ? 'justify-center' : 'px-3 justify-between'}
          `}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {!collapsed && <span>Collapse Sidebar</span>}
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
}
