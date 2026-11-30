'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { DNode } from './diagram';

type Mark = 'new' | 'ok' | 'risk' | 'active';

export default function Diagram({
  rows,
  marks = {},
  newLabel = 'new',
  label,
}: {
  rows: DNode[][];
  marks?: Record<string, Mark | undefined>;
  newLabel?: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1" role="img" aria-label={label}>
      {rows.map((row, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <span aria-hidden className="text-xs leading-none text-muted-foreground">
              ↓
            </span>
          )}
          <div className="grid w-full justify-center gap-1.5" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 10rem))` }}>
            {row.map((node) => {
              const mark = marks[node.id];
              return (
                <div
                  key={node.id}
                  className={cn(
                    'min-w-0 rounded border px-1.5 py-1 text-center transition-colors duration-300',
                    node.kind === 'store' && 'rounded-lg border-dashed',
                    node.kind === 'client' && 'rounded-xl',
                    !mark && 'border-border bg-background',
                    mark === 'new' && 'border-secondary bg-secondary/15 shadow-[0_0_0_2px_hsl(var(--secondary)/0.25)]',
                    mark === 'active' && 'border-primary bg-primary/10 shadow-[0_0_0_2px_hsl(var(--primary)/0.25)]',
                    mark === 'ok' && 'border-accent bg-accent/15',
                    mark === 'risk' && 'border-destructive bg-destructive/15 shadow-[0_0_0_2px_hsl(var(--destructive)/0.25)]'
                  )}
                >
                  <div
                    className={cn(
                      'break-words font-mono text-[11px] font-bold leading-tight',
                      mark === 'new' ? 'text-secondary' : mark === 'risk' ? 'text-destructive dark:text-red-300' : 'text-foreground'
                    )}
                  >
                    {node.label}
                  </div>
                  {node.sub && <div className="mt-0.5 font-mono text-[10px] leading-tight text-muted-foreground">{node.sub}</div>}
                  {mark === 'new' && <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-secondary">{newLabel}</div>}
                </div>
              );
            })}
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}
