import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ExternalLink, 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  Code2, 
  Cpu, 
  HardDrive, 
  HelpCircle, 
  Calendar, 
  Zap,
  Repeat,
  Copy,
  Check
} from 'lucide-react';
import api from '../../services/api';
import { getLeetCodeUrl } from '../../services/mockData';
import DifficultyBadge from '../../components/common/DifficultyBadge';
import PatternTag from '../../components/common/PatternTag';
import MasteryIndicator from '../../components/common/MasteryIndicator';
import MasteryBar from '../../components/common/MasteryBar';
import LoadingState from '../../components/common/LoadingState';

export default function ProblemDetails() {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadProblem() {
      setLoading(true);
      setError(null);
      try {
        const data = await api.getProblem(id);
        setProblem(data);
      } catch (err) {
        setError(err.message || 'Problem not found');
      } finally {
        setLoading(false);
      }
    }
    loadProblem();
  }, [id]);

  const copyCode = () => {
    if (problem?.acceptedCode) {
      navigator.clipboard.writeText(problem.acceptedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) return <LoadingState text="Loading problem details & complexity analysis..." />;
  if (error || !problem) {
    return (
      <div className="panel-card p-12 text-center space-y-4">
        <p className="text-[var(--status-danger)] font-semibold">{error || 'Problem not found'}</p>
        <Link to="/problems" className="btn-secondary text-xs inline-flex items-center gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Problem Library
        </Link>
      </div>
    );
  }

  const {
    title,
    leetcodeId,
    titleSlug,
    difficulty,
    patternsWithMastery = [],
    solved,
    mastery,
    masteryBreakdown,
    solvingData,
    analysis,
    fsrs,
    acceptedCode,
  } = problem;

  return (
    <div className="space-y-6">
      {/* Top Bar: Back & External Link */}
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/problems"
          className="btn-ghost text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] -ml-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Library</span>
        </Link>

        <a
          href={getLeetCodeUrl(titleSlug)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary text-xs"
        >
          <span>Open on LeetCode</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Problem Header Card */}
      <div className="panel-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[var(--text-muted)] text-sm font-mono font-bold">
                #{leetcodeId}
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                {title}
              </h1>
              <DifficultyBadge difficulty={difficulty} />
            </div>

            {/* Pattern Badges with Cumulative Mastery Hover */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-[var(--text-muted)] mr-1 font-medium">Patterns:</span>
              {patternsWithMastery.map((pat) => (
                <PatternTag
                  key={pat.name}
                  name={pat.name}
                  cumulativeMastery={pat.cumulativeMastery}
                  solved={pat.solved}
                  total={pat.total}
                />
              ))}
            </div>
          </div>

          {/* Individual Problem Mastery (Prominently distinguished) */}
          {solved && (
            <div className="flex items-center gap-4 p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] self-start md:self-auto">
              <MasteryIndicator value={mastery} size={56} strokeWidth={5} />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Problem Mastery
                </span>
                <span className="text-xs text-[var(--text-secondary)]">
                  Performance on this problem
                </span>
                <span className="text-[11px] font-mono text-[var(--brand-primary)] font-semibold block mt-0.5">
                  FSRS Rating: {fsrs?.rating || 3}/4
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Solved Problem Analytics */}
      {solved ? (
        <div className="space-y-6">
          {/* 5-Component Mastery Breakdown & Solving Facts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: 5-Component Breakdown */}
            <div className="panel-card p-6 lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[var(--brand-primary)]" />
                  <h2 className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
                    Mastery Score Breakdown
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                  Final Score: {mastery}%
                </span>
              </div>

              <div className="space-y-3.5 pt-1">
                <MasteryBar
                  label="Solution Efficiency"
                  value={masteryBreakdown?.solutionEfficiency ?? 80}
                  weight={25}
                />
                <MasteryBar
                  label="Time Complexity Score"
                  value={masteryBreakdown?.timeComplexity ?? 80}
                  weight={25}
                />
                <MasteryBar
                  label="Submissions Until Success"
                  value={masteryBreakdown?.submissionsUntilSuccess ?? 70}
                  weight={20}
                />
                <MasteryBar
                  label="Time Taken (Normalized for Difficulty)"
                  value={masteryBreakdown?.timeTaken ?? 65}
                  weight={15}
                />
                <MasteryBar
                  label="Hints Used"
                  value={masteryBreakdown?.hintsUsed ?? 80}
                  weight={15}
                />
              </div>

              <div className="pt-2 text-xs text-[var(--text-muted)] bg-[var(--bg-elevated)] p-3 rounded-lg border border-[var(--border-subtle)]">
                💡 <em>Note:</em> Problem mastery reflects this individual session. Cumulative pattern mastery across all related problems is viewable via tag hover or on the Pattern Dashboard.
              </div>
            </div>

            {/* Right Col: Solving Facts & FSRS State */}
            <div className="space-y-6">
              {/* Solving Facts */}
              <div className="panel-card p-5 space-y-3">
                <h3 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[var(--status-success)]" />
                  Session Metrics
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Time Taken</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{solvingData?.timeTaken}</span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5"><Repeat className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Submissions</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{solvingData?.submissions} attempt(s)</span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Runtime</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{solvingData?.runtime}</span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5"><HardDrive className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Memory</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{solvingData?.memory}</span>
                  </div>
                  <div className="flex justify-between items-center text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5 text-[var(--text-muted)]" /> Hints Used</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{solvingData?.hintsUsed}</span>
                  </div>
                </div>
              </div>

              {/* FSRS Spaced Repetition Info */}
              {fsrs && (
                <div className="panel-card p-5 space-y-3">
                  <h3 className="font-bold text-xs sm:text-sm text-[var(--text-primary)] flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                    <Calendar className="w-4 h-4 text-[var(--brand-secondary)]" />
                    FSRS Memory State
                  </h3>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span>Recall Interval</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">{fsrs.interval} days</span>
                    </div>
                    <div className="flex justify-between text-[var(--text-secondary)]">
                      <span>Ease Factor</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">{fsrs.easeFactor}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* LLM Complexity Analysis */}
          {analysis && (
            <div className="panel-card p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-[var(--brand-primary)]" />
                  <h2 className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
                    LLM Algorithmic Complexity Analysis
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Extracted from accepted code
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block mb-1">
                    Your Time Complexity
                  </span>
                  <span className="font-mono font-bold text-sm text-[var(--brand-primary)]">
                    {analysis.actualTC}
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block mb-1">
                    Optimal Time Complexity
                  </span>
                  <span className="font-mono font-bold text-sm text-[var(--status-success)]">
                    {analysis.optimalTC}
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block mb-1">
                    Your Space Complexity
                  </span>
                  <span className="font-mono font-bold text-sm text-[var(--brand-secondary)]">
                    {analysis.actualSC}
                  </span>
                </div>

                <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] uppercase font-semibold text-[var(--text-muted)] block mb-1">
                    Optimal Space Complexity
                  </span>
                  <span className="font-mono font-bold text-sm text-[var(--status-success)]">
                    {analysis.optimalSC}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] leading-relaxed">
                <strong className="text-[var(--text-primary)] block mb-1">Complexity Breakdown:</strong>
                {analysis.explanation}
              </div>
            </div>
          )}

          {/* Accepted Code Block */}
          {acceptedCode && (
            <div className="panel-card p-6 space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-[var(--text-primary)]" />
                  <h2 className="font-bold text-sm sm:text-base text-[var(--text-primary)]">
                    Accepted Solution Code
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-[var(--text-muted)] px-2 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    {solvingData?.language || 'Python3'}
                  </span>
                  <button
                    onClick={copyCode}
                    className="btn-ghost text-xs p-1.5"
                    title="Copy code"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[var(--status-success)]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <pre className="p-4 rounded-lg bg-[var(--bg-base)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-primary)] overflow-x-auto leading-relaxed">
                <code>{acceptedCode}</code>
              </pre>
            </div>
          )}
        </div>
      ) : (
        /* Unsolved Problem State */
        <div className="panel-card p-10 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[var(--brand-light)] text-[var(--brand-primary)] border border-[var(--border-accent)] flex items-center justify-center mx-auto">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">Ready to Practice This Problem?</h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] max-w-md mx-auto mt-1">
              You have not solved or logged this problem yet. Open it on LeetCode with the CPRecall Tampermonkey extension active to track your session time, submissions, and mastery.
            </p>
          </div>
          <div className="pt-2">
            <a
              href={getLeetCodeUrl(titleSlug)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <span>Solve on LeetCode</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
