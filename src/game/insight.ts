import type { ActionId, CouncilConfig, GameState, Meters, MeterKey, RivalConfig, TraitKey } from './types';
import { ACTIONS, TRAITS } from './data';
import { bluffCatchChance, meterTotal, rivalActionWeights, spyCatchChance } from './engine';

export const METER_KEYS: MeterKey[] = ['treasury', 'legions', 'faith', 'renown'];

/** A short, exact reference for each action. Used on the board and the codex. */
export interface ActionFacts {
  needsTarget: boolean;
  player: Partial<Meters>;
  target?: Partial<Meters>;
  trust?: number;
  pact?: string;
  risk?: string;
}

export const ACTION_FACTS: Record<ActionId, ActionFacts> = {
  forgeAlliance: {
    needsTarget: true, player: { renown: 6, faith: 2 }, trust: 22, pact: 'pact for 3 rounds',
  },
  marriagePact: {
    needsTarget: true, player: { treasury: -6, renown: 8, faith: 5 }, trust: 35, pact: 'pact for 4 rounds',
  },
  seizeBorders: {
    needsTarget: true, player: { legions: 10, treasury: 6, faith: -4 }, target: { legions: -8, treasury: -4 }, trust: -18,
  },
  raiseTaxes: {
    needsTarget: false, player: { treasury: 14, faith: -6, renown: -4 },
  },
  holdFeast: {
    needsTarget: false, player: { treasury: -10, renown: 10, faith: 6 },
  },
  fortify: {
    needsTarget: false, player: { treasury: -8, legions: 8, faith: 4 },
  },
  spies: {
    needsTarget: false, player: { renown: 5, treasury: 3 },
    risk: 'catch: −6 faith, −3 renown, −14 trust',
  },
  declareWar: {
    needsTarget: true,
    player: { faith: -8, renown: -6, legions: -6 },
    target: { legions: -15, treasury: -12, renown: -10 },
    trust: -35,
    risk: 'lose: −8 treasury, −8 renown, −25 trust',
  },
  negotiate: {
    needsTarget: true, player: { treasury: -3, renown: 4 }, trust: 12,
    risk: 'bluff caught: −6 renown, −4 faith, −8 trust in total',
  },
  betray: {
    needsTarget: true, player: { treasury: 16, legions: 5, faith: -10, renown: -12 },
    target: { treasury: -14, renown: -6 }, trust: -28,
    risk: 'under a pact: −45 trust instead of −28',
  },
  honorPact: {
    needsTarget: true, player: { treasury: -7, faith: 7, renown: 5 }, trust: 18, pact: 'starts a pact for 2 rounds if none',
  },
  showMercy: {
    needsTarget: false, player: { treasury: -5, faith: 10, renown: 8 }, target: { renown: 4 }, trust: 15,
  },
};

/** Which actions need a rival. Derived from the same facts the UI shows. */
export const TARGETED: ReadonlySet<ActionId> = new Set(
  (Object.keys(ACTION_FACTS) as ActionId[]).filter((id) => ACTION_FACTS[id].needsTarget),
);

export function meterDelta(before: Meters, after: Meters): Partial<Meters> {
  const out: Partial<Meters> = {};
  METER_KEYS.forEach((k) => {
    const d = Math.round(after[k] - before[k]);
    if (d !== 0) out[k] = d;
  });
  return out;
}

export interface PreviewBranch {
  key: string;
  label: string;
  /** 0..1. Shown as a percentage. */
  chance: number;
  player: Partial<Meters>;
  target?: Partial<Meters>;
  trust: number;
  note: string;
}

export interface ActionPreview {
  action: ActionId;
  name: string;
  needsTarget: boolean;
  targetName: string | null;
  /** Guaranteed change. Empty when the whole outcome is a coin toss. */
  player: Partial<Meters>;
  target: Partial<Meters>;
  trust: number;
  trustAfter: number;
  pact: 'none' | 'form' | 'break';
  pactRounds?: number;
  branches: PreviewBranch[];
  war?: { mine: number; theirs: number; likelyWin: boolean };
  randomTarget: boolean;
  warnings: string[];
}

function add(...parts: (Partial<Meters> | undefined)[]): Partial<Meters> {
  const out: Partial<Meters> = {};
  METER_KEYS.forEach((k) => {
    const sum = parts.reduce((s, p) => s + (p?.[k] ?? 0), 0);
    if (sum !== 0) out[k] = sum;
  });
  return out;
}

/**
 * What the chosen action is likely to do, in exact numbers.
 * Only the guaranteed part is shown as fact; random branches are shown as risk with a chance.
 */
export function previewAction(
  state: GameState,
  action: ActionId,
  targetId: string | null,
  config: CouncilConfig,
): ActionPreview {
  const def = ACTIONS.find((a) => a.id === action);
  const target: RivalConfig | null = targetId ? config.rivals.find((r) => r.id === targetId) ?? null : null;
  const base: ActionPreview = {
    action,
    name: def?.name ?? action,
    needsTarget: TARGETED.has(action),
    targetName: target?.name ?? null,
    player: {},
    target: {},
    trust: 0,
    trustAfter: target ? state.trust[target.id] ?? 0 : 0,
    pact: 'none',
    branches: [],
    randomTarget: false,
    warnings: [],
  };
  const facts = ACTION_FACTS[action];

  switch (action) {
    case 'forgeAlliance':
    case 'marriagePact': {
      base.player = facts.player;
      base.trust = facts.trust ?? 0;
      base.pact = target ? 'form' : 'none';
      base.pactRounds = action === 'marriagePact' ? 4 : 3;
      break;
    }
    case 'honorPact': {
      base.player = facts.player;
      base.trust = facts.trust ?? 0;
      if (target && !state.pact[target.id]) {
        base.pact = 'form';
        base.pactRounds = 2;
      }
      break;
    }
    case 'showMercy': {
      base.player = facts.player;
      if (target) base.trust = facts.trust ?? 0;
      if (target) base.target = facts.target ?? {};
      break;
    }
    case 'seizeBorders':
    case 'betray': {
      base.player = facts.player;
      base.target = facts.target ?? {};
      base.trust = facts.trust ?? 0;
      if (action === 'betray' && target) {
        const hadPact = Boolean(state.pact[target.id]);
        base.trust = hadPact ? -45 : -28;
        base.pact = hadPact ? 'break' : 'none';
        if (hadPact) base.warnings.push('You have a pact with them. Breaking it costs 17 more trust than a normal betrayal.');
      }
      break;
    }
    case 'raiseTaxes':
    case 'holdFeast':
    case 'fortify': {
      base.player = facts.player;
      break;
    }
    case 'spies': {
      // With no rival, the base gain is the whole action. With a rival, the two
      // branches below are complete totals, so the board never hides the gain.
      base.player = facts.player;
      if (!target) {
        base.randomTarget = true;
        base.warnings.push('No rival chosen, so the spies will pick a court at random.');
      } else {
        const p = spyCatchChance(target.trait);
        base.branches = [
          {
            key: 'clean',
            label: 'Spies slip in unseen',
            chance: 1 - p,
            player: facts.player,
            trust: 0,
            note: 'Their secrets are yours. No one is the wiser.',
          },
          {
            key: 'caught',
            label: 'Spies caught',
            chance: p,
            player: add(facts.player, { faith: -6, renown: -3 }),
            trust: -14,
            note: `${target.name} catches your spies. The court calls it a scandal.`,
          },
        ];
        base.warnings.push(`Their trait makes a catch ${Math.round(p * 100)}% likely.`);
      }
      break;
    }
    case 'negotiate': {
      if (!target) break;
      const trust = state.trust[target.id] ?? 0;
      if (trust + 12 > 10) {
        base.player = { treasury: -3, renown: 4 };
        base.target = { treasury: -3, renown: 3 };
        base.trust = 12;
      } else {
        const p = bluffCatchChance(target.trait);
        base.branches = [
          {
            key: 'clean',
            label: 'Deal holds',
            chance: 1 - p,
            player: { treasury: 3, renown: 4 },
            target: { treasury: -5 },
            trust: 20,
            note: `They believe you. Their gold quietly becomes yours.`,
          },
          {
            key: 'caught',
            label: 'Bluff caught',
            chance: p,
            player: { treasury: -3, renown: -2, faith: -4 },
            trust: -8,
            note: `${target.name} sees through the smile. You lose face in open court.`,
          },
        ];
      }
      break;
    }
    case 'declareWar': {
      if (!target) break;
      const rival = state.rivals[target.id];
      const mine = state.player.legions + state.player.treasury * 0.4;
      const theirs = rival.legions + rival.treasury * 0.4;
      base.war = { mine: Math.round(mine), theirs: Math.round(theirs), likelyWin: mine >= theirs };
      base.trust = mine >= theirs ? -35 : -25;
      if (mine >= theirs) {
        base.player = add(facts.player, { treasury: 12, renown: 8, legions: 4 });
        base.target = facts.target ?? {};
        // What the engine checks: the rival's total after losing legions, gold and renown.
        const after = Math.max(0, rival.legions - 15) + Math.max(0, rival.treasury - 12)
          + rival.faith + Math.max(0, rival.renown - 10);
        if (after < 45) base.warnings.push(`This would break ${target.name}. They leave the council.`);
        else base.warnings.push('You have the stronger host. The odds are in your favour.');
      } else {
        base.player = add(facts.player, { treasury: -8, renown: -8 });
        base.target = { renown: 6, legions: 4 };
        base.warnings.push('Their host is stronger. A war now is likely to fail.');
      }
      break;
    }
    default:
      break;
  }

  base.trustAfter = base.branches.length
    ? base.trustAfter
    : Math.max(-100, Math.min(100, Math.round(base.trustAfter + base.trust)));

  return base;
}

/** A clear read on what a rival will probably do next, and why. */
export interface RivalRead {
  action: ActionId;
  name: string;
  chance: number;
  secondName: string;
  secondChance: number;
  reason: string;
  pactRisk: string;
  agenda: string;
}

export function rivalRead(rivalId: string, state: GameState, config: CouncilConfig): RivalRead | null {
  const rival = config.rivals.find((r) => r.id === rivalId);
  if (!rival || !state.rivals[rivalId]) return null;
  const weights = rivalActionWeights(rivalId, state, config);
  const entries = Object.entries(weights)
    .filter(([, w]) => (w as number) > 0)
    .sort((a, b) => (b[1] as number) - (a[1] as number)) as [ActionId, number][];
  if (!entries.length) return null;
  const total = entries.reduce((s, [, w]) => s + w, 0);
  const [topId, topW] = entries[0];
  const [secondId, secondW] = entries[1] ?? ['negotiate', 0];
  const nameOf = (id: ActionId) => ACTIONS.find((a) => a.id === id)?.name ?? id;
  const trust = state.trust[rivalId] ?? 0;
  const reasons: string[] = [TRAITS[rival.trait].desc];
  if (state.pact[rivalId]) reasons.push(`Your pact has ${state.pactLeft[rivalId]} round${state.pactLeft[rivalId] === 1 ? '' : 's'} left.`);
  if (trust <= -30) reasons.push('They are hostile to you.');
  else if (trust >= 30) reasons.push('They trust you.');
  if (state.rivals[rivalId].treasury < 20) reasons.push('Their treasury is thin.');

  return {
    action: topId,
    name: nameOf(topId),
    chance: Math.round((topW / total) * 100),
    secondName: nameOf(secondId),
    secondChance: Math.round((secondW / total) * 100),
    reason: reasons.map((r) => /[.!?]$/.test(r) ? r : `${r}.`).join(' '),
    pactRisk: PACT_RISK[rival.trait],
    agenda: TRAIT_AGENDA[rival.trait],
  };
}

export const TRAIT_AGENDA: Record<TraitKey, string> = {
  charming: 'Wants the court to love them. Prefers feasts, marriages and soft words.',
  warmonger: 'Wants land and fear. Respects strength, and nothing else.',
  greedy: 'Wants gold and leverage. Every friendship has a price.',
  pious: 'Wants a merciful realm. Judges cruelty, rewards faith.',
  schemer: 'Wants information and advantage. Smiles while counting your guards.',
  honorable: 'Wants a realm of kept promises. Never forgives a broken pact.',
};

export const PACT_RISK: Record<TraitKey, string> = {
  charming: 'Keeps a pact while it is popular. Can still break it for a better match.',
  warmonger: 'Breaks a pact the moment war looks cheaper than peace.',
  greedy: 'Breaks a pact when the price is right. Assume it has a price.',
  pious: 'Almost never breaks a pact. Mercy and faith are the point.',
  schemer: 'Very likely to break a pact. Expect the knife before the toast.',
  honorable: 'Never breaks a pact. Their word is the whole character.',
};

/** Trust bands, shared by the board and the codex. */
export const TRUST_BANDS: { min: number; range: string; label: string; hint: string }[] = [
  { min: 60, range: '60 to 100', label: 'Devoted', hint: 'Will refuse most plots against you.' },
  { min: 30, range: '30 to 59', label: 'Friendly', hint: 'Deals are safe; alliances last.' },
  { min: 0, range: '0 to 29', label: 'Cautious', hint: 'Watches you. Still open to trade.' },
  { min: -30, range: '−30 to −1', label: 'Wary', hint: 'May seize your borders.' },
  { min: -60, range: '−60 to −31', label: 'Hostile', hint: 'War and betrayal are likely.' },
  { min: -101, range: 'below −60', label: 'Bitter enemy', hint: 'Will act against you whenever it can.' },
];

export function bandFor(trust: number): string {
  return TRUST_BANDS.find((b) => trust >= b.min)?.label ?? 'Cautious';
}
