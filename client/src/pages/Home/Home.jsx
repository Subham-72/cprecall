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
  TrendingUp
} from 'lucide-react';
import api from '../../services/api';
import { getLeetCodeUrl, getPatternMastery, getWeakPatterns, getStrongPatterns } from '../../services/mockData';
import MetricCard from '../../components/common/MetricCard';
import DifficultyBadge from '../../components/common/DifficultyBadge';
import PatternTag from '../../components/common/PatternTag';
import LoadingState from '../../components/common/LoadingState';
import EmptyState from '../../components/common/EmptyState';

export default function Home() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completedRevisions, setCompletedRevisions] = useState({});

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getDashboard();
        setDashboardData(data);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const toggleRevisionDone = (id) => {
    setCompletedRevisions(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  if (loading || !dashboardData) {
    return <LoadingState text="Loading CPRecall Dashboard..." />;
  }

  const { stats, todaysRecallRecommendations = [] } = dashboardData;
  const strongPatterns = getStrongPatterns(3);
  const weakPatterns = getWeakPatterns(3);

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--text-primary)]">
            Command Center
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Track continuous algorithm pattern strength and FSRS-driven recall recommendations.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/problems"
            className="btn-primary"
          >
            <BookOpen className="w-4 h-4" />
            <span>Problem Library</span>
          </Link>
        </div>
      </div>

      {/* Primary KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={BookOpen}
          label="Total Solved"
          value={stats.totalSolved}
          subtitle="LeetCode problems completed"
          trend={12}
        />
        <MetricCard
          icon={Clock}
          label="Recall Due Today"
          value={stats.duePatternsCount}
          subtitle="Patterns scheduled for practice"
          badge={stats.duePatternsCount > 0 ? 'Practice Required' : 'All Clear'}
          badgeType={stats.duePatternsCount > 0 ? 'danger' : 'success'}
        />
        <MetricCard
          icon={Layers}
          label="Pattern Coverage"
          value={`${stats.patternsAttempted}/${stats.totalPatterns}`}
          subtitle="DSA categories practiced"
          trend={8}
        />
        <MetricCard
          icon={Flame}
          label="Average Mastery"
          value={`${stats.averageMastery}%`}
          subtitle="Mean score across solved problems"
          trend={5}
        />
      </div>

      {/* Main Section: Today's Pattern Recall Recommendations */}
      <section id="recall" className="panel-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-[var(--border-subtle)]">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[var(--brand-light)] text-[var(--brand-primary)] flex items-center justify-center flex-shrink-0 border border-[var(--border-accent)]">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
                  Today's Pattern Recall Recommendations
                </h2>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-md bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger-border)]">
                  {todaysRecallRecommendations.length} Due
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Fresh unsolved problems selected for DSA patterns due for FSRS reinforcement.
              </p>
            </div>
          </div>

          <div className="text-[11px] text-[var(--text-muted)] bg-[var(--bg-elevated)] px-3 py-1.5 rounded-md border border-[var(--border-subtle)] self-start sm:self-auto">
            💡 Solved problems are not repeated; fresh problems test active recall
          </div>
        </div>

        {todaysRecallRecommendations.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="All pattern recalls completed for today"
            description="You have practiced all patterns scheduled by the FSRS algorithm for today. Continue exploring the Problem Library."
            actionText="Explore Library"
            onAction={() => window.location.href = '/problems'}
          />
        ) : (
          <div>
            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-12">#</th>
                    <th>Recommended Problem</th>
                    <th>Difficulty</th>
                    <th>Pattern Due for Recall</th>
                    <th className="text-center">Pattern Mastery</th>
                    <th className="text-center">Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {todaysRecallRecommendations.map((problem) => {
                    const isDone = completedRevisions[problem.id];
                    const targetPatternData = getPatternMastery(problem.recallTargetPattern);

                    return (
                      <tr 
                        key={problem.id}
                        className={isDone ? 'opacity-60 bg-[var(--bg-elevated)]' : ''}
                      >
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
                            <span className="text-[10px] font-medium font-mono px-1.5 py-0.2 rounded bg-[var(--status-info-bg)] text-[var(--status-info)] border border-[var(--status-info-border)]">
                              Fresh
                            </span>
                          </div>
                        </td>
                        <td>
                          <DifficultyBadge difficulty={problem.difficulty} />
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <PatternTag
                              name={problem.recallTargetPattern}
                              cumulativeMastery={targetPatternData?.mastery ?? 0}
                              solved={targetPatternData?.solved ?? 0}
                              total={targetPatternData?.total ?? 0}
                            />
                            <span className="text-[10px] text-[var(--status-danger)] font-medium font-mono">
                              Recall Due
                            </span>
                          </div>
                        </td>
                        <td className="text-center font-mono font-bold text-xs text-[var(--text-primary)]">
                          {targetPatternData?.mastery ?? 0}%
                        </td>
                        <td className="text-center">
                          <button
                            onClick={() => toggleRevisionDone(problem.id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all cursor-pointer ${
                              isDone
                                ? 'bg-[var(--status-success-bg)] text-[var(--status-success)] border border-[var(--status-success-border)]'
                                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                            }`}
                          >
                            {isDone ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)]" />
                                <span>Solved</span>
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
                              title="Open on LeetCode"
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
              {todaysRecallRecommendations.map((problem) => {
                const isDone = completedRevisions[problem.id];
                const targetPatternData = getPatternMastery(problem.recallTargetPattern);

                return (
                  <div
                    key={problem.id}
                    className={`p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] space-y-3 ${
                      isDone ? 'opacity-60' : ''
                    }`}
                  >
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

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-subtle)] text-xs">
                      <span className="text-[var(--text-muted)] text-[11px]">Due Pattern:</span>
                      <PatternTag
                        name={problem.recallTargetPattern}
                        cumulativeMastery={targetPatternData?.mastery ?? 0}
                        solved={targetPatternData?.solved ?? 0}
                        total={targetPatternData?.total ?? 0}
                        size="xs"
                      />
                      <span className="text-[11px] font-mono font-bold text-[var(--text-primary)] ml-auto">
                        {targetPatternData?.mastery ?? 0}% mastery
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--border-subtle)]">
                      <button
                        onClick={() => toggleRevisionDone(problem.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${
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

      {/* Pattern Strength Overview & FSRS Mechanism */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pattern Highlights (Strong vs Weak) */}
        <div className="panel-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[var(--brand-primary)]" />
              Pattern Mastery Highlights
            </h3>
            <Link to="/patterns" className="text-xs font-medium text-[var(--brand-primary)] hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Top Strong */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--status-success)] flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> Highest Mastery
              </span>
              <div className="space-y-2">
                {strongPatterns.slice(0, 3).map((pat) => (
                  <div key={pat.id} className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium truncate max-w-[130px]">{pat.name}</span>
                    <span className="font-mono font-bold text-[var(--status-success)]">{pat.mastery}%</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Focus Areas */}
            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--status-danger)] flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Needs Practice
              </span>
              <div className="space-y-2">
                {weakPatterns.slice(0, 3).map((pat) => (
                  <div key={pat.id} className="flex items-center justify-between text-xs">
                    <span className="text-[var(--text-secondary)] font-medium truncate max-w-[130px]">{pat.name}</span>
                    <span className="font-mono font-bold text-[var(--status-danger)]">{pat.mastery}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* FSRS Learning Flow */}
        <div className="panel-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="font-bold text-sm sm:text-base text-[var(--text-primary)] flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
              <Zap className="w-4 h-4 text-[var(--brand-secondary)]" />
              CPRecall Continuous Learning Engine
            </h3>

            <div className="mt-3 space-y-2.5 text-xs text-[var(--text-secondary)]">
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono font-bold flex items-center justify-center flex-shrink-0 text-[10px]">1</span>
                <p><strong className="text-[var(--text-primary)]">Fact Collection:</strong> Extension observes time taken, attempts until success, and accepted code.</p>
              </div>
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono font-bold flex items-center justify-center flex-shrink-0 text-[10px]">2</span>
                <p><strong className="text-[var(--text-primary)]">LLM Complexity Analysis:</strong> Evaluates actual TC/SC against optimal bounds.</p>
              </div>
              <div className="flex gap-2">
                <span className="w-5 h-5 rounded-full bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono font-bold flex items-center justify-center flex-shrink-0 text-[10px]">3</span>
                <p><strong className="text-[var(--text-primary)]">Pattern Spaced Repetition:</strong> FSRS maps problem scores to schedule fresh problem recommendations.</p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">5-Component Weighted Formula</span>
            <Link to="/patterns" className="text-[var(--brand-primary)] font-medium hover:underline">
              Inspect Formulas →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
