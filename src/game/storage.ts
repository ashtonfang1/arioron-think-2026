import type { CouncilConfig, GameState, LogEntry, Meters, RivalConfig, TraitKey } from './types';
import { DEFAULT_COUNCIL, TRAIT_KEYS } from './data';

const KEY = 'iron-council-config-v1';
const RUN_KEY = 'iron-council-run-v1';

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));
const clampInt = (v: number, lo: number, hi: number) => {
  const n = Number.isFinite(v) ? Math.round(v) : lo;
  return Math.max(lo, Math.min(hi, n));
};

function meters(raw: unknown, fallback: Meters): Meters {
  const o = (raw ?? {}) as Partial<Meters>;
  return {
    treasury: clamp(Number(o.treasury ?? fallback.treasury)),
    legions: clamp(Number(o.legions ?? fallback.legions)),
    faith: clamp(Number(o.faith ?? fallback.faith)),
    renown: clamp(Number(o.renown ?? fallback.renown)),
  };
}

function text(raw: unknown, fallback: string, max = 60): string {
  const s = typeof raw === 'string' ? raw.trim() : '';
  return (s || fallback).slice(0, max);
}

/** The first edition used bright house colours. Saved councils get the print inks. */
const LEGACY_COLORS: Record<string, string> = {
  '#e07a9a': '#9d3f55',
  '#e08a4c': '#7a4a2d',
  '#e8c34a': '#77601f',
  '#d97b5a': '#a34a2b',
  '#9a7bd8': '#5c4a7d',
  '#5aa7d8': '#2f566b',
};

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'NN';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function rival(raw: unknown, index: number): RivalConfig {
  const o = (raw ?? {}) as Partial<RivalConfig>;
  const trait = (TRAIT_KEYS as string[]).includes(String(o.trait)) ? (o.trait as TraitKey) : 'schemer';
  const name = text(o.name, `Rival ${index + 1}`, 40);
  const sigil = String(o.sigil ?? '').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  const color = String(o.color ?? '').toLowerCase();
  return {
    id: text(o.id, `rival-${index + 1}`, 40),
    name,
    epithet: text(o.epithet, 'the Unknown', 40),
    house: text(o.house, 'House Unknown', 40),
    sigil: sigil || initialsOf(name),
    title: text(o.title, 'Lord of Nowhere', 48),
    bio: text(o.bio, 'A new face at the council table.', 220),
    color: LEGACY_COLORS[color] ?? (/^#[0-9a-fA-F]{6}$/.test(color) ? color : '#6e6353'),
    trait,
    start: meters(o.start, { treasury: 45, legions: 35, faith: 40, renown: 40 }),
  };
}

/** Make any input safe to play: clamps numbers, fills names, keeps 2..8 rivals. */
export function normalizeConfig(raw: unknown): CouncilConfig {
  const o = (raw ?? {}) as Partial<CouncilConfig>;
  const list = Array.isArray(o.rivals) ? o.rivals.slice(0, 8) : [];
  const rivals = list.length ? list.map(rival) : DEFAULT_COUNCIL.rivals.map((r, i) => rival(r, i));
  // A council needs at least two voices: pad a one-rival file instead of throwing it away.
  if (rivals.length === 1) {
    rivals.push(rival({ ...DEFAULT_COUNCIL.rivals[1], id: 'second-rival' }, 1));
  }
  // ids must be unique
  const seen = new Set<string>();
  rivals.forEach((r, i) => {
    let id = r.id || `rival-${i + 1}`;
    while (seen.has(id)) id = `${id}-${i + 1}`;
    seen.add(id);
    r.id = id;
  });
  return {
    rounds: Math.max(4, Math.min(20, Math.round(Number(o.rounds ?? DEFAULT_COUNCIL.rounds)) || 10)),
    playerStart: meters(o.playerStart, DEFAULT_COUNCIL.playerStart),
    rivals,
  };
}

export function loadConfig(): CouncilConfig {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return normalizeConfig(DEFAULT_COUNCIL);
    return normalizeConfig(JSON.parse(raw));
  } catch {
    return normalizeConfig(DEFAULT_COUNCIL);
  }
}

export function saveConfig(config: CouncilConfig): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(config));
  } catch {
    /* storage can be blocked; the game still runs */
  }
}

export function resetConfig(): CouncilConfig {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  return normalizeConfig(DEFAULT_COUNCIL);
}

/** A live or finished game, with the council it was started with. */
export interface Run {
  id: string;
  config: CouncilConfig;
  state: GameState;
}

export function newRunId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return `run-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadRun(): Run | null {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    if (!raw) return null;
    return normalizeRun(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveRun(run: Run): void {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run));
  } catch {
    /* storage can be blocked; the run still works in this tab */
  }
}

/** Rebuild a safe run from storage. A broken save is dropped, never played. */
function normalizeRun(raw: unknown): Run | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Partial<Run>;
  const cfg = normalizeConfig(o.config);
  const s = o.state as Partial<GameState> | undefined;
  if (!s || typeof s !== 'object') return null;

  const rivals: Record<string, Meters> = {};
  const trust: Record<string, number> = {};
  const pact: Record<string, boolean> = {};
  const pactLeft: Record<string, number> = {};
  cfg.rivals.forEach((r) => {
    rivals[r.id] = meters(s.rivals?.[r.id], r.start);
    trust[r.id] = clampInt(Number(s.trust?.[r.id] ?? 0), -100, 100);
    pact[r.id] = Boolean(s.pact?.[r.id]);
    pactLeft[r.id] = clampInt(Number(s.pactLeft?.[r.id] ?? 0), 0, 10);
  });

  const round = clampInt(Number(s.round ?? 1), 1, cfg.rounds);
  const phase: GameState['phase'] = s.phase === 'over' ? 'over' : 'playing';
  const eliminated = Array.isArray(s.eliminated)
    ? s.eliminated.filter((id): id is string => typeof id === 'string' && cfg.rivals.some((r) => r.id === id))
    : [];
  const log: LogEntry[] = (Array.isArray(s.log) ? s.log : []).slice(-300).flatMap((entry) => {
    const e = entry as Partial<LogEntry> | null;
    if (!e || typeof e !== 'object' || typeof e.text !== 'string' || !e.text) return [];
    const tone: LogEntry['tone'] =
      e.tone === 'good' || e.tone === 'bad' || e.tone === 'betrayal' ? e.tone : 'neutral';
    return [{
      round: clampInt(Number(e.round ?? 1), 1, cfg.rounds),
      actorId: typeof e.actorId === 'string' ? e.actorId.slice(0, 40) : 'player',
      text: e.text.slice(0, 500),
      tone,
    }];
  });

  return {
    id: typeof o.id === 'string' && o.id ? o.id.slice(0, 64) : newRunId(),
    config: cfg,
    state: {
      round: phase === 'over' ? cfg.rounds : round,
      maxRounds: cfg.rounds,
      player: meters(s.player, cfg.playerStart),
      rivals,
      trust,
      pact,
      pactLeft,
      playerBetrayals: clampInt(Number(s.playerBetrayals ?? 0), 0, 999),
      eliminated,
      log,
      score: clampInt(Number(s.score ?? 0), -9999, 99999),
      bluffCaught: clampInt(Number(s.bluffCaught ?? 0), 0, 999),
      phase,
      outcome: typeof s.outcome === 'string' ? s.outcome.slice(0, 400) : undefined,
      outcomeTitle: typeof s.outcomeTitle === 'string'
        ? s.outcomeTitle.replace(/^[^A-Za-z0-9]+/, '').trim().slice(0, 160) || undefined
        : undefined,
    },
  };
}
