import React from 'react';

export default function DifficultyBadge({ difficulty = 'Easy', size = 'sm' }) {
  const styles = {
    Easy: {
      bg: 'bg-[var(--diff-easy-bg)]',
      text: 'text-[var(--diff-easy)]',
      border: 'border-[var(--diff-easy-border)]',
      dot: 'bg-[var(--diff-easy)]',
    },
    Medium: {
      bg: 'bg-[var(--diff-medium-bg)]',
      text: 'text-[var(--diff-medium)]',
      border: 'border-[var(--diff-medium-border)]',
      dot: 'bg-[var(--diff-medium)]',
    },
    Hard: {
      bg: 'bg-[var(--diff-hard-bg)]',
      text: 'text-[var(--diff-hard)]',
      border: 'border-[var(--diff-hard-border)]',
      dot: 'bg-[var(--diff-hard)]',
    },
  };

  const current = styles[difficulty] || styles.Easy;
  const sizeClasses = size === 'xs' 
    ? 'px-2 py-0.5 text-[10px]' 
    : 'px-2.5 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold rounded-md border ${current.bg} ${current.text} ${current.border} ${sizeClasses} whitespace-nowrap font-mono tracking-tight`}>
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      {difficulty}
    </span>
  );
}
