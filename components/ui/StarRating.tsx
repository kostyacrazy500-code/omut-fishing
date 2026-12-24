'use client';

import { Star } from 'lucide-react';
import { cn } from '@/lib/format';

export function StarRating({
  value,
  onChange,
  size = 15,
  label,
  className,
}: {
  value: number;
  onChange?: (next: number) => void;
  size?: number;
  label?: string;
  className?: string;
}) {
  const interactive = Boolean(onChange);
  if (!interactive) {
    return (
      <span className={cn('inline-flex items-center gap-0.5', className)} role="img" aria-label={`Оценка ${value} из 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={size}
            aria-hidden="true"
            className={n <= value ? 'fill-signal text-signal' : 'text-ink/20'}
            strokeWidth={1.6}
          />
        ))}
      </span>
    );
  }
  return (
    <div className={cn('inline-flex items-center gap-1', className)} role="radiogroup" aria-label={label ?? 'Оценка'}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} из 5`}
          onClick={() => onChange?.(n)}
          className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-ink/6"
        >
          <Star
            size={size + 4}
            aria-hidden="true"
            className={n <= value ? 'fill-signal text-signal' : 'text-ink/25'}
            strokeWidth={1.6}
          />
        </button>
      ))}
    </div>
  );
}
