'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { getContent } from './content';
import Diagram from './Diagram';
import { buildDiagram } from './diagram';
import { Bubble, Card, Kicker, OptionButton, SmallButton } from './parts';
import { plain, Rich } from './Term';
import { Lang } from './types';

type Pile = 'does' | 'well';

export default function RequirementsSort({ lang = 'en' }: { lang?: Lang }) {
  const c = getContent(lang);
  const r = c.requirements;
  const [start, setStart] = useState<string | null>(null);
  const [piles, setPiles] = useState<Record<string, Pile | undefined>>({});
  const [checked, setChecked] = useState(false);

  const chosenStart = r.starts.find((s) => s.id === start);
  const ready = chosenStart?.best;
  const allSorted = r.notes.every((n) => piles[n.id]);
  const correct = (id: string) => {
    const note = r.notes.find((n) => n.id === id)!;
    return note.either || piles[id] === note.pile;
  };
  const score = r.notes.filter((n) => correct(n.id)).length;

  return (
    <Card label={r.kicker}>
      <header className="border-b border-border bg-muted/40 px-4 py-2.5">
        <Kicker>{r.kicker}</Kicker>
      </header>

      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <Bubble who="interviewer" srLabel={c.ui.interviewer}>
          {r.opener}
        </Bubble>

        {!ready && (
          <div className="flex flex-col gap-2 pl-9" role="group" aria-label={c.ui.yourAnswer}>
            {r.starts.map((s) => (
              <OptionButton key={s.id} onClick={() => setStart(s.id)}>
                {s.label}
              </OptionButton>
            ))}
          </div>
        )}

        {chosenStart && (
          <div aria-live="polite" className="flex flex-col gap-3">
            <Bubble who="you" srLabel={c.ui.you}>
              {chosenStart.label}.
            </Bubble>
            <Bubble who="interviewer" srLabel={c.ui.interviewer}>
              {chosenStart.reply}
              {ready && (
                <>
                  {' '}
                  {r.sortPrompt}
                </>
              )}
            </Bubble>
          </div>
        )}

        {ready && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0 sm:pl-9">
            {r.notes.map((n) => {
              const pile = piles[n.id];
              const ok = checked && correct(n.id);
              return (
                <li
                  key={n.id}
                  className={cn(
                    'rounded-md border bg-background px-3 py-2',
                    !checked && 'border-border',
                    checked && ok && 'border-accent/70',
                    checked && !ok && 'border-destructive/60'
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[14px] leading-snug text-foreground"><span aria-hidden>📝 </span>
                      <Rich text={n.text} lang={lang} />
                    </span>
                    <span className="flex gap-1.5" role="group" aria-label={plain(n.text, lang)}>
                      {(['does', 'well'] as Pile[]).map((p) => (
                        <button
                          key={p}
                          type="button"
                          disabled={checked}
                          aria-pressed={pile === p}
                          onClick={() => setPiles((prev) => ({ ...prev, [n.id]: p }))}
                          className={cn(
                            'rounded border px-2 py-1 font-mono text-[11px] transition-colors disabled:cursor-default',
                            pile === p ? 'border-secondary bg-secondary/15 text-secondary' : 'border-border text-muted-foreground hover:border-secondary'
                          )}
                        >
                          {p === 'does' ? r.does : r.well}
                        </button>
                      ))}
                    </span>
                  </div>
                  {checked && (
                    <p className={cn('m-0 mt-1.5 font-mono text-[11px]', ok ? 'text-accent' : 'text-destructive dark:text-red-300')}>
                      {n.either ? r.either : ok ? r.right : r.wrong}
                      {n.attr && <> · {c.attrs[n.attr]}</>}
                      {n.why && <span className="block font-sans text-[13px] text-foreground">{n.why}</span>}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {ready && !checked && (
          <div className="sm:pl-9">
            <SmallButton tone="secondary" disabled={!allSorted} onClick={() => setChecked(true)}>
              {r.check}
            </SmallButton>
          </div>
        )}

        {checked && (
          <div aria-live="polite" className="flex flex-col gap-3">
            <Bubble who="interviewer" srLabel={c.ui.interviewer}>
              <span className="font-mono text-xs text-muted-foreground">
                {score}/{r.notes.length}.{' '}
              </span>
              <Rich text={r.wrap} lang={lang} />
            </Bubble>
            <div className="flex flex-wrap gap-2 pl-9">
              <SmallButton
                onClick={() => {
                  setPiles({});
                  setChecked(false);
                }}
              >
                {r.reset}
              </SmallButton>
            </div>
          </div>
        )}
      </div>

      {checked && (
        <div className="border-t border-border bg-muted/20 px-3 py-3 sm:px-4">
          <Kicker className="mb-1 text-muted-foreground">{c.ui.system}</Kicker>
          <p className="m-0 mb-2 text-[13px] text-muted-foreground">{r.starter}</p>
          <Diagram rows={buildDiagram({}, lang)} label={c.ui.systemLabel} />
        </div>
      )}
    </Card>
  );
}
