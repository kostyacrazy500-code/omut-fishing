import { cn } from '@/lib/format';

export function Logo({
  className,
  compact = false,
  tone = 'light',
}: {
  className?: string;
  compact?: boolean;
  tone?: 'light' | 'dark';
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)} aria-label="ОМУТ — на главную">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="16" cy="16" r="14" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <path d="M16 5.5a10.5 10.5 0 1 0 10.5 10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M16 10.5a5.5 5.5 0 1 0 5.5 5.5" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="16" cy="16" r="2.4" fill="#ff5a2a" />
        <circle cx="25.5" cy="7" r="1.5" fill="currentColor" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[19px] font-bold tracking-[-0.06em]">ОМУТ</span>
          <span
            className={cn(
              'mt-1 font-mono text-[8px] uppercase tracking-[0.34em]',
              tone === 'light' ? 'text-mint/75' : 'text-ink/55',
            )}
          >
            читай воду
          </span>
        </span>
      )}
    </span>
  );
}
