import React from 'react';
import { Search } from 'lucide-react';

export function EmptyState({ title, message }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] p-10 text-center">
      <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.06] text-zinc-400">
        <Search size={22} />
      </div>
      <h3 className="mt-4 font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-zinc-500">{message}</p>
    </div>
  );
}
