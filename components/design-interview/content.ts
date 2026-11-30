import { Attr, Lang, Stage, StageId } from './types';
import en from './content.en';
import es from './content.es';

export interface Note {
  id: string;
  text: string;
  pile: 'does' | 'well';
  /** For "how well" notes, the quality attribute it previews. */
  attr?: Attr;
  /** A note that honestly belongs in both piles. */
  either?: boolean;
  why?: string;
}

export type PhoneStatus = 'idle' | 'carlos' | 'dana' | 'waiting' | 'cancelled';

export interface StepperFrame {
  time: string;
  a: string;
  b: string;
  center: string;
  linkB: 'up' | 'down';
  maya: PhoneStatus;
  sam: PhoneStatus;
  note: string;
}

export interface StepperRule {
  id: 'copies' | 'cityLock' | 'claim';
  name: string;
  summary: string;
  centerLabel: string;
  frames: StepperFrame[];
  answer: 'promised' | 'line' | 'brief';
  outcome: string;
  doubleBooked: boolean;
}

export interface Content {
  attrs: Record<Attr, string>;
  steps: Record<StageId, string>;
  ui: {
    stage: string;
    you: string;
    interviewer: string;
    yourAnswer: string;
    revise: string;
    keep: string;
    change: string;
    strongReply: string;
    keptReply: string;
    bill: string;
    system: string;
    systemLabel: string;
    newBox: string;
    ride: string;
    hidden: string;
  };
  requirements: {
    kicker: string;
    opener: string;
    starts: { id: string; label: string; reply: string; best?: boolean }[];
    sortPrompt: string;
    does: string;
    well: string;
    check: string;
    reset: string;
    notes: Note[];
    right: string;
    wrong: string;
    either: string;
    wrap: string;
    starter: string;
  };
  stepper: {
    kicker: string;
    title: string;
    conditions: string;
    simplified: string;
    yourPick: string;
    rules: StepperRule[];
    predictQ: string;
    predictions: { id: StepperRule['answer']; label: string }[];
    skip: string;
    back: string;
    next: string;
    restart: string;
    compare: string;
    hideCompare: string;
    colRule: string;
    colSam: string;
    colDouble: string;
    yes: string;
    no: string;
    gotIt: string;
    notQuite: string;
    phone: Record<PhoneStatus, string>;
    matcherA: string;
    matcherB: string;
    linkDown: string;
    stepOf: string;
    transcript: string;
  };
  weekOne: {
    kicker: string;
    intro: string;
    unsure: string;
    unsureTitle: string;
    right: string;
    wrong: string;
    from: string;
    again: string;
    strongNote: string;
    keptNote: string;
    tentativeNote: string;
    skippedNote: string;
  };
  replay: {
    kicker: string;
    intro: string;
    play: string;
    again: string;
    showAll: string;
    clean: string;
    risky: string;
    skipped: string;
    skippedLine: string;
    summary: (clean: number, risky: number, skipped: number) => string;
    closing: string;
  };
  stages: Stage[];
}

export function getContent(lang: Lang): Content {
  return lang === 'es' ? es : en;
}
