'use client';

import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { getContent, StepperFrame, StepperRule } from './content';
import { Card, Kicker, SmallButton } from './parts';
import { useAnswers } from './store';
import { Lang } from './types';

type Guess = StepperRule['answer'] | 'skipped';

function Phone({ who, status, label }: { who: string; status: StepperFrame['maya']; label: string }) {
  return (
    <div
      className={cn(
        'rounded-xl border px-2 py-1.5 text-center transition-colors duration-300',
        status === 'cancelled' && 'border-destructive bg-destructive/10',
        (status === 'carlos' || status === 'dana') && 'border-accent bg-accent/10',
        status === 'waiting' && 'border-secondary bg-secondary/10',
        status === 'idle' && 'border-border bg-background'
      )}
    >
      <div className="font-mono text-[11px] font-bold text-foreground">📱 {who}</div>
      <div
        className={cn(
          'font-mono text-[10px]',
          status === 'cancelled' ? 'text-destructive dark:text-red-300' : status === 'waiting' ? 'text-secondary' : 'text-muted-foreground'
        )}
      >
        {label}
      </div>
    </div>
  );
}

function Box({ title, value, faded }: { title: string; value: string; faded?: boolean }) {
  return (
    <div className={cn('rounded border border-border bg-background px-2 py-1.5 text-center transition-opacity', faded && 'opacity-60')}>
      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{title}</div>
      <div className="font-mono text-[11px] text-foreground">{value}</div>
    </div>
  );
}

export default function MatchStepper({ lang = 'en' }: { lang?: Lang }) {
  const c = getContent(lang);
  const t = c.stepper;
  const [ruleId, setRuleId] = useState<StepperRule['id']>('copies');
  const [step, setStep] = useState(0);
  const [guesses, setGuesses] = useState<Partial<Record<StepperRule['id'], Guess>>>({});
  const [comparing, setComparing] = useState(false);
  const stageAnswer = useAnswers().match?.optionId;
  const yours = stageAnswer === 'city-lock' ? 'cityLock' : stageAnswer;

  const rule = t.rules.find((r) => r.id === ruleId)!;
  const frame = rule.frames[step];
  const last = step === rule.frames.length - 1;
  const guess = guesses[ruleId];
  const waitingForGuess = guess === undefined && step === 0;

  const choose = (id: StepperRule['id']) => {
    setRuleId(id);
    setStep(0);
  };

  return (
    <Card label={t.title}>
      <header className="border-b border-border bg-muted/40 px-4 py-2.5">
        <Kicker>{t.kicker}</Kicker>
        <h4 className="m-0 mt-0.5 text-sm font-bold text-primary">{t.title}</h4>
      </header>

      <div className="flex flex-col gap-3 p-3 sm:p-4">
        <p className="m-0 rounded-md bg-muted/50 px-3 py-2 text-[14px] leading-relaxed text-foreground">
          🌧️ {t.conditions}
          <span className="mt-1 block text-[12px] text-muted-foreground">{t.simplified}</span>
        </p>
        <fieldset className="m-0 border-0 p-0">
          <legend className="sr-only">{t.colRule}</legend>
          <div className="flex flex-wrap gap-1.5">
            {t.rules.map((r) => (
              <label
                key={r.id}
                className={cn(
                  'cursor-pointer rounded-md border px-2.5 py-1.5 font-mono text-xs transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-secondary',
                  r.id === ruleId ? 'border-secondary bg-secondary/15 text-secondary' : 'border-border bg-background text-muted-foreground hover:border-secondary'
                )}
              >
                <input type="radio" name="match-rule" className="sr-only" checked={r.id === ruleId} onChange={() => choose(r.id)} />
                {r.name}
                {r.id === yours && <span className="text-[10px] opacity-80"> · {t.yourPick}</span>}
                {guesses[r.id] && guesses[r.id] !== 'skipped' && <span aria-hidden> ✓</span>}
              </label>
            ))}
          </div>
          <p className="m-0 mt-2 text-[14px] leading-relaxed text-muted-foreground">{rule.summary}</p>
        </fieldset>

        {waitingForGuess ? (
          <div className="rounded-md border border-dashed border-secondary/60 bg-secondary/5 p-3">
            <p className="m-0 text-[14px] font-bold text-foreground">{t.predictQ}</p>
            <div className="mt-2 flex flex-col gap-1.5">
              {t.predictions.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setGuesses((g) => ({ ...g, [ruleId]: p.id }))}
                  className="rounded border border-border bg-background px-3 py-1.5 text-left text-[14px] text-foreground transition-colors hover:border-secondary"
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="mt-2">
              <SmallButton onClick={() => setGuesses((g) => ({ ...g, [ruleId]: 'skipped' }))}>{t.skip}</SmallButton>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2">
              <Phone who="Maya" status={frame.maya} label={t.phone[frame.maya]} />
              <Phone who="Sam" status={frame.sam} label={t.phone[frame.sam]} />
              <Box title={t.matcherA} value={frame.a} />
              <Box title={t.matcherB} value={frame.b} faded={frame.linkB === 'down'} />
              <span className="text-center font-mono text-[11px] leading-none text-muted-foreground" aria-hidden>
                ↓
              </span>
              <span
                className={cn('text-center font-mono text-[11px] leading-none', frame.linkB === 'down' ? 'text-destructive dark:text-red-300' : 'text-muted-foreground')}
                aria-hidden={frame.linkB === 'up'}
              >
                {frame.linkB === 'down' ? `✕ ${t.linkDown}` : '↓'}
              </span>
              <div className="col-span-2">
                <Box title={rule.centerLabel} value={frame.center} />
              </div>
            </div>

            <div aria-live="polite" className="rounded-md bg-muted/50 px-3 py-2">
              <p className="m-0 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                {step + 1} {t.stepOf} {rule.frames.length} · {frame.time}
              </p>
              <p className="m-0 mt-1 text-[14px] leading-relaxed text-foreground">{frame.note}</p>
              {last && (
                <p className="m-0 mt-2 text-[14px] font-bold leading-relaxed text-foreground">
                  {guess && guess !== 'skipped' && (
                    <span className={guess === rule.answer ? 'text-accent' : 'text-destructive dark:text-red-300'}>
                      {guess === rule.answer ? t.gotIt : t.notQuite}{' '}
                    </span>
                  )}
                  {rule.outcome}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SmallButton onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                {t.back}
              </SmallButton>
              <SmallButton tone="secondary" onClick={() => setStep((s) => Math.min(rule.frames.length - 1, s + 1))} disabled={last}>
                {t.next}
              </SmallButton>
              <SmallButton onClick={() => setStep(0)}>{t.restart}</SmallButton>
              <SmallButton onClick={() => setComparing((v) => !v)} aria-expanded={comparing}>
                {comparing ? t.hideCompare : t.compare}
              </SmallButton>
            </div>
          </>
        )}

        {comparing && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-border font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  <th className="py-1.5 pr-2 font-bold">{t.colRule}</th>
                  <th className="py-1.5 pr-2 font-bold">{t.colSam}</th>
                  <th className="py-1.5 font-bold">{t.colDouble}</th>
                </tr>
              </thead>
              <tbody>
                {t.rules.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 align-top">
                    <td className="py-1.5 pr-2 font-bold text-foreground">{r.name}</td>
                    <td className="py-1.5 pr-2 text-foreground">{t.predictions.find((p) => p.id === r.answer)!.label}</td>
                    <td className={cn('py-1.5 font-mono', r.doubleBooked ? 'text-destructive dark:text-red-300' : 'text-accent')}>{r.doubleBooked ? t.yes : t.no}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <details className="text-[13px] text-muted-foreground">
          <summary className="cursor-pointer font-mono text-xs">{t.transcript}</summary>
          {t.rules.map((r) => (
            <div key={r.id} className="mt-2">
              <p className="m-0 font-bold text-foreground">{r.name}</p>
              <ol className="m-0 mt-1 pl-5">
                {r.frames.map((f, i) => (
                  <li key={i}>
                    {f.time}: {f.note}
                  </li>
                ))}
              </ol>
              <p className="m-0 mt-1 text-foreground">{r.outcome}</p>
            </div>
          ))}
        </details>
      </div>
    </Card>
  );
}
