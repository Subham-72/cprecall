import React from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Menu, Search, Target, LogOut, Sparkles } from 'lucide-react';
import ThemeSwitcher from '../common/ThemeSwitcher';
import { useAuth } from '../../context/AuthContext';
import { getUserInitials } from '../../utils/userDisplay';

export default function TopHeader({ onMobileMenuToggle, dueCount = 0 }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const getBreadcrumb = () => {
    if (location.pathname === '/') return 'Command Center';
    if (location.pathname.startsWith('/problems/')) return 'Problem Details';
    if (location.pathname === '/problems') return 'Problem Library';
    if (location.pathname === '/patterns') return 'Pattern Mastery';
    return 'CPRecal';
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-[var(--bg-surface)]/85 backdrop-blur-md border-b border-[var(--border-subtle)] flex items-center justify-between px-4 sm:px-6">
      {/* Left: Mobile Toggle & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)]"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <Link to="/" className="text-[var(--text-muted)] hover:text-[var(--text-primary)] font-medium transition-colors hidden sm:inline">
            Workspace
          </Link>
          <span className="text-[var(--text-muted)] hidden sm:inline font-mono">/</span>
          <span className="font-semibold text-[var(--text-primary)] tracking-tight">
            {getBreadcrumb()}
          </span>
        </div>
      </div>

      {/* Right: Recall Alert, Search Trigger & User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {dueCount > 0 && (
          <Link
            to="/#recall"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)] hover:opacity-90 transition-opacity animate-pulse"
          >
            <Target className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{dueCount} Recall Due</span>
            <span className="sm:hidden">{dueCount} Due</span>
          </Link>
        )}

        <button
          onClick={() => navigate('/problems')}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] transition-colors cursor-pointer"
          title="Search problem library"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline font-medium">Search problems...</span>
          <kbd className="hidden md:inline-block font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
            /
          </kbd>
        </button>

        <ThemeSwitcher />

        {user && (
          <div className="flex items-center gap-2 pl-1 border-l border-[var(--border-subtle)] ml-1">
            <div
              className="w-8 h-8 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] text-xs font-bold flex items-center justify-center border border-[var(--border-subtle)]"
              title={user.email}
            >
              {getUserInitials(user.name)}
            </div>
            <span className="hidden md:inline text-xs font-semibold text-[var(--text-primary)] max-w-[120px] truncate">
              {user.name}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
