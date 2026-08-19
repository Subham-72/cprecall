import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Layers, 
  Search, 
  X, 
  ArrowRight, 
  Award, 
  AlertTriangle, 
  RotateCcw, 
  CircleDashed, 
  Target,
  Sparkles,
  CheckCircle2,
  Clock
} from 'lucide-react';
import api from '../../services/api';
import MasteryIndicator from '../../components/common/MasteryIndicator';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';

export default function PatternDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Filter & Sort States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // 'ALL', 'RECALL', 'ATTEMPTED', 'UNSOLVED'
  const [tierFilter, setTierFilter] = useState('ALL'); // 'ALL', 'MASTERED', 'STRONG', 'FOCUS'
  const [sortBy, setSortBy] = useState('mastery_desc'); // 'mastery_desc', 'mastery_asc', 'solved_desc', 'name_asc'

  useEffect(() => {
    async function loadPatterns() {
      try {
        const res = await api.getPatterns();
        setData(res);
      } catch (err) {
        console.error('Failed to load patterns:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPatterns();
  }, []);

  if (loading || !data) {
    return <LoadingState text="Loading algorithmic pattern mastery metrics..." />;
  }

  const { patterns = [], weakPatterns = [], strongPatterns = [] } = data;

  const getStrengthTier = (mastery, solved) => {
    if (solved === 0 || mastery === 0) return { key: 'UNSTARTED', label: 'Unstarted', color: 'text-[var(--text-muted)] bg-[var(--bg-elevated)] border-[var(--border-subtle)]' };
    if (mastery >= 80) return { key: 'MASTERED', label: 'Mastered', color: 'text-[var(--status-success)] bg-[var(--status-success-bg)] border-[var(--status-success-border)]' };
    if (mastery >= 60) return { key: 'STRONG', label: 'Strong', color: 'text-[var(--brand-secondary)] bg-[var(--status-info-bg)] border-[var(--status-info-border)]' };
    if (mastery >= 40) return { key: 'MODERATE', label: 'Moderate', color: 'text-[var(--status-warning)] bg-[var(--status-warning-bg)] border-[var(--status-warning-border)]' };
    return { key: 'FOCUS', label: 'Needs Focus', color: 'text-[var(--status-danger)] bg-[var(--status-danger-bg)] border-[var(--status-danger-border)]' };
  };

  // Filter patterns
  const filteredPatterns = patterns.filter((pat) => {
    if (search.trim()) {
      if (!pat.pattern.toLowerCase().includes(search.trim().toLowerCase())) return false;
    }
    if (statusFilter === 'RECALL' && !pat.recallDue) return false;
    if (statusFilter === 'ATTEMPTED' && pat.totalProblemsSolved === 0) return false;
    if (statusFilter === 'UNSOLVED' && pat.totalProblemsSolved > 0) return false;

    if (tierFilter !== 'ALL') {
      const tier = getStrengthTier(pat.mastery, pat.totalProblemsSolved);
      if (tier.key !== tierFilter) return false;
    }
    return true;
  });

  // Sort patterns
  const sortedPatterns = [...filteredPatterns].sort((a, b) => {
    if (sortBy === 'mastery_desc') return b.mastery - a.mastery;
    if (sortBy === 'mastery_asc') return a.mastery - b.mastery;
    if (sortBy === 'solved_desc') return b.totalProblemsSolved - a.totalProblemsSolved;
    if (sortBy === 'name_asc') return a.pattern.localeCompare(b.pattern);
    return 0;
  });

  const recallDueCount = patterns.filter(p => p.recallDue).length;
  const attemptedCount = patterns.filter(p => p.totalProblemsSolved > 0).length;
  const unstartedCount = patterns.filter(p => p.totalProblemsSolved === 0).length;
  const hasActiveFilters = search || statusFilter !== 'ALL' || tierFilter !== 'ALL';

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('ALL');
    setTierFilter('ALL');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Algorithm Pattern Mastery
            </h1>
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] border border-[var(--border-subtle)]">
              15 Essential DSA Categories
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Cumulative algorithmic mastery aggregated across all completed problems in each category.
          </p>
        </div>

        {/* Quick Summary Badges */}
        <div className="flex items-center gap-1.5 text-xs font-mono self-start sm:self-auto flex-wrap">
          <span className="px-2.5 py-1 rounded-md bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)] font-semibold">
            {patterns.length} Patterns
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)] font-bold">
            {recallDueCount} Recall Due
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)] font-semibold">
            {attemptedCount} Practiced
          </span>
        </div>
      </div>

      {/* Filter Bar (21st.dev Style Command Bar) */}
      <div className="panel-card p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Filter DSA pattern by name (e.g. 'Sliding Window', 'Two Pointers', 'Dynamic Programming')..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-control w-full pl-10 pr-9 text-xs sm:text-sm"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Status Filter Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[var(--text-muted)] font-semibold mr-1">Status:</span>
            {[
              { key: 'ALL', label: `All (${patterns.length})` },
              { key: 'RECALL', label: `Recall Due (${recallDueCount})` },
              { key: 'ATTEMPTED', label: `Practiced (${attemptedCount})` },
              { key: 'UNSOLVED', label: `Unstarted (${unstartedCount})` },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  statusFilter === key
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tier Filter Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[var(--text-muted)] font-semibold mr-1">Tier:</span>
            {[
              { key: 'ALL', label: 'All Tiers' },
              { key: 'MASTERED', label: 'Mastered (80%+)' },
              { key: 'STRONG', label: 'Strong (60-79%)' },
              { key: 'FOCUS', label: 'Needs Focus (<40%)' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setTierFilter(key)}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                  tierFilter === key
                    ? 'bg-[var(--brand-secondary)] text-white shadow-xs'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-muted)] font-semibold">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-control text-xs py-1.5 cursor-pointer font-medium"
            >
              <option value="mastery_desc">Mastery: High → Low</option>
              <option value="mastery_asc">Mastery: Low → High</option>
              <option value="solved_desc">Problems Solved: Most → Least</option>
              <option value="name_asc">Name: A → Z</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
            <span className="text-[var(--text-muted)]">
              Showing <strong className="text-[var(--text-primary)] font-mono">{sortedPatterns.length}</strong> matching patterns
            </span>
            <button
              onClick={clearFilters}
              className="btn-ghost text-xs text-[var(--brand-primary)] py-0.5"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Pattern Cards Grid */}
      {sortedPatterns.length === 0 ? (
        <div className="panel-card p-10">
          <EmptyState
            icon={Layers}
            title="No patterns match your active filters"
            description="Try relaxing your search keywords or switching to 'All' status."
            actionText="Reset Filters"
            onAction={clearFilters}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {sortedPatterns.map((pat) => {
            const tier = getStrengthTier(pat.mastery, pat.totalProblemsSolved);
            const total = pat.totalProblemsAttempted || 1;
            const percentSolved = pat.totalProblemsAttempted > 0 ? Math.round((pat.totalProblemsSolved / pat.totalProblemsAttempted) * 100) : 0;
            const isUnstarted = pat.totalProblemsSolved === 0;

            return (
              <div
                key={pat.id || pat.pattern}
                className="panel-card p-5 flex flex-col justify-between hover:border-[var(--border-strong)] transition-all duration-200 group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors">
                        {pat.pattern}
                      </h3>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${tier.color}`}>
                          {tier.label}
                        </span>
                        {pat.recallDue && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold font-mono bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)]">
                            Recall Due
                          </span>
                        )}
                      </div>
                    </div>
                    {isUnstarted ? (
                      <div className="w-11 h-11 rounded-full border border-dashed border-[var(--border-strong)] flex items-center justify-center bg-[var(--bg-elevated)]">
                        <CircleDashed className="w-5 h-5 text-[var(--text-muted)]" />
                      </div>
                    ) : (
                      <MasteryIndicator value={pat.mastery} size={44} strokeWidth={4} />
                    )}
                  </div>

                  {/* Coverage Progress */}
                  <div className="space-y-1.5 mt-3 pt-3 border-t border-[var(--border-subtle)]">
                    <div className="flex justify-between text-xs text-[var(--text-secondary)]">
                      <span>Problem Practice Ratio</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {pat.totalProblemsSolved} solved
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isUnstarted ? 'bg-transparent' : 'bg-[var(--brand-primary)]'
                        }`}
                        style={{ width: `${Math.min(pat.mastery, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-[var(--text-muted)] font-semibold">
                    {isUnstarted ? '0 solved' : `${pat.mastery}% score`}
                  </span>
                  <Link
                    to={`/problems?pattern=${encodeURIComponent(pat.pattern)}`}
                    className="text-xs font-bold text-[var(--brand-primary)] hover:underline flex items-center gap-1"
                  >
                    <span>{isUnstarted ? 'Start Pattern' : 'View Problems'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Strong vs Weak Pattern Breakdown Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        {/* Strong Patterns */}
        <div className="panel-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)] flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Strongest Algorithmic Patterns
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Patterns where your solution optimality and retention intervals are highest.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 mt-3">
            {strongPatterns.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic p-3">Solve more questions across different DSA patterns to establish strengths.</p>
            ) : (
              strongPatterns.map((pat, idx) => (
                <div
                  key={pat.id || pat.pattern}
                  className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-[var(--status-success)]">#{idx + 1}</span>
                    <span className="font-semibold text-[var(--text-primary)]">{pat.pattern}</span>
                    <span className="text-[var(--text-muted)] font-mono">({pat.totalProblemsSolved} solved)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[var(--status-success)]">{pat.mastery}%</span>
                    <Link
                      to={`/problems?pattern=${encodeURIComponent(pat.pattern)}`}
                      className="btn-ghost p-1"
                      title="Filter problems"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Focus Areas (Weak Patterns) */}
        <div className="panel-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] pb-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)] flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Focus Areas (Targeted Practice)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Patterns with lower efficiency scores, higher submissions count, or due recall.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 mt-3">
            {weakPatterns.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] italic p-3">No weak patterns identified yet.</p>
            ) : (
              weakPatterns.map((pat, idx) => (
                <div
                  key={pat.id || pat.pattern}
                  className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-[var(--status-danger)]">#{idx + 1}</span>
                    <span className="font-semibold text-[var(--text-primary)]">{pat.pattern}</span>
                    <span className="text-[var(--text-muted)] font-mono">({pat.totalProblemsSolved} solved)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-sm text-[var(--status-danger)]">{pat.mastery}%</span>
                    <Link
                      to={`/problems?pattern=${encodeURIComponent(pat.pattern)}`}
                      className="btn-ghost p-1"
                      title="Filter problems"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
