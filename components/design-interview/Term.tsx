'use client';

import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';
import { lookup } from './glossary';
import { openTerm, useInterviewState } from './store';
import { Lang } from './types';

const CLOSE: Record<Lang, string> = { en: 'Close', es: 'Cerrar' };
const PLAIN: Record<Lang, string> = { en: 'In plain words', es: 'En palabras simples' };

/** The one explanation sheet. Rendered once by whichever Term is open. */
function Sheet({ k, lang, onClose }: { k: string; lang: Lang; onClose: () => void }) {
  const entry = lookup(lang, k);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!entry) return null;
  return createPortal(
    <div
      role="dialog"
      aria-label={entry.term}
      className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-6 sm:left-1/2 sm:right-auto sm:w-[28rem] sm:-translate-x-1/2 sm:px-0"
    >
      <div className="rounded-lg border border-secondary/60 bg-card p-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="m-0 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-secondary">{PLAIN[lang]}</p>
            <p className="m-0 mt-0.5 text-base font-bold text-primary">{entry.term}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded border border-border px-2 py-1 font-mono text-xs text-muted-foreground hover:border-secondary hover:text-secondary"
          >
            ✕ <span className="sr-only">{CLOSE[lang]}</span>
          </button>
        </div>
        <p className="m-0 mt-2 text-[15px] leading-relaxed text-foreground">{entry.plain}</p>
      </div>
    </div>,
    document.body
  );
}

/** A tappable technical word. Tap it for a plain-language explanation. */
export function Term({ k, lang = 'en', children }: { k: string; lang?: Lang; children?: React.ReactNode }) {
  const { term } = useInterviewState();
  const entry = lookup(lang, k);
  const id = useId();
  // Only the Term that was tapped shows the sheet, so repeated words never stack two sheets.
  const open = term?.owner === id;

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => openTerm(open ? null : { key: k, owner: id })}
        className={cn(
          'inline cursor-help rounded-sm border-0 bg-transparent p-0 text-inherit underline decoration-secondary decoration-dotted decoration-2 underline-offset-[3px] hover:text-secondary',
          open && 'bg-secondary/15 text-secondary'
        )}
      >
        {children ?? entry?.term ?? k}
      </button>
      {open && <Sheet k={k} lang={lang} onClose={() => openTerm(null)} />}
    </>
  );
}

/**
 * Renders text with {{key}} or {{key|shown words}} markup as tappable Terms.
 * With `inert`, terms are only underlined (for use inside another button).
 */
export function Rich({ text, lang, inert = false }: { text: string; lang: Lang; inert?: boolean }) {
  const parts = text.split(/(\{\{[^}]+\}\})/g);
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\{\{([^|}]+)(?:\|([^}]+))?\}\}$/);
        if (!m) return <React.Fragment key={i}>{part}</React.Fragment>;
        if (inert) {
          return (
            <span key={i} className="underline decoration-secondary/70 decoration-dotted decoration-2 underline-offset-[3px]">
              {m[2] ?? lookup(lang, m[1])?.term ?? m[1]}
            </span>
          );
        }
        return (
          <Term key={i} k={m[1]} lang={lang}>
            {m[2]}
          </Term>
        );
      })}
    </>
  );
}

/** Unique glossary keys used in some texts, in order of appearance. */
export function termKeys(texts: string[]): string[] {
  const keys: string[] = [];
  texts.forEach((t) => {
    for (const m of t.matchAll(/\{\{([^|}]+)(?:\|[^}]+)?\}\}/g)) if (!keys.includes(m[1])) keys.push(m[1]);
  });
  return keys;
}

const WORDS: Record<Lang, string> = { en: 'Words in these answers:', es: 'Palabras en estas respuestas:' };

/** A row of tappable explanations for the words used inside answer buttons. */
export function TermChips({ texts, lang }: { texts: string[]; lang: Lang }) {
  const keys = termKeys(texts);
  if (!keys.length) return null;
  return (
    <p className="m-0 text-[13px] leading-relaxed text-muted-foreground">
      {WORDS[lang]}{' '}
      {keys.map((k, i) => (
        <React.Fragment key={k}>
          {i > 0 && ' · '}
          <Term k={k} lang={lang} />
        </React.Fragment>
      ))}
    </p>
  );
}

/** Strips {{term}} markup for places that need plain text (aria labels, the chat echo). */
export function plain(text: string, lang: Lang = 'en'): string {
  return text.replace(/\{\{([^|}]+)(?:\|([^}]+))?\}\}/g, (_, k, shown) => shown ?? lookup(lang, k)?.term ?? k);
}
