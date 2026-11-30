'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { StageId } from './types';

export const STEP_ORDER: StageId[] = ['map', 'request', 'match', 'ride', 'pay', 'receipt', 'evolve'];

export function Card({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="not-prose my-10 overflow-hidden rounded-lg border border-border bg-card/60 shadow-sm" aria-label={label}>
      {children}
    </section>
  );
}

export function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('m-0 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-secondary', className)}>{children}</p>;
}

export function Bubble({ who, srLabel, children }: { who: 'interviewer' | 'you'; srLabel: string; children: React.ReactNode }) {
  const me = who === 'you';
  return (
    <div className={cn('flex gap-2', me && 'flex-row-reverse')}>
      <span
        aria-hidden
        className={cn(
          'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full font-mono text-[10px] font-bold',
          me ? 'bg-accent/20 text-accent' : 'bg-primary/15 text-primary'
        )}
      >
        {me ? '🙋' : '🧑‍💼'}
      </span>
      <div
        className={cn(
          'max-w-[85%] rounded-lg px-3 py-2 text-[15px] leading-relaxed',
          me ? 'rounded-tr-none bg-accent/15 text-foreground' : 'rounded-tl-none bg-muted text-foreground'
        )}
      >
        <span className="sr-only">{srLabel}: </span>
        {children}
      </div>
    </div>
  );
}

export function OptionButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-md border border-border bg-background px-3 py-2 text-left text-[15px] leading-snug text-foreground transition-colors hover:border-secondary"
    >
      {children}
    </button>
  );
}

export function SmallButton({
  onClick,
  children,
  tone = 'muted',
  ...rest
}: { onClick: () => void; children: React.ReactNode; tone?: 'muted' | 'secondary' } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'>) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...rest}
      className={cn(
        'rounded-md border px-3 py-1.5 font-mono text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        tone === 'secondary'
          ? 'border-secondary bg-secondary/10 text-secondary hover:bg-secondary/20'
          : 'border-border bg-background text-muted-foreground hover:border-foreground hover:text-foreground'
      )}
    >
      {children}
    </button>
  );
}

export function RideProgress({ current, labels, aria }: { current: number; labels: Record<StageId, string>; aria: string }) {
  return (
    <ol className="m-0 mt-2 flex list-none gap-1 p-0" aria-label={aria}>
      {STEP_ORDER.map((s, i) => (
        <li key={s} className="flex-1" aria-current={i === current ? 'step' : undefined}>
          <div className={cn('h-1 rounded-full', i < current ? 'bg-secondary/60' : i === current ? 'bg-secondary' : 'bg-border')} />
          <span className={cn('mt-1 block truncate text-center font-mono text-[8px] uppercase sm:text-[9px]', i === current ? 'text-secondary' : 'text-muted-foreground')}>
            {labels[s]}
          </span>
        </li>
      ))}
    </ol>
  );
}
