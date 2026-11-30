'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { getContent } from './content';
import Diagram from './Diagram';
import { buildDiagram, changedNodes } from './diagram';
import { flagsThrough, weakChoices } from './flow';
import { Bubble, Card, Kicker, OptionButton, RideProgress, SmallButton } from './parts';
import { setAnswer, useAnswers } from './store';
import { Rich, TermChips } from './Term';
import { Lang, StageId } from './types';

export default function InterviewStage({ id, lang = 'en' }: { id: StageId; lang?: Lang }) {
  const c = getContent(lang);
  const answers = useAnswers();
  const index = c.stages.findIndex((s) => s.id === id);
  const stage = c.stages[index];
  if (!stage) return null;

  const answer = answers[stage.id];
  const picked = answer ? stage.options.find((o) => o.id === answer.optionId) : undefined;
  const settled = Boolean(picked && (picked.strong || answer?.kept));

  const before = flagsThrough(c.stages, answers, index);
  const after = picked ? { ...before, ...picked.flags } : before;
  const prevRows = buildDiagram(before, lang);
  const rows = buildDiagram(after, lang);
  const changed = picked ? changedNodes(prevRows, rows) : new Set<string>();
  const marks = Object.fromEntries([...changed].map((n) => [n, 'new' as const]));

  const attrNames = stage.attrs.map((a) => c.attrs[a]).join(' vs ');
  const weak = weakChoices(c.stages, answers, index);
  const callback = Object.entries(stage.callbacks ?? {}).find(([optionId]) => weak.has(optionId))?.[1];

  return (
    <Card label={`${c.ui.stage} ${index + 1}: ${c.steps[stage.id]}`}>
      <header className="border-b border-border bg-muted/40 px-4 py-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <Kicker>
            {c.ui.stage} {index + 1} · {c.steps[stage.id]} · {stage.time}
          </Kicker>
          <p className={cn('m-0 font-mono text-[10px] uppercase tracking-[0.12em]', settled ? 'text-accent' : 'text-muted-foreground')}>
            {settled ? attrNames : c.ui.hidden}
          </p>
        </div>
        <RideProgress current={index} labels={c.steps} aria={c.ui.ride} />
      </header>

      <div className="flex flex-col gap-3 p-3 sm:p-4">
        {callback && (
          <Bubble who="interviewer" srLabel={c.ui.interviewer}>
            <Rich text={callback} lang={lang} />
          </Bubble>
        )}
        <Bubble who="interviewer" srLabel={c.ui.interviewer}>
          <Rich text={stage.prompt} lang={lang} />
        </Bubble>

        {!picked && (
          <div className="flex flex-col gap-2 pl-9" role="group" aria-label={c.ui.yourAnswer}>
            {stage.options.map((o) => (
              <OptionButton key={o.id} onClick={() => setAnswer(stage.id, { optionId: o.id, kept: false })}>
                <Rich text={o.label} lang={lang} inert />
              </OptionButton>
            ))}
            <TermChips texts={stage.options.map((o) => o.label)} lang={lang} />
          </div>
        )}

        {picked && (
          <div aria-live="polite" className="flex flex-col gap-3">
            <Bubble who="you" srLabel={c.ui.you}>
              <Rich text={picked.said} lang={lang} />
            </Bubble>

            {!settled && picked.followUp && (
              <>
                <Bubble who="interviewer" srLabel={c.ui.interviewer}>
                  <Rich text={picked.followUp} lang={lang} />
                </Bubble>
                <div className="flex flex-wrap gap-2 pl-9">
                  <SmallButton tone="secondary" onClick={() => setAnswer(stage.id, undefined)}>
                    {c.ui.revise}
                  </SmallButton>
                  <SmallButton onClick={() => setAnswer(stage.id, { optionId: picked.id, kept: true })}>{c.ui.keep}</SmallButton>
                </div>
              </>
            )}

            {settled && (
              <>
                <Bubble who="interviewer" srLabel={c.ui.interviewer}>
                  {picked.strong ? c.ui.strongReply : c.ui.keptReply}
                </Bubble>
                <div
                  className={cn(
                    'ml-9 rounded-md border border-dashed px-3 py-2.5',
                    picked.strong ? 'border-accent/60 bg-accent/5' : 'border-destructive/50 bg-destructive/5'
                  )}
                >
                  <Kicker className={picked.strong ? 'text-accent' : 'text-destructive dark:text-red-300'}>
                    {attrNames} · {c.ui.bill}
                  </Kicker>
                  <p className="m-0 mt-1.5 text-[14px] leading-relaxed text-foreground">
                    <Rich text={picked.cost} lang={lang} />
                  </p>
                  <div className="mt-2">
                    <SmallButton onClick={() => setAnswer(stage.id, undefined)}>{c.ui.change}</SmallButton>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <div className="border-t border-border bg-muted/20 px-3 py-3 sm:px-4">
        <Kicker className="mb-2 text-muted-foreground">{c.ui.system}</Kicker>
        <Diagram rows={rows} marks={marks} newLabel={c.ui.newBox} label={c.ui.systemLabel} />
      </div>
    </Card>
  );
}
