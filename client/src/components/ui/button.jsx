import React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-indigo-500 text-white shadow-lg shadow-indigo-950/30 hover:bg-indigo-400 hover:shadow-indigo-500/20',
        secondary: 'border border-white/10 bg-white/[0.06] text-zinc-100 hover:border-indigo-400/40 hover:bg-indigo-500/10',
        ghost: 'text-zinc-300 hover:bg-white/[0.06] hover:text-white',
        danger: 'border border-rose-400/20 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20'
      },
      size: {
        sm: 'h-8 rounded-lg px-3 text-xs',
        md: 'h-10',
        lg: 'h-11 px-5'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
);

export function Button({ className, variant, size, ...props }) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
