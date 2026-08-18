import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ text = 'Loading data...', skeleton = false }) {
  if (skeleton) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-28 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)]" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="h-36 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)]" />
          <div className="h-36 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)]" />
          <div className="h-36 bg-[var(--bg-elevated)] rounded-xl border border-[var(--border-subtle)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <Loader2 className="w-6 h-6 text-[var(--brand-primary)] animate-spin" />
      <p className="text-[var(--text-muted)] text-xs font-medium">{text}</p>
    </div>
  );
}
