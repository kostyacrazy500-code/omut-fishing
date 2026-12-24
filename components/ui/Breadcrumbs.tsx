import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/format';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({
  items,
  tone = 'dark',
  className,
}: {
  items: Crumb[];
  tone?: 'dark' | 'light';
  className?: string;
}) {
  return (
    <nav aria-label="Хлебные крошки" className={cn('min-w-0', className)}>
      <ol
        className={cn(
          'flex flex-wrap items-center gap-x-1.5 gap-y-1 font-mono text-[10.5px] uppercase tracking-[0.16em]',
          tone === 'dark' ? 'text-fog/55' : 'text-ink/50',
        )}
      >
        <li>
          <Link
            href="/"
            aria-label="Главная"
            className={cn(
              'inline-flex items-center gap-1 transition-colors',
              tone === 'dark' ? 'hover:text-fog' : 'hover:text-ink',
            )}
          >
            <Home size={12} aria-hidden="true" />
          </Link>
        </li>
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline-flex min-w-0 items-center gap-1.5">
              <ChevronRight size={11} className="shrink-0 opacity-45" aria-hidden="true" />
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={cn(
                    'truncate transition-colors',
                    tone === 'dark' ? 'hover:text-fog' : 'hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={cn('truncate', tone === 'dark' ? 'text-fog/90' : 'text-ink/85')}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
