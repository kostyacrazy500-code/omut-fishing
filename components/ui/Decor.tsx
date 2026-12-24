import { cn } from '@/lib/format';

/** Decorative sonar pulse rings. Purely presentational. */
export function SonarRings({
  className,
  tone = 'mint',
  count = 3,
}: {
  className?: string;
  tone?: 'mint' | 'signal' | 'ink';
  count?: number;
}) {
  const border =
    tone === 'signal' ? 'border-signal/45' : tone === 'ink' ? 'border-ink/20' : 'border-mint/40';
  return (
    <div className={cn('pointer-events-none absolute inset-0', className)} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={cn('sonar-ring', border)} style={{ animationDelay: `${i * 1.15}s` }} />
      ))}
    </div>
  );
}

/** Depth scale used as an editorial instrument motif. */
export function DepthScale({ className, tone = 'light' }: { className?: string; tone?: 'light' | 'dark' }) {
  const marks = ['0', '2', '4', '6', '8', '10'];
  return (
    <div
      className={cn(
        'flex flex-col items-end gap-0 font-mono text-[9px] tracking-[0.18em]',
        tone === 'light' ? 'text-fog/40' : 'text-ink/40',
        className,
      )}
      aria-hidden="true"
    >
      {marks.map((m) => (
        <span key={m} className="flex items-center gap-1.5 leading-none">
          {m}
          <i className={cn('block h-px w-3', tone === 'light' ? 'bg-fog/30' : 'bg-ink/25')} />
        </span>
      ))}
    </div>
  );
}

/** Bathymetric contour bands for dark or light surfaces. */
export function ContourLines({
  className,
  tone = 'light',
}: {
  className?: string;
  tone?: 'light' | 'dark';
}) {
  const stroke = tone === 'light' ? 'rgba(159,219,201,0.16)' : 'rgba(7,64,52,0.16)';
  return (
    <svg
      viewBox="0 0 900 520"
      preserveAspectRatio="none"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
      aria-hidden="true"
      fill="none"
    >
      <path d="M-20 380 C 120 330, 220 410, 360 360 S 600 250, 760 300 S 880 260, 940 230" stroke={stroke} strokeWidth="1.2" />
      <path d="M-20 410 C 130 362, 230 438, 372 390 S 610 282, 766 330 S 884 292, 940 262" stroke={stroke} strokeWidth="1.1" />
      <path d="M-20 442 C 140 396, 240 468, 384 422 S 620 316, 772 360 S 890 324, 940 296" stroke={stroke} strokeWidth="1" />
      <path d="M-20 476 C 150 432, 252 500, 396 456 S 632 352, 778 392 S 896 356, 940 332" stroke={stroke} strokeWidth="0.9" />
      <path d="M-20 512 C 160 470, 262 534, 408 492 S 644 388, 784 424 S 900 390, 940 368" stroke={stroke} strokeWidth="0.8" />
      <ellipse cx="690" cy="150" rx="190" ry="86" stroke={stroke} strokeWidth="1.1" />
      <ellipse cx="690" cy="150" rx="140" ry="62" stroke={stroke} strokeWidth="1" />
      <ellipse cx="690" cy="150" rx="90" ry="40" stroke={stroke} strokeWidth="0.9" />
      <ellipse cx="690" cy="150" rx="44" ry="20" stroke={stroke} strokeWidth="0.8" />
    </svg>
  );
}
