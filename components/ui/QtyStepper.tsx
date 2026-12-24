'use client';

import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/format';

export function QtyStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  size = 'md',
  tone = 'light',
  label = 'Количество',
  className,
}: {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'md';
  tone?: 'light' | 'dark';
  label?: string;
  className?: string;
}) {
  const btn =
    size === 'sm'
      ? 'h-8 w-8'
      : 'h-10 w-10';
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center rounded-full border',
        tone === 'dark'
          ? 'border-fog/18 bg-fog/5 text-fog'
          : 'border-ink/12 bg-white text-ink',
        className,
      )}
    >
      <button
        type="button"
        aria-label="Уменьшить количество"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className={cn(
          btn,
          'grid place-items-center rounded-full transition-colors disabled:opacity-35 disabled:cursor-not-allowed',
          tone === 'dark' ? 'hover:bg-fog/10' : 'hover:bg-ink/6',
        )}
      >
        <Minus size={14} aria-hidden="true" />
      </button>
      <span
        aria-live="polite"
        className={cn(
          'min-w-7 text-center font-mono font-semibold tabular-nums',
          size === 'sm' ? 'text-[12.5px]' : 'text-sm',
        )}
      >
        {value}
      </span>
      <button
        type="button"
        aria-label="Увеличить количество"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className={cn(
          btn,
          'grid place-items-center rounded-full transition-colors disabled:opacity-35 disabled:cursor-not-allowed',
          tone === 'dark' ? 'hover:bg-fog/10' : 'hover:bg-ink/6',
        )}
      >
        <Plus size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
