import type { CouncilConfig, GameState, Meters, ActionId, MeterKey, TraitKey } from './types';
import { BLUFF_LINES, TRAITS } from './data';

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(v)));

export function applyMeters(m: Meters, delta: Partial<Meters>): Meters {
  const out = { ...m };
  (Object.keys(delta) as MeterKey[]).forEach((k) => {
    out[k] = clamp(out[k] + (delta[k] ?? 0));
  });
  return out;
}

export function meterTotal(m: Meters): number {
  return m.treasury + m.legions + m.faith + m.renown;
}

/** Chance a spy is caught in a rival's court. Shared with the board preview. */
export function spyCatchChance(trait: TraitKey): number {
  if (trait === 'schemer') return 0.45;
  if (trait === 'honorable') return 0.35;
  return 0.22;
}

/** Chance a rival sees through a bluff. Shared with the board preview. */
export function bluffCatchChance(trait: TraitKey): number {
  if (trait === 'schemer') return 0.55;
  if (trait === 'honorable') return 0.5;
  return 0.3;
}

// Weighted random pick over a rival's trait weights, adjusted by the game state.
// The player can read these weights too: that is what the "leaning" hints use.
export function rivalActionWeights(
  rivalId: string,
  state: GameState,
  config: CouncilConfig,
): Partial<Record<ActionId, number>> {
  const def = config.rivals.find((r) => r.id === rivalId);
  if (!def || !state.rivals[rivalId]) return {};
  const m = state.rivals[rivalId];
  const trust = state.trust[rivalId];
  const weights: Partial<Record<ActionId, number>> = { ...TRAITS[def.trait].weights };

  if (m.treasury < 20) weights.raiseTaxes = (weights.raiseTaxes ?? 0) + 5;
  if (m.legions < 20) weights.fortify = (weights.fortify ?? 0) + 4;
  if (state.pact[rivalId]) {
    weights.honorPact = (weights.honorPact ?? 0) + 5;
    weights.betray = (weights.betray ?? 0) + (def.trait === 'schemer' ? 7 : def.trait === 'greedy' ? 3 : 0);
    weights.declareWar = (weights.declareWar ?? 0) + (def.trait === 'warmonger' ? 4 : 0);
  }
  if (trust < -40) {
    weights.declareWar = (weights.declareWar ?? 0) + 4;
    weights.seizeBorders = (weights.seizeBorders ?? 0) + 3;
  }
  if (trust > 40) {
    weights.negotiate = (weights.negotiate ?? 0) + 3;
    weights.honorPact = (weights.honorPact ?? 0) + 3;
  }
  const playerPow = meterTotal(state.player);
  if (playerPow < 120 && (def.trait === 'warmonger' || def.trait === 'schemer' || def.trait === 'greedy')) {
    weights.seizeBorders = (weights.seizeBorders ?? 0) + 3;
    weights.betray = (weights.betray ?? 0) + 2;
  }

  return weights;
}

export function pickRivalAction(rivalId: string, state: GameState, config: CouncilConfig): ActionId {
  const weights = rivalActionWeights(rivalId, state, config);
  const entries = Object.entries(weights).filter(([, w]) => (w as number) > 0) as [ActionId, number][];
  if (!entries.length) return 'negotiate';
  const sum = entries.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * sum;
  for (const [id, w] of entries) {
    r -= w;
    if (r <= 0) return id;
  }
  return entries[entries.length - 1][0];
}

export function newGame(config: CouncilConfig): GameState {
  const rivals: Record<string, Meters> = {};
  const trust: Record<string, number> = {};
  const pact: Record<string, boolean> = {};
  const pactLeft: Record<string, number> = {};
  config.rivals.forEach((r) => {
    rivals[r.id] = { ...r.start };
    trust[r.id] = 0;
    pact[r.id] = false;
    pactLeft[r.id] = 0;
  });
  return {
    round: 1,
    maxRounds: config.rounds,
    player: { ...config.playerStart },
    rivals,
    trust,
    pact,
    pactLeft,
    playerBetrayals: 0,
    eliminated: [],
    log: [],
    score: 0,
    bluffCaught: 0,
    phase: 'playing',
  };
}

const ACTION_LINES: Partial<Record<ActionId, string>> = {
  raiseTaxes: '{name} raises taxes. The treasury swells; the smallfolk do not cheer.',
  holdFeast: '{name} holds a great feast. The realm eats, drinks, and remembers.',
  seizeBorders: '{name} seizes disputed borderlands. Banners change at dawn.',
  fortify: '{name} fortifies the castles. Stone rises across the realm.',
  spies: '{name} sends spies into every court. Letters are read before they arrive.',
  marriagePact: '{name} arranges a marriage pact. Bells ring; knives stay sheathed — for now.',
  declareWar: '{name} declares war! Drums beat from every tower.',
  negotiate: '{name} opens negotiations. Ink flows before blood does.',
  forgeAlliance: '{name} forges a public alliance. Ravens carry the news everywhere.',
  honorPact: '{name} honors the pact and sends aid. Loyalty, publicly performed.',
  showMercy: '{name} shows mercy. The realm takes note.',
};

type LogEntry = GameState['log'][number];

function clampTrust(v: number) {
  return Math.max(-100, Math.min(100, Math.round(v)));
}

// meter delta when a rival takes an action on its own behalf
function rivalDelta(action: ActionId): Partial<Meters> {
  switch (action) {
    case 'raiseTaxes': return { treasury: 14, faith: -4, renown: -3 };
    case 'holdFeast': return { treasury: -9, renown: 10, faith: 5 };
    case 'seizeBorders': return { legions: 9, treasury: 5, renown: -3 };
    case 'fortify': return { treasury: -7, legions: 8, faith: 3 };
    case 'spies': return { renown: 6, treasury: 2 };
    case 'marriagePact': return { renown: 8, faith: 4, treasury: -5 };
    case 'declareWar': return { legions: -5, treasury: 3, renown: 6, faith: -5 };
    case 'negotiate': return { renown: 4, treasury: -2 };
    case 'forgeAlliance': return { renown: 6, faith: 2 };
    case 'honorPact': return { treasury: -6, faith: 6, renown: 4 };
    case 'showMercy': return { faith: 9, renown: 6, treasury: -4 };
    case 'betray': return { treasury: 14, legions: 4, faith: -8, renown: -10 };
    default: return {};
  }
}

export interface ResolveResult {
  state: GameState;
  lines: LogEntry[];
}

export function resolveRound(
  prev: GameState,
  playerAction: ActionId,
  targetId: string | null,
  config: CouncilConfig,
): ResolveResult {
  const state: GameState = {
    ...prev,
    player: { ...prev.player },
    rivals: Object.fromEntries(Object.entries(prev.rivals).map(([k, v]) => [k, { ...v }])),
    trust: { ...prev.trust },
    pact: { ...prev.pact },
    pactLeft: { ...prev.pactLeft },
    playerBetrayals: prev.playerBetrayals,
    eliminated: [...prev.eliminated],
    log: [...prev.log],
  };
  const lines: LogEntry[] = [];
  const addLine = (actorId: string, text: string, tone: LogEntry['tone']) => {
    const e: LogEntry = { round: state.round, actorId, text, tone };
    lines.push(e);
    state.log.push(e);
  };

  const rivalById = (id: string) => config.rivals.find((r) => r.id === id);
  const target = targetId ? rivalById(targetId) : null;
  const bumpTrust = (id: string, d: number) => { state.trust[id] = clampTrust(state.trust[id] + d); };
  const applyToRival = (id: string, delta: Partial<Meters>) => { state.rivals[id] = applyMeters(state.rivals[id], delta); };

  // --- 1. Player action ---
  switch (playerAction) {
    case 'forgeAlliance': {
      if (!target) break;
      state.player = applyMeters(state.player, { renown: 6, faith: 2 });
      state.pact[target.id] = true;
      state.pactLeft[target.id] = 3;
      bumpTrust(target.id, 22);
      addLine('player', `You forge an alliance with ${target.name}. The realm notices.`, 'good');
      break;
    }
    case 'marriagePact': {
      if (!target) break;
      state.player = applyMeters(state.player, { treasury: -6, renown: 8, faith: 5 });
      state.pact[target.id] = true;
      state.pactLeft[target.id] = 4;
      bumpTrust(target.id, 35);
      addLine('player', `You seal a marriage pact with ${target.name}. Bells ring across the realm.`, 'good');
      break;
    }
    case 'seizeBorders': {
      state.player = applyMeters(state.player, { legions: 10, treasury: 6, faith: -4 });
      if (target) {
        applyToRival(target.id, { legions: -8, treasury: -4 });
        bumpTrust(target.id, -18);
        addLine('player', `You seize ${target.name}'s borderlands. Drums of grievance beat in their hall.`, 'bad');
      } else {
        addLine('player', 'You seize disputed borderlands. Unclaimed land, claimed by you.', 'neutral');
      }
      break;
    }
    case 'raiseTaxes':
      state.player = applyMeters(state.player, { treasury: 14, faith: -6, renown: -4 });
      addLine('player', 'You raise taxes. The treasury fills; sermons grow pointed.', 'neutral');
      break;
    case 'holdFeast':
      state.player = applyMeters(state.player, { treasury: -10, renown: 10, faith: 6 });
      addLine('player', 'You hold a great feast. The realm eats and remembers your name.', 'good');
      break;
    case 'fortify':
      state.player = applyMeters(state.player, { treasury: -8, legions: 8, faith: 4 });
      addLine('player', 'You fortify the castles. Stone by stone, safety by safety.', 'neutral');
      break;
    case 'spies': {
      state.player = applyMeters(state.player, { renown: 5, treasury: 3 });
      const t = target ?? config.rivals[Math.floor(Math.random() * config.rivals.length)];
      const catchChance = spyCatchChance(t.trait);
      if (Math.random() < catchChance) {
        state.player = applyMeters(state.player, { faith: -6, renown: -3 });
        bumpTrust(t.id, -14);
        addLine('player', `Your spies are caught in ${t.name}'s court! A scandal — and a warning.`, 'bad');
      } else {
        addLine('player', `Your spies slip through ${t.name}'s court unseen. Their secrets are now yours.`, 'good');
      }
      break;
    }
    case 'declareWar': {
      if (!target) break;
      const myPow = state.player.legions + state.player.treasury * 0.4;
      const foePow = state.rivals[target.id].legions + state.rivals[target.id].treasury * 0.4;
      state.player = applyMeters(state.player, { faith: -8, renown: -6, legions: -6 });
      if (myPow >= foePow) {
        applyToRival(target.id, { legions: -15, treasury: -12, renown: -10 });
        state.player = applyMeters(state.player, { treasury: 12, renown: 8, legions: 4 });
        bumpTrust(target.id, -35);
        addLine('player', `You declare war on ${target.name} — and WIN. Their keeps fly your banner.`, 'good');
        if (meterTotal(state.rivals[target.id]) < 45 && !state.eliminated.includes(target.id)) {
          state.eliminated.push(target.id);
          addLine(target.id, `${target.name} is broken and withdraws from the council!`, 'bad');
        }
      } else {
        applyToRival(target.id, { renown: 6, legions: 4 });
        state.player = applyMeters(state.player, { treasury: -8, renown: -8 });
        bumpTrust(target.id, -25);
        addLine('player', `You declare war on ${target.name} — and LOSE. Their banners rise over your lost keeps.`, 'bad');
      }
      break;
    }
    case 'negotiate': {
      if (!target) break;
      state.player = applyMeters(state.player, { treasury: -3, renown: 4 });
      bumpTrust(target.id, 12);
      if (state.trust[target.id] > 10) {
        applyToRival(target.id, { treasury: -3, renown: 3 });
        addLine('player', `You negotiate with ${target.name}. A fair peace, warmly sealed.`, 'good');
      } else {
        const catchP = bluffCatchChance(target.trait);
        if (Math.random() < catchP) {
          state.bluffCaught += 1;
          bumpTrust(target.id, -20);
          state.player = applyMeters(state.player, { renown: -6, faith: -4 });
          addLine('player', `${target.name} sees through your smiling bluff! The court watches you lose face.`, 'bad');
        } else {
          bumpTrust(target.id, 8);
          applyToRival(target.id, { treasury: -5 });
          state.player = applyMeters(state.player, { treasury: 6 });
          addLine('player', `You bluff ${target.name} beautifully. Their gold quietly becomes yours.`, 'good');
        }
      }
      break;
    }
    case 'betray': {
      if (!target) break;
      const hadPact = state.pact[target.id];
      state.player = applyMeters(state.player, { treasury: 16, legions: 5, faith: -10, renown: -12 });
      applyToRival(target.id, { treasury: -14, renown: -6 });
      bumpTrust(target.id, hadPact ? -45 : -28);
      state.pact[target.id] = false;
      state.pactLeft[target.id] = 0;
      state.playerBetrayals += 1;
      addLine('player', hadPact
        ? `You BETRAY ${target.name} under your own pact! The hall goes silent.`
        : `You betray ${target.name}! Profit now, infamy forever.`, 'betrayal');
      break;
    }
    case 'honorPact': {
      if (!target) break;
      state.player = applyMeters(state.player, { treasury: -7, faith: 7, renown: 5 });
      bumpTrust(target.id, 18);
      if (!state.pact[target.id]) {
        state.pact[target.id] = true;
        state.pactLeft[target.id] = 2;
      }
      addLine('player', `You honor your word to ${target.name} and send aid. Steel remembers its temper.`, 'good');
      break;
    }
    case 'showMercy': {
      state.player = applyMeters(state.player, { treasury: -5, faith: 10, renown: 8 });
      if (target) {
        bumpTrust(target.id, 15);
        applyToRival(target.id, { renown: 4 });
        addLine('player', `You show mercy to ${target.name}. Even their court speaks of it with respect.`, 'good');
      } else {
        addLine('player', 'You show mercy across the realm. The Flame approves; the bards sing.', 'good');
      }
      break;
    }
  }

  // --- 2. Rival bluffs (public talk) ---
  config.rivals.forEach((r) => {
    if (state.eliminated.includes(r.id)) return;
    if (Math.random() < 0.3) {
      const linesArr = BLUFF_LINES[r.trait];
      const line = linesArr[Math.floor(Math.random() * linesArr.length)];
      addLine(r.id, `${r.name}: “${line}”`, 'neutral');
    }
  });

  // --- 3. Rivals act ---
  config.rivals.forEach((r) => {
    if (state.eliminated.includes(r.id)) return;
    const action = pickRivalAction(r.id, state, config);
    state.rivals[r.id] = applyMeters(state.rivals[r.id], rivalDelta(action));
    const trustNow = state.trust[r.id];

    if (action === 'betray') {
      const hadPactWithPlayer = state.pact[r.id];
      if (hadPactWithPlayer || trustNow < -20 || (r.trait === 'schemer' && Math.random() < 0.5)) {
        state.player = applyMeters(state.player, { treasury: -10, renown: -6 });
        bumpTrust(r.id, -10);
        state.pact[r.id] = false;
        state.pactLeft[r.id] = 0;
        addLine(r.id, hadPactWithPlayer
          ? `${r.name} BETRAYS YOU under pact! Your gold is gone; your trust in them, rightly, dead.`
          : `${r.name} commits a cold betrayal in open court!`, 'betrayal');
      } else {
        state.rivals[r.id] = applyMeters(state.rivals[r.id], { treasury: 8 });
        addLine(r.id, `${r.name} breaks faith with a rival house. The realm gasps.`, 'betrayal');
      }
      return;
    }

    if (action === 'declareWar') {
      const playerPow = state.player.legions + state.player.treasury * 0.4;
      const foePow = state.rivals[r.id].legions + state.rivals[r.id].treasury * 0.4;
      if ((trustNow < -25 || playerPow < foePow - 10) && Math.random() < 0.6) {
        if (foePow >= playerPow) {
          state.player = applyMeters(state.player, { legions: -10, treasury: -8, renown: -6 });
          state.rivals[r.id] = applyMeters(state.rivals[r.id], { treasury: 8, renown: 5 });
          addLine(r.id, `${r.name} DECLARES WAR ON YOU and wins the first clash! Your border keeps burn.`, 'bad');
        } else {
          state.rivals[r.id] = applyMeters(state.rivals[r.id], { legions: -10, treasury: -8 });
          state.player = applyMeters(state.player, { renown: 6, treasury: 6 });
          addLine(r.id, `${r.name} declares war on you — and you crush them! The court cheers.`, 'good');
        }
      } else {
        addLine(r.id, `${r.name} declares war on a neighboring house. The realm holds its breath.`, 'bad');
      }
      return;
    }

    if (action === 'seizeBorders' && trustNow < -30 && Math.random() < 0.5) {
      state.player = applyMeters(state.player, { legions: -6, treasury: -4 });
      addLine(r.id, `${r.name} seizes YOUR borderlands in retaliation!`, 'bad');
      return;
    }

    if (action === 'forgeAlliance' || action === 'marriagePact' || action === 'honorPact' || action === 'negotiate') {
      if (trustNow > -10 && Math.random() < 0.5) {
        bumpTrust(r.id, 8);
        if (!state.pact[r.id] && action === 'forgeAlliance') {
          state.pact[r.id] = true;
          state.pactLeft[r.id] = 3;
          addLine(r.id, `${r.name} proposes an alliance — and you accept. A pact is sealed.`, 'good');
          return;
        }
      }
    }
    if (action === 'showMercy' && r.trait === 'pious') bumpTrust(r.id, 5);

    addLine(r.id, (ACTION_LINES[action] ?? '{name} acts.').replace('{name}', r.name), 'neutral');
  });

  // --- 4. Pact decay & upkeep ---
  Object.keys(state.pactLeft).forEach((id) => {
    if (state.pact[id]) {
      state.pactLeft[id] -= 1;
      if (state.pactLeft[id] <= 0) {
        state.pact[id] = false;
        state.pactLeft[id] = 0;
      }
    }
  });

  state.player = applyMeters(state.player, { treasury: -3 });
  config.rivals.forEach((r) => {
    if (state.eliminated.includes(r.id)) return;
    state.rivals[r.id] = applyMeters(state.rivals[r.id], { treasury: -2 });
  });

  // --- 5. Score & end ---
  state.score = playerScore(state);

  state.round += 1;
  if (state.round > state.maxRounds) {
    state.phase = 'over';
    const winner = pickWinner(state, config);
    if (winner === 'player') {
      state.outcomeTitle = 'You take the throne';
      state.outcome = `Highest council score (${state.score}). The realm bows — and starts plotting against you already.`;
    } else {
      const w = config.rivals.find((r) => r.id === winner);
      state.outcomeTitle = `${w?.name ?? 'A rival'} takes the throne`;
      state.outcome = 'They finish with the highest council standing. You survive — this time. Rise higher, trust sharper, betray never (or better).';
    }
  }

  return { state, lines };
}

/** How a rival stands in the council. Same shape as the player's score. */
export function rivalScore(m: Meters, trust: number): number {
  return meterTotal(m) + Math.max(0, trust) * 0.3;
}

/** The player's council score: power + earned trust − own betrayals − caught bluffs. */
export function playerScore(state: GameState): number {
  const trustSum = Object.values(state.trust).reduce((s, v) => s + Math.max(0, v), 0);
  return Math.round(
    meterTotal(state.player) * 1.2
    + trustSum * 0.6
    - state.playerBetrayals * 25
    - state.bluffCaught * 15,
  );
}

/** 1-based standing among the live rivals. Correct before round 1, not just at the end. */
export function rankOfPlayer(state: GameState, config: CouncilConfig): number {
  const mine = playerScore(state);
  const ahead = config.rivals.filter((r) => state.rivals[r.id] && !state.eliminated.includes(r.id))
    .filter((r) => rivalScore(state.rivals[r.id], state.trust[r.id] ?? 0) > mine).length;
  return ahead + 1;
}

export function playerWon(state: GameState, config: CouncilConfig): boolean {
  const rivalScores = config.rivals
    .filter((r) => !state.eliminated.includes(r.id))
    .map((r) => rivalScore(state.rivals[r.id], state.trust[r.id] ?? 0));
  const top = rivalScores.length ? Math.max(...rivalScores) : 0;
  return state.score >= top;
}

function pickWinner(state: GameState, config: CouncilConfig): string {
  const rivalScores = config.rivals
    .filter((r) => !state.eliminated.includes(r.id))
    .map((r) => ({ id: r.id, s: rivalScore(state.rivals[r.id], state.trust[r.id] ?? 0) }));
  rivalScores.sort((a, b) => b.s - a.s);
  const top = rivalScores[0];
  return state.score >= (top?.s ?? 0) ? 'player' : top.id;
}

export function trustLabel(t: number): string {
  if (t >= 60) return 'Devoted';
  if (t >= 30) return 'Friendly';
  if (t >= 0) return 'Cautious';
  if (t >= -30) return 'Wary';
  if (t >= -60) return 'Hostile';
  return 'Bitter enemy';
}

export function meterLabel(k: MeterKey): string {
  switch (k) {
    case 'treasury': return 'Treasury';
    case 'legions': return 'Legions';
    case 'faith': return 'Faith';
    case 'renown': return 'Renown';
  }
}

