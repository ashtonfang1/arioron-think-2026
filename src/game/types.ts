export type MeterKey = 'treasury' | 'legions' | 'faith' | 'renown';
export type Meters = Record<MeterKey, number>;

export type ActionId =
  | 'forgeAlliance'
  | 'seizeBorders'
  | 'raiseTaxes'
  | 'holdFeast'
  | 'fortify'
  | 'spies'
  | 'marriagePact'
  | 'declareWar'
  | 'negotiate'
  | 'betray'
  | 'honorPact'
  | 'showMercy';

export type TraitKey = 'greedy' | 'warmonger' | 'pious' | 'charming' | 'schemer' | 'honorable';

export interface ActionDef {
  id: ActionId;
  name: string;
  desc: string;
  effect: string;
}

/** One rival, as the player may edit it. Weights come from its trait. */
export interface RivalConfig {
  id: string;
  name: string;
  epithet: string;
  house: string;
  sigil: string;
  title: string;
  bio: string;
  color: string;
  trait: TraitKey;
  start: Meters;
}

/** The whole editable council: rules + rivals. */
export interface CouncilConfig {
  rounds: number;
  playerStart: Meters;
  rivals: RivalConfig[];
}

export interface LogEntry {
  round: number;
  actorId: string;
  text: string;
  tone: 'good' | 'bad' | 'neutral' | 'betrayal';
}

export interface GameState {
  round: number;
  maxRounds: number;
  player: Meters;
  rivals: Record<string, Meters>;
  trust: Record<string, number>;
  pact: Record<string, boolean>;
  pactLeft: Record<string, number>;
  /** How many times YOU broke faith. Rival betrayals never count against you. */
  playerBetrayals: number;
  eliminated: string[];
  log: LogEntry[];
  score: number;
  bluffCaught: number;
  phase: 'playing' | 'over';
  outcome?: string;
  outcomeTitle?: string;
}
