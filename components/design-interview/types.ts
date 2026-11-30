export type Lang = 'en' | 'es';

export type Attr = 'performance' | 'scalability' | 'availability' | 'reliability' | 'maintainability' | 'security';

export const ATTR_ORDER: Attr[] = ['performance', 'scalability', 'availability', 'reliability', 'maintainability', 'security'];

export type StageId = 'map' | 'request' | 'match' | 'ride' | 'pay' | 'receipt' | 'evolve';

/** What the reader's system looks like. Each stage option sets some of these. */
export type Flags = {
  db?: 'plain' | 'big';
  mapCache?: boolean;
  geoIndex?: boolean;
  apiFleet?: boolean;
  shardByRider?: boolean;
  cityPartition?: boolean;
  hotCells?: boolean;
  match?: 'copies' | 'cityLock' | 'claim';
  zones?: 'backup' | 'sameBuilding' | 'multi';
  pay?: 'button' | 'noRetry' | 'key';
  access?: 'random' | 'login' | 'check';
  pricing?: 'checklist' | 'forks' | 'module';
};

export interface Incident {
  /** Who posts it in the team chat, e.g. "#support · Leo". */
  from: string;
  /** A message that lands in the team chat during week one. */
  story: string;
  /** Diagnoses we accept. The first is the main one. */
  accept: Attr[];
  /** A plausible wrong pick to offer alongside. */
  distractor: Attr;
  why: string;
}

export interface StageOption {
  id: string;
  /** Text on the answer button. May contain {{term}} markup. */
  label: string;
  /** How the candidate says it in the chat. Plain text. */
  said: string;
  strong?: boolean;
  /** The interviewer's follow-up when the pick is weaker. */
  followUp?: string;
  /** What this pick costs. Even the strong pick has one. */
  cost: string;
  flags: Flags;
  incident: Incident;
  /** One line for the final replay of Maya's ride. */
  replay: string;
}

export interface Stage {
  id: StageId;
  time: string;
  attrs: Attr[];
  prompt: string;
  /** Extra line from the interviewer when the reader stuck with an earlier weak answer, keyed by that option id. */
  callbacks?: Record<string, string>;
  options: StageOption[];
}

export type Localized = { en: string; es: string };
