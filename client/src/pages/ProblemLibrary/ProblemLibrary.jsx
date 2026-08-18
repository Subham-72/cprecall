import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  Layers, 
  ChevronDown, 
  X,
  Target,
  RotateCcw
} from 'lucide-react';
import api from '../../services/api';
import { PATTERNS, getLeetCodeUrl, getPatternMastery } from '../../services/mockData';
import DifficultyBadge from '../../components/common/DifficultyBadge';
import PatternTag from '../../components/common/PatternTag';
import MasteryBar from '../../components/common/MasteryBar';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';

export default function ProblemLibrary() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  const initialPattern = searchParams.get('pattern') || 'ALL';
  const initialStatus = searchParams.get('status')?.toUpperCase() || 'ALL';

  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [selectedPattern, setSelectedPattern] = useState(initialPattern);

  // Sync with URL params
  useEffect(() => {
    const p = searchParams.get('pattern');
    if (p) setSelectedPattern(p);
    const s = searchParams.get('status');
    if (s) setSelectedStatus(s.toUpperCase());
  }, [searchParams]);

  useEffect(() => {
    async function loadProblems() {
      setLoading(true);
      try {
        const filters = {};
        if (selectedDifficulty !== 'ALL') filters.difficulty = selectedDifficulty;
        if (selectedStatus === 'SOLVED') filters.status = 'solved';
        if (selectedStatus === 'UNSOLVED') filters.status = 'unsolved';
        if (selectedStatus === 'RECALL') filters.status = 'recall';
        if (selectedPattern !== 'ALL') filters.pattern = selectedPattern;
        if (search.trim()) filters.search = search.trim();

        const data = await api.getProblems(filters);
        setProblems(data.problems || []);
      } catch (err) {
        console.error('Failed to load problems:', err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadProblems();
    }, 150);

    return () => clearTimeout(timer);
  }, [search, selectedDifficulty, selectedStatus, selectedPattern]);

  const clearAllFilters = () => {
    setSearch('');
    setSelectedDifficulty('ALL');
    setSelectedStatus('ALL');
    setSelectedPattern('ALL');
    setSearchParams({});
  };

  const hasActiveFilters = search || selectedDifficulty !== 'ALL' || selectedStatus !== 'ALL' || selectedPattern !== 'ALL';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Problem Library
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Explore LeetCode questions, monitor individual problem mastery scores, and identify recall recommendations.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {hasActiveFilters && (
            <button
              onClick={clearAllFilters}
              className="btn-ghost text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
          <span className="text-xs font-mono font-medium bg-[var(--bg-surface)] text-[var(--text-secondary)] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)]">
            {problems.length} problems
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="panel-card p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search problems by name or number (e.g. '3Sum', 'Two Pointers')..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-control w-full pl-9 pr-8"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Difficulty Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[var(--text-muted)] font-medium mr-1">Difficulty:</span>
            {['ALL', 'Easy', 'Medium', 'Hard'].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  selectedDifficulty === diff
                    ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>

          {/* Status Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[var(--text-muted)] font-medium mr-1">Status:</span>
            {[
              { key: 'ALL', label: 'All' },
              { key: 'SOLVED', label: 'Solved' },
              { key: 'UNSOLVED', label: 'Unsolved' },
              { key: 'RECALL', label: 'Recall Due' },
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSelectedStatus(key)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  selectedStatus === key
                    ? 'bg-[var(--brand-secondary)] text-white shadow-xs font-semibold'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Pattern Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[var(--text-muted)] font-medium">Pattern:</span>
            <div className="relative">
              <select
                value={selectedPattern}
                onChange={(e) => setSelectedPattern(e.target.value)}
                className="input-control text-xs pr-7 appearance-none cursor-pointer py-1"
              >
                <option value="ALL">All Patterns</option>
                {PATTERNS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Problems Display (Desktop Table / Mobile Cards) */}
      <div className="panel-card overflow-hidden">
        {loading ? (
          <LoadingState text="Loading problems..." />
        ) : problems.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No matching problems found"
            description="No LeetCode problems match your search criteria. Try relaxing active filters."
            actionText="Reset All Filters"
            onAction={clearAllFilters}
          />
        ) : (
          <div>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-12">#</th>
                    <th>Title</th>
                    <th>Difficulty</th>
                    <th>Patterns (Hover for Cumulative Score)</th>
                    <th className="w-40">Problem Mastery</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {problems.map((problem) => (
                    <tr key={problem.id}>
                      <td className="font-mono text-xs text-[var(--text-muted)]">
                        {problem.leetcodeId}
                      </td>
                      <td>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/problems/${problem.id}`}
                            className="font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors"
                          >
                            {problem.title}
                          </Link>
                          {problem.recommendedForRecall && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)] flex items-center gap-0.5">
                              <Target className="w-2.5 h-2.5" /> Recall Pick
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <DifficultyBadge difficulty={problem.difficulty} />
                      </td>
                      <td>
                        <div className="flex flex-wrap gap-1.5 items-center">
                          {problem.patterns.map((pat) => {
                            const patData = getPatternMastery(pat);
                            return (
                              <PatternTag
                                key={pat}
                                name={pat}
                                cumulativeMastery={patData?.mastery ?? 0}
                                solved={patData?.solved ?? 0}
                                total={patData?.total ?? 0}
                                size="xs"
                              />
                            );
                          })}
                        </div>
                      </td>
                      <td>
                        {problem.solved ? (
                          <div className="w-32">
                            <MasteryBar
                              value={problem.mastery}
                              showLabel={true}
                              height="h-1.5"
                            />
                          </div>
                        ) : (
                          <span className="text-[11px] text-[var(--text-muted)] font-mono">
                            Unsolved
                          </span>
                        )}
                      </td>
                      <td>
                        {problem.solved ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success)]">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Solved
                          </span>
                        ) : problem.recommendedForRecall ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-danger)]">
                            <Clock className="w-3.5 h-3.5" /> Due Today
                          </span>
                        ) : (
                          <span className="text-xs text-[var(--text-muted)]">Unattempted</span>
                        )}
                      </td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={getLeetCodeUrl(problem.titleSlug)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-ghost text-xs p-1.5"
                            title="Open on LeetCode"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <Link
                            to={`/problems/${problem.id}`}
                            className="btn-secondary text-xs py-1 px-2.5"
                          >
                            <span>Details</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Card View (< 1024px) */}
            <div className="lg:hidden divide-y divide-[var(--border-subtle)]">
              {problems.map((problem) => (
                <div key={problem.id} className="p-4 space-y-3 hover:bg-[var(--bg-hover)] transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono text-[var(--text-muted)] block">
                        #{problem.leetcodeId}
                      </span>
                      <Link
                        to={`/problems/${problem.id}`}
                        className="font-semibold text-sm text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                      >
                        {problem.title}
                      </Link>
                    </div>
                    <DifficultyBadge difficulty={problem.difficulty} />
                  </div>

                  {/* Patterns */}
                  <div className="flex flex-wrap gap-1.5 items-center">
                    {problem.patterns.map((pat) => {
                      const patData = getPatternMastery(pat);
                      return (
                        <PatternTag
                          key={pat}
                          name={pat}
                          cumulativeMastery={patData?.mastery ?? 0}
                          solved={patData?.solved ?? 0}
                          total={patData?.total ?? 0}
                          size="xs"
                        />
                      );
                    })}
                  </div>

                  {/* Mastery & Actions Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                    <div>
                      {problem.solved ? (
                        <span className="font-mono font-bold text-[var(--status-success)]">
                          {problem.mastery}% mastery
                        </span>
                      ) : problem.recommendedForRecall ? (
                        <span className="font-mono text-[var(--status-danger)] font-semibold">
                          Recall Due Today
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">Unsolved</span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <a
                        href={getLeetCodeUrl(problem.titleSlug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost text-xs p-1.5"
                        title="Solve on LeetCode"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <Link
                        to={`/problems/${problem.id}`}
                        className="btn-secondary text-xs py-1 px-2.5"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
