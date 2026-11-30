import type { Answer } from './store';
import { Flags, Stage, StageOption } from './types';

/**
 * committed: the reader chose the strong answer, or kept a weaker one.
 * tentative: the reader picked a weaker answer and has not revised or kept it yet.
 * skipped: no answer, so the system falls back to the strong answer as an example.
 */
export type PickStatus = 'committed' | 'tentative' | 'skipped';

export function effectivePick(
  stage: Stage,
  answers: Record<string, Answer | undefined>
): { option: StageOption; status: PickStatus } {
  const a = answers[stage.id];
  const picked = a && stage.options.find((o) => o.id === a.optionId);
  if (picked) return { option: picked, status: picked.strong || a.kept ? 'committed' : 'tentative' };
  return { option: stage.options.find((o) => o.strong)!, status: 'skipped' };
}

/** The system after the first `count` stages. */
export function flagsThrough(stages: Stage[], answers: Record<string, Answer | undefined>, count: number): Flags {
  const flags: Flags = {};
  stages.slice(0, count).forEach((s) => Object.assign(flags, effectivePick(s, answers).option.flags));
  return flags;
}

/** Ids of weaker answers the reader is living with (kept or never revised). */
export function weakChoices(stages: Stage[], answers: Record<string, Answer | undefined>, count: number): Set<string> {
  const ids = new Set<string>();
  stages.slice(0, count).forEach((s) => {
    const { option, status } = effectivePick(s, answers);
    if (status !== 'skipped' && !option.strong) ids.add(option.id);
  });
  return ids;
}
