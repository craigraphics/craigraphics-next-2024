'use client';

import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { getContent } from './content';
import Diagram from './Diagram';
import { buildDiagram } from './diagram';
import { effectivePick, flagsThrough } from './flow';
import { Bubble, Card, Kicker, SmallButton } from './parts';
import { Answer, useAnswers } from './store';
import { Flags, Lang, StageId } from './types';

/** Which boxes each step of Maya's ride passes through, given the reader's system. */
function hopNodes(stage: StageId, f: Flags): string[] {
  switch (stage) {
    case 'map':
      return ['rider', ...(f.geoIndex ? ['loc', 'geo', 'geo-a'] : f.mapCache ? ['cache'] : ['api', 'db'])];
    case 'request':
      return ['lb', 'api', 'match-hot', 'match-a'];
    case 'match':
      return ['copies', 'lock', 'status'];
    case 'ride':
      return ['driver', 'db', 'db-2', 'backup'];
    case 'pay':
      return ['pay'];
    case 'receipt':
      return f.access === 'random' ? ['links'] : ['api'];
    case 'evolve':
      return ['pricing'];
  }
}

const STEP_MS = 1500;

export default function RideReplay({ lang = 'en' }: { lang?: Lang }) {
  const c = getContent(lang);
  const r = c.replay;
  const live = useAnswers();
  // The replay runs on the answers as they were when Play was pressed, so editing mid-replay cannot mix two designs.
  const [snapshot, setSnapshot] = useState<Record<string, Answer | undefined> | null>(null);
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);

  const answers = snapshot ?? live;
  const total = c.stages.length;
  const playing = running && shown < total;
  const flags = flagsThrough(c.stages, answers, total);
  const rows = buildDiagram(flags, lang);
  const present = new Set(rows.flat().map((n) => n.id));
  const hops = c.stages.map((stage) => {
    const { option, status } = effectivePick(stage, answers);
    const state: 'ok' | 'risk' | 'skipped' = status === 'skipped' ? 'skipped' : option.strong ? 'ok' : 'risk';
    return { stage, option, state, nodes: hopNodes(stage.id, flags).filter((id) => present.has(id)) };
  });

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setShown((s) => s + 1), STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, shown]);

  const marks: Record<string, 'ok' | 'risk' | 'active'> = {};
  hops.slice(0, shown).forEach((h, i) => {
    h.nodes.forEach((id) => {
      if (playing && i === shown - 1) marks[id] = 'active';
      else if (h.state === 'skipped') delete marks[id];
      else marks[id] = h.state;
    });
  });
  const count = (s: string) => hops.filter((h) => h.state === s).length;
  const done = shown >= total;

  const start = (all: boolean) => {
    // Revealing the rest of a running replay keeps the design it started with.
    if (!(all && playing)) setSnapshot({ ...live });
    setShown(all ? total : 1);
    setRunning(!all);
  };

  return (
    <Card label={r.kicker}>
      <header className="border-b border-border bg-muted/40 px-4 py-2.5">
        <Kicker>{r.kicker}</Kicker>
      </header>
      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <Bubble who="interviewer" srLabel={c.ui.interviewer}>
          {r.intro}
        </Bubble>
        <div className="flex flex-wrap gap-2 pl-9">
          <SmallButton tone="secondary" onClick={() => start(false)} disabled={playing}>
            {shown === 0 ? r.play : r.again}
          </SmallButton>
          {!done && <SmallButton onClick={() => start(true)}>{r.showAll}</SmallButton>}
        </div>

        <div className="rounded-md border border-border bg-muted/20 p-2 sm:p-3">
          <Diagram rows={rows} marks={marks} label={c.ui.systemLabel} />
        </div>

        <ol className="m-0 flex list-none flex-col gap-1.5 p-0" aria-live="polite">
          {hops.slice(0, shown).map((h) => (
            <li
              key={h.stage.id}
              className={cn(
                'rounded-md border-l-4 bg-background px-3 py-1.5 text-[14px] leading-snug text-foreground',
                h.state === 'ok' && 'border-accent',
                h.state === 'risk' && 'border-destructive',
                h.state === 'skipped' && 'border-border'
              )}
            >
              <span
                className={cn(
                  'font-mono text-[10px] font-bold uppercase tracking-[0.14em]',
                  h.state === 'ok' && 'text-accent',
                  h.state === 'risk' && 'text-destructive dark:text-red-300',
                  h.state === 'skipped' && 'text-muted-foreground'
                )}
              >
                {h.state === 'ok' ? '✓' : h.state === 'risk' ? '⚠' : '–'} {c.steps[h.stage.id]} · {h.state === 'ok' ? r.clean : h.state === 'risk' ? r.risky : r.skipped}
              </span>
              <span className="block">
                {h.state === 'skipped' && <span className="text-muted-foreground">{r.skippedLine} </span>}
                {h.option.replay}
              </span>
            </li>
          ))}
        </ol>

        {done && (
          <div aria-live="polite" className="flex flex-col gap-3">
            <p className="m-0 text-center font-mono text-xs text-muted-foreground">{r.summary(count('ok'), count('risk'), count('skipped'))}</p>
            <Bubble who="interviewer" srLabel={c.ui.interviewer}>
              {r.closing}
            </Bubble>
          </div>
        )}
      </div>
    </Card>
  );
}
