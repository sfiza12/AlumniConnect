import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '../lib/utils';

export function Stars({ value }) {
  const rating = Number(value || 0);
  return (
    <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((item) => (
          <Star
            key={item}
            size={14}
            className={cn(item <= Math.round(rating) ? 'fill-amber-300 text-amber-300' : 'text-zinc-700')}
          />
        ))}
      </div>
      <span>{rating ? rating.toFixed(1) : 'New'}</span>
    </div>
  );
}
