'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { getContent } from './content';
import { effectivePick, PickStatus } from './flow';
import { Bubble, Card, Kicker, SmallButton } from './parts';
import { useAnswers } from './store';
import { plain, Rich } from './Term';
import { Attr, ATTR_ORDER, Lang, Stage, StageOption } from './types';

const UNSURE = 'unsure';
const MAX_CARDS = 4;

interface Pick {
  stage: Stage;
  index: number;
  option: StageOption;
  status: PickStatus;
}

/** Weak picks the reader kept come first; then the costs of strong picks, preferring new attributes. */
export function chooseIncidents(stages: Stage[], answers: ReturnType<typeof useAnswers>): Pick[] {
  const all = stages.map((stage, index) => ({ stage, index, ...effectivePick(stage, answers) }));
  const weak = all.filter((p) => !p.option.strong);
  // Prefer the reader's own strong answers over the ones filled in for skipped stages.
  const strong = [...all.filter((p) => p.option.strong && p.status !== 'skipped'), ...all.filter((p) => p.status === 'skipped')];
  const cards = weak.slice(0, MAX_CARDS);
  const seen = new Set<Attr>(cards.map((p) => p.option.incident.accept[0]));
  for (const p of strong) {
    if (cards.length >= MAX_CARDS) break;
    if (!seen.has(p.option.incident.accept[0])) {
      cards.push(p);
      seen.add(p.option.incident.accept[0]);
    }
  }
  for (const p of strong) {
    if (cards.length >= MAX_CARDS) break;
    if (!cards.includes(p)) cards.push(p);
  }
  return cards.sort((a, b) => a.index - b.index);
}

function IncidentCard({ pick, lang }: { pick: Pick; lang: Lang }) {
  const c = getContent(lang);
  const w = c.weekOne;
  const { incident } = pick.option;
  const [answer, setAnswer] = useState<string | null>(null);

  const choices = ATTR_ORDER.filter((a) => incident.accept.includes(a) || a === incident.distractor);
  const isRight = answer !== null && incident.accept.includes(answer as Attr);
  const isUnsure = answer === UNSURE;

  return (
    <li className="rounded-md border border-border bg-background/70 p-3">
      <p className="m-0 font-mono text-[11px] font-bold text-muted-foreground">
        {incident.from}
        {pick.status === 'skipped' && <span className="font-normal"> · {w.skippedNote}</span>}
      </p>
      <p className="m-0 mt-0.5 text-[15px] leading-relaxed text-foreground">
        <span aria-hidden>💬 </span>
        <Rich text={incident.story} lang={lang} />
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label={c.ui.yourAnswer}>
        {[...choices, UNSURE].map((a) => {
          const picked = answer === a;
          const ok = a !== UNSURE && incident.accept.includes(a as Attr);
          return (
            <button
              key={a}
              type="button"
              disabled={answer !== null}
              aria-pressed={picked}
              onClick={() => setAnswer(a)}
              className={cn(
                'rounded border px-2.5 py-1 font-mono text-xs transition-colors disabled:cursor-default',
                answer === null && 'border-border bg-background hover:border-secondary hover:text-secondary',
                answer !== null && ok && 'border-accent bg-accent/15 text-accent',
                answer !== null && picked && !ok && a !== UNSURE && 'border-destructive bg-destructive/15 text-destructive dark:text-red-300',
                answer !== null && picked && a === UNSURE && 'border-secondary bg-secondary/15 text-secondary',
                answer !== null && !ok && !picked && 'border-border opacity-50'
              )}
            >
              {a === UNSURE ? w.unsure : c.attrs[a as Attr]}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answer !== null && (
          <div
            className={cn(
              'mt-2.5 rounded-md border border-dashed px-3 py-2',
              isRight ? 'border-accent/60 bg-accent/5' : isUnsure ? 'border-secondary/60 bg-secondary/5' : 'border-destructive/50 bg-destructive/5'
            )}
          >
            <Kicker className={isRight ? 'text-accent' : isUnsure ? 'text-secondary' : 'text-destructive dark:text-red-300'}>
              {isRight ? w.right : isUnsure ? w.unsureTitle : w.wrong}
            </Kicker>
            <p className="m-0 mt-1 text-[14px] leading-relaxed text-foreground">
              <Rich text={incident.why} lang={lang} />
            </p>
            <p className="m-0 mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
{w.from} {pick.index + 1} ({c.steps[pick.stage.id]}): &ldquo;{plain(pick.option.said, lang)}&rdquo; {pick.status === 'skipped' ? w.skippedNote : pick.option.strong ? w.strongNote : pick.status === 'tentative' ? w.tentativeNote : w.keptNote}
            </p>
            <div className="mt-2">
              <SmallButton onClick={() => setAnswer(null)}>{w.again}</SmallButton>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}

export default function WeekOne({ lang = 'en' }: { lang?: Lang }) {
  const c = getContent(lang);
  const answers = useAnswers();
  const picks = chooseIncidents(c.stages, answers);

  return (
    <Card label={c.weekOne.kicker}>
      <header className="border-b border-border bg-muted/40 px-4 py-2.5">
        <Kicker>{c.weekOne.kicker}</Kicker>
      </header>
      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <Bubble who="interviewer" srLabel={c.ui.interviewer}>
          {c.weekOne.intro}
        </Bubble>
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {picks.map((p) => (
            <IncidentCard key={`${p.stage.id}-${p.option.id}`} pick={p} lang={lang} />
          ))}
        </ol>
      </div>
    </Card>
  );
}
