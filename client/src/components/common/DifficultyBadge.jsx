import React from 'react';

export default function DifficultyBadge({ difficulty, size = 'sm' }) {
  const styles = {
    Easy: {
      bg: 'bg-[var(--diff-easy-bg)]',
      text: 'text-[var(--diff-easy)]',
      border: 'border-[var(--diff-easy-border)]',
    },
    Medium: {
      bg: 'bg-[var(--diff-medium-bg)]',
      text: 'text-[var(--diff-medium)]',
      border: 'border-[var(--diff-medium-border)]',
    },
    Hard: {
      bg: 'bg-[var(--diff-hard-bg)]',
      text: 'text-[var(--diff-hard)]',
      border: 'border-[var(--diff-hard-border)]',
    },
  };

  const current = styles[difficulty] || styles.Easy;
  const sizeClasses = size === 'xs' 
    ? 'px-2 py-0.2 text-[10px]' 
    : 'px-2.5 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center font-medium rounded-md border ${current.bg} ${current.text} ${current.border} ${sizeClasses} whitespace-nowrap font-mono`}>
      {difficulty}
    </span>
  );
}
