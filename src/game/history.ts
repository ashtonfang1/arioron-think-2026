import type { GameState } from './types';
import type { Run } from './storage';
import { TONE_MARKS } from './marks';

export interface RunRecord {
  id: string;
  /** ISO date of the last round. */
  date: string;
  score: number;
  rank: number;
  councilSize: number;
  rounds: number;
  betrayals: number;
  bluffsCaught: number;
  won: boolean;
  title: string;
  /** One mark per round, so a run has a shape at a glance. */
  journey: string;
}

const KEY = 'iron-council-history-v1';
const MAX = 20;

/** One mark per round: the worst thing that happened to you, if any. */
export function journeyOf(state: GameState): string {
  const marks: string[] = [];
  for (let round = 1; round <= state.maxRounds; round += 1) {
    const entries = state.log.filter((e) => e.round === round);
    if (!entries.length) {
      marks.push('·');
      continue;
    }
    const tone = entries.some((e) => e.tone === 'betrayal')
      ? 'betrayal'
      : entries.some((e) => e.tone === 'bad')
        ? 'bad'
        : entries.some((e) => e.tone === 'good')
          ? 'good'
          : 'neutral';
    marks.push(TONE_MARKS[tone]);
  }
  return marks.join('');
}

export function recordFromRun(run: Run, rank: number, won: boolean): RunRecord {
  return {
    id: run.id,
    date: new Date().toISOString(),
    score: run.state.score,
    rank,
    councilSize: run.config.rivals.length + 1,
    rounds: run.state.maxRounds,
    betrayals: run.state.playerBetrayals,
    bluffsCaught: run.state.bluffCaught,
    won,
    title: (run.state.outcomeTitle ?? 'The council has decided').replace(/^[^A-Za-z0-9]+/, ''),
    journey: journeyOf(run.state),
  };
}

export function loadHistory(): RunRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((item) => {
      const r = item as Partial<RunRecord> | null;
      if (!r || typeof r !== 'object' || typeof r.id !== 'string') return [];
      const num = (v: unknown, lo: number, hi: number, fallback = 0) => {
        const n = Number(v);
        return Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : fallback;
      };
      return [{
        id: r.id.slice(0, 64),
        date: typeof r.date === 'string' ? r.date.slice(0, 40) : '',
        score: num(r.score, -9999, 99999),
        rank: num(r.rank, 1, 20, 1),
        councilSize: num(r.councilSize, 2, 20, 2),
        rounds: num(r.rounds, 1, 100, 10),
        betrayals: num(r.betrayals, 0, 999),
        bluffsCaught: num(r.bluffsCaught, 0, 999),
        won: Boolean(r.won),
        title: typeof r.title === 'string' ? r.title.slice(0, 160) : 'The council decided',
        // Emoji are two UTF-16 units each. Cut by code point, never mid-symbol.
        journey: typeof r.journey === 'string' ? Array.from(r.journey).slice(0, 40).join('') : '',
      }];
    }).slice(0, MAX);
  } catch {
    return [];
  }
}

/** Add a finished run once. The same run id never counts twice. */
export function addRecord(record: RunRecord): RunRecord[] {
  const next = [record, ...loadHistory().filter((r) => r.id !== record.id)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage can be blocked; the board still works */
  }
  return next;
}

export function bestRecord(records: RunRecord[]): RunRecord | null {
  return records.reduce<RunRecord | null>((best, r) => (!best || r.score > best.score ? r : best), null);
}
