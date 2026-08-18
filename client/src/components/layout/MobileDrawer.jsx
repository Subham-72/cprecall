import React from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  X,
  Zap,
  LogOut,
} from 'lucide-react';
import ThemeSwitcher from '../common/ThemeSwitcher';
import { useAuth } from '../../context/AuthContext';
import { getUserInitials } from '../../utils/userDisplay';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/problems', icon: BookOpen, label: 'Problem Library' },
  { to: '/patterns', icon: Layers, label: 'Pattern Mastery' },
];

export default function MobileDrawer({ open, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    onClose();
    navigate('/login', { replace: true });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-[280px] max-w-[80vw] bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] h-full flex flex-col justify-between p-4 z-10 shadow-2xl animate-[slideInLeft_0.2s_ease-out]">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-primary)] text-white flex items-center justify-center shadow-sm">
                <Zap className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-[var(--text-primary)]">
                CPRecall
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Links */}
          <nav className="py-4 space-y-1.5">
            {navItems.map(({ to, icon: Icon, label }) => {
              const isActive = location.pathname === to;
              return (
                <NavLink
                  key={to}
                  to={to}
                  onClick={onClose}
                  className={`
                    flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all
                    ${isActive
                      ? 'bg-[var(--brand-light)] text-[var(--brand-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                    }
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[var(--brand-primary)]' : 'text-[var(--text-muted)]'}`} />
                  <span>{label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
          {user && (
            <div className="flex items-center gap-2.5 px-1">
              <div className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-semibold flex items-center justify-center">
                {getUserInitials(user.name)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
                <p className="text-[11px] text-[var(--text-muted)] truncate">{user.email}</p>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--text-muted)]">Theme</span>
            <ThemeSwitcher />
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--status-danger)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
          <div className="p-2.5 rounded-lg bg-[var(--bg-elevated)] text-[11px] text-[var(--text-muted)] text-center">
            CPRecal Developer Engine v1.0
          </div>
        </div>
      </div>
    </div>
  );
}
