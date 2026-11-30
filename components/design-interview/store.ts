'use client';

import { useSyncExternalStore } from 'react';

/**
 * Shared interview state. The stage cards, quiz and replay are separate MDX
 * components, so they share the reader's answers through this tiny
 * module-level store instead of a provider wrapping the whole article.
 */
export type Answer = { optionId: string; kept: boolean };

type State = {
  answers: Record<string, Answer | undefined>;
  /** The open explanation: which glossary key, and which Term instance opened it. */
  term: { key: string; owner: string } | null;
};

let state: State = { answers: {}, term: null };
const listeners = new Set<() => void>();

function update(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

export function setAnswer(stageId: string, answer: Answer | undefined) {
  update({ answers: { ...state.answers, [stageId]: answer } });
}

export function openTerm(term: State['term']) {
  update({ term });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER: State = { answers: {}, term: null };

export function useInterviewState(): State {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER
  );
}

export function useAnswers() {
  return useInterviewState().answers;
}
