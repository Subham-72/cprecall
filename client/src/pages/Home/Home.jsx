import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  CheckCircle2, 
  Circle, 
  ExternalLink, 
  Clock, 
  Layers, 
  BookOpen, 
  Flame,
  ArrowRight, 
  Target, 
  Award, 
  AlertTriangle, 
  Zap, 
  TrendingUp,
  Sparkles,
  RefreshCw,
  Compass
} from 'lucide-react';
import api from '../../services/api';
import { getLeetCodeUrl } from '../../services/utils';
import MetricCard from '../../components/common/MetricCard';
import DifficultyBadge from '../../components/common/DifficultyBadge';
import PatternTag from '../../components/common/PatternTag';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';

export default function Home() {
  const [dashboardData, setDashboardData] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [completedRevisions, setCompletedRevisions] = useState({});

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        const [data, recsData] = await Promise.all([
          api.getDashboard(),
          api.getRecommendations().catch(() => ({ recommendations: [] }))
        ]);
        setDashboardData(data);
        setRecommendations(recsData.recommendations || []);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const toggleRevisionDone = async (id) => {
    // Optimistic UI update
    setCompletedRevisions(prev => ({
      ...prev,
      [id]: true
    }));
    try {
      await api.submitReview(id, 'completed');
    } catch (err) {
      console.error('Failed to submit review:', err);
      // Revert on failure
      setCompletedRevisions(prev => ({
        ...prev,
        [id]: false
      }));
    }
  };

  if (loading) {
    return <LoadingState text="Initializing CPRecal Command Center..." />;
  }

  if (error || !dashboardData) {
    return (
      <div className="panel-card p-12 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[var(--status-danger-bg)] text-[var(--status-danger)] flex items-center justify-center mx-auto border border-[var(--status-danger-border)]">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-[var(--text-primary)]">Unable to load dashboard</h2>
        <p className="text-xs text-[var(--status-danger)] font-medium">{error || 'Dashboard data not found'}</p>
        <button 
          onClick={() => window.location.reload()}
          className="btn-secondary text-xs inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  const { stats, todaysRevision = [], weakPatterns = [], strongPatterns = [] } = dashboardData;
  const dueCount = stats.duePatternsCount ?? stats.reviewDue ?? todaysRevision.length;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Command Center
            </h1>
            <span className="px-2 py-0.5 rounded-md bg-[var(--brand-light)] text-[var(--brand-primary)] text-[10px] font-mono font-bold uppercase tracking-wider border border-[var(--border-accent)]">
              Pro v2.0
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Continuous DSA pattern mastery tracking with FSRS spaced repetition scheduling.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <Link
            to="/problems"
            className="btn-primary"
          >
            <Compass className="w-4 h-4" />
            <span>Problem Library</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Bento Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={BookOpen}
          label="Total Solved"
          value={stats.totalSolved ?? 0}
          subtitle="Unique problems mastered"
        />
        <MetricCard
          icon={Clock}
          label="Recall Due Today"
          value={dueCount}
          subtitle="Scheduled FSRS intervals"
          badge={dueCount > 0 ? `${dueCount} Required` : 'All Clear'}
          badgeType={dueCount > 0 ? 'danger' : 'success'}
        />
        <MetricCard
          icon={Layers}
          label="Pattern Coverage"
          value={`${stats.patternsCovered ?? stats.patternsAttempted ?? 0}/${stats.totalPatterns ?? 15}`}
          subtitle="DSA categories practiced"
        />
        <MetricCard
          icon={Flame}
          label="Average Mastery"
          value={`${stats.averageMastery ?? 0}%`}
          subtitle="Across solved library problems"
        />
      </div>

      {/* Section 1: Today's Pattern Recall Recommendations (FSRS) */}
      <section id="recall" className="panel-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] flex items-center justify-center flex-shrink-0 border border-[var(--border-accent)] shadow-xs">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Today's Pattern Recall Recommendations
                </h2>
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)]">
                  {todaysRevision.length} Due
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Spaced repetition reviews triggered by FSRS algorithm intervals.
              </p>
            </div>
          </div>

          <div className="text-[11px] text-[var(--text-muted)] bg-[var(--bg-elevated)] px-3 py-1.5 rounded-md border border-[var(--border-subtle)] self-start sm:self-auto font-medium">
            💡 High mastery problems return periodically to prevent memory decay
          </div>
        </div>

        {todaysRevision.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="All pattern recalls completed for today!"
            description="You have cleared all problems scheduled for FSRS reinforcement today. Explore the Problem Library for targeted pattern practice."
            actionText="Explore Problem Library"
            onAction={() => window.location.href = '/problems'}
          />
        ) : (
          <div>
            {/* Desktop & Tablet Data Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-16">#ID</th>
                    <th>Problem Title</th>
                    <th>Difficulty</th>
                    <th>Pattern Due</th>
                    <th className="text-center">Score</th>
                    <th className="text-center">Review Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysRevision.map((problem) => {
                    const isDone = completedRevisions[problem.id];
                    const primaryPattern = problem.patternsWithMastery?.[0] || { name: 'Unknown', cumulativeMastery: 0, solved: 0, total: 0 };

                    return (
                      <tr 
                        key={problem.id}
                        className={isDone ? 'opacity-50 bg-[var(--bg-elevated)]' : ''}
                      >
                        <td className="font-mono text-xs text-[var(--text-muted)] font-semibold">
                          #{problem.leetcodeId || problem.id?.slice(-4)}
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Link
                              to={`/problems/${problem.id}`}
                              className="font-bold text-[var(--text-primary)] hover:text-[var(--brand-primary)] transition-colors"
                            >
                              {problem.title}
                            </Link>
                          </div>
                        </td>
                        <td>
                          <DifficultyBadge difficulty={problem.difficulty} size="xs" />
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <PatternTag
                              name={primaryPattern.name}
                              cumulativeMastery={primaryPattern.cumulativeMastery}
                              solved={primaryPattern.solved}
                              total={primaryPattern.total}
                              size="xs"
                            />
                          </div>
                        </td>
                        <td className="text-center font-mono font-bold text-xs text-[var(--text-primary)]">
                          {problem.masteryScore !== undefined ? `${problem.masteryScore}%` : '—'}
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() => toggleRevisionDone(problem.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                              isDone
                                ? 'bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)]'
                                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] hover:border-[var(--border-default)]'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)]" />
                                <span>Completed</span>
                              </>
                            ) : (
                              <>
                                <Circle className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                <span>Mark Done</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={getLeetCodeUrl(problem.titleSlug)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-primary text-xs py-1 px-2.5"
                              title="Solve on LeetCode"
                            >
                              <span>Solve</span>
                              <ExternalLink className="w-3 h-3" />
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
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden space-y-3">
              {todaysRevision.map((problem) => {
                const isDone = completedRevisions[problem.id];
                const primaryPattern = problem.patternsWithMastery?.[0] || { name: 'Unknown', cumulativeMastery: 0, solved: 0, total: 0 };

                return (
                  <div
                    key={problem.id}
                    className={`p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-3 ${
                      isDone ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono text-[var(--text-muted)] block">
                          #{problem.leetcodeId || problem.id?.slice(-4)}
                        </span>
                        <Link
                          to={`/problems/${problem.id}`}
                          className="font-bold text-sm text-[var(--text-primary)] hover:text-[var(--brand-primary)]"
                        >
                          {problem.title}
                        </Link>
                      </div>
                      <DifficultyBadge difficulty={problem.difficulty} size="xs" />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-subtle)] text-xs">
                      <span className="text-[var(--text-muted)] text-[10px]">Due Pattern:</span>
                      <PatternTag
                        name={primaryPattern.name}
                        cumulativeMastery={primaryPattern.cumulativeMastery}
                        solved={primaryPattern.solved}
                        total={primaryPattern.total}
                        size="xs"
                      />
                      <span className="text-[11px] font-mono font-bold text-[var(--text-primary)] ml-auto">
                        Score: {problem.masteryScore ?? 0}%
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                      <button
                        onClick={() => toggleRevisionDone(problem.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          isDone
                            ? 'bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)]'
                            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                        <span>{isDone ? 'Done' : 'Mark Done'}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <a
                          href={getLeetCodeUrl(problem.titleSlug)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary text-xs py-1 px-2.5"
                        >
                          <span>Solve</span>
                          <ExternalLink className="w-3 h-3" />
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
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Targeted Practice (Fresh Unsolved Problems Matching Weakest Patterns) */}
      <section id="targeted-practice" className="panel-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] flex items-center justify-center flex-shrink-0 border border-[var(--border-accent)] shadow-xs">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Targeted Practice
                </h2>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[var(--status-info-bg)] text-[var(--status-info)] border border-[var(--status-info-border)]">
                  Fresh Problems
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Fresh unsolved questions matching your weakest algorithmic patterns.
              </p>
            </div>
          </div>
        </div>

        {recommendations.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No targeted practice needed right now"
            description="You are currently maintaining solid mastery across your practiced patterns, or there are no new questions matching your active focus areas."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col justify-between hover:border-[var(--brand-primary)] transition-all duration-200 group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-mono text-[var(--text-muted)] font-semibold">
                      #{rec.problem.leetcodeId}
                    </span>
                    <DifficultyBadge difficulty={rec.problem.difficulty} size="xs" />
                  </div>
                  
                  <a
                    href={getLeetCodeUrl(rec.problem.titleSlug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-sm text-[var(--text-primary)] group-hover:text-[var(--brand-primary)] transition-colors block line-clamp-2"
                  >
                    {rec.problem.title}
                  </a>

                  <div className="text-xs bg-[var(--status-danger-bg)] text-[var(--status-danger)] p-2.5 rounded-lg border border-[var(--status-danger-border)] font-medium">
                    {rec.reason}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
                   <a
                    href={getLeetCodeUrl(rec.problem.titleSlug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-xs py-2 px-3 w-full justify-center"
                  >
                    <span>Solve on LeetCode</span>
                    <ExternalLink className="w-3.5 h-3.5 ml-1" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Pattern Strengths Overview (Strong vs Weak) & FSRS Spaced Memory */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pattern Highlights */}
        <div className="panel-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--brand-primary)]" />
              Pattern Mastery Highlights
            </h3>
            <Link to="/patterns" className="text-xs font-semibold text-[var(--brand-primary)] hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-4">
            {/* Weak Patterns */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--status-danger)] block mb-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Focus Areas (Weakest Patterns)
              </span>
              {weakPatterns.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] italic">No weak patterns identified yet.</p>
              ) : (
                <div className="space-y-2">
                  {weakPatterns.map((pat) => (
                    <div key={pat.pattern} className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs">
                      <Link to={`/problems?pattern=${encodeURIComponent(pat.pattern)}`} className="font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)]">
                        {pat.pattern}
                      </Link>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-[var(--text-muted)]">{pat.totalProblemsSolved} solved</span>
                        <span className="font-bold text-[var(--status-danger)]">{pat.mastery}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Strong Patterns */}
            <div className="pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--status-success)] block mb-2 flex items-center gap-1">
                <Award className="w-3 h-3" /> Strongest Patterns
              </span>
              {strongPatterns.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)] italic">Solve more problems to establish strengths.</p>
              ) : (
                <div className="space-y-2">
                  {strongPatterns.map((pat) => (
                    <div key={pat.pattern} className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs">
                      <Link to={`/problems?pattern=${encodeURIComponent(pat.pattern)}`} className="font-semibold text-[var(--text-primary)] hover:text-[var(--brand-primary)]">
                        {pat.pattern}
                      </Link>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-[var(--text-muted)]">{pat.totalProblemsSolved} solved</span>
                        <span className="font-bold text-[var(--status-success)]">{pat.mastery}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FSRS Spaced Memory Architecture Card */}
        <div className="panel-card p-5 sm:p-6 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--brand-secondary)]" />
                Spaced Recall Architecture
              </h3>
              <span className="text-[10px] font-mono text-[var(--text-muted)] uppercase">
                FSRS Algorithm
              </span>
            </div>

            <div className="mt-3 space-y-3 text-xs text-[var(--text-secondary)] leading-relaxed">
              <p>
                CPRecal separates <strong>Targeted Practice</strong> from <strong>Spaced Recall</strong>:
              </p>
              <ul className="space-y-2 list-disc list-inside">
                <li>
                  <strong className="text-[var(--text-primary)]">Targeted Practice:</strong> Recommends fresh, unsolved questions targeting your weakest algorithmic patterns.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">FSRS Spaced Recall:</strong> Recalls previously solved questions when your retention interval is due, regardless of how high your mastery score was.
                </li>
              </ul>
              <div className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                💡 Solving a problem again updates its ease factor, extends the recall interval, and logs review history without creating duplicate problem records.
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
            <span className="text-xs font-mono text-[var(--brand-primary)] font-semibold">
              Weights: 25% + 25% + 20% + 15% + 15%
            </span>
            <Link to="/patterns" className="btn-secondary text-xs">
              Explore Patterns
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
