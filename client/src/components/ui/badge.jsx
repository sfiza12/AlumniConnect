import React from 'react';
import { cn } from '../../lib/utils';

const tones = {
  default: 'border-white/10 bg-white/[0.06] text-zinc-300',
  indigo: 'border-indigo-400/20 bg-indigo-500/10 text-indigo-200',
  emerald: 'border-emerald-400/20 bg-emerald-500/10 text-emerald-200',
  amber: 'border-amber-400/20 bg-amber-500/10 text-amber-200',
  rose: 'border-rose-400/20 bg-rose-500/10 text-rose-200',
  slate: 'border-zinc-700 bg-zinc-900 text-zinc-300'
};

export function Badge({ tone = 'default', className, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium',
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

export function StatusBadge({ status }) {
  const tone = status === 'confirmed' ? 'emerald' : status === 'declined' ? 'rose' : status === 'pending' ? 'amber' : 'slate';
  return <Badge tone={tone} className="capitalize">{status}</Badge>;
}
