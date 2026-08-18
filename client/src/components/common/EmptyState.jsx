import React from 'react';
import { Layers } from 'lucide-react';

export default function EmptyState({ 
  icon: Icon = Layers, 
  title = 'No records found', 
  description = 'Try clearing your active filters or search terms.',
  actionText,
  onAction 
}) {
  return (
    <div className="py-12 px-4 text-center">
      <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center mx-auto mb-3 text-[var(--text-muted)]">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
        {title}
      </h3>
      <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto mb-4">
        {description}
      </p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="btn-secondary text-xs"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
