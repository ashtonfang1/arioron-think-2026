/**
 * Check that the board preview tells the truth.
 * Runs the real resolver with every rival removed, then compares the result
 * with the numbers the player sees. Run: npm run verify:preview
 */
import { newGame, resolveRound } from '../src/game/engine';
import { ACTION_FACTS, previewAction, TARGETED } from '../src/game/insight';
import { DEFAULT_COUNCIL } from '../src/game/data';
import type { ActionId, GameState, MeterKey } from '../src/game/types';

const KEYS: MeterKey[] = ['treasury', 'legions', 'faith', 'renown'];
const ACTIONS: ActionId[] = [
  'forgeAlliance', 'seizeBorders', 'raiseTaxes', 'holdFeast', 'fortify', 'spies',
  'marriagePact', 'declareWar', 'negotiate', 'betray', 'honorPact', 'showMercy',
];

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)));
const clampTrust = (v: number) => Math.max(-100, Math.min(100, Math.round(v)));
let failures = 0;

function check(label: string, actual: number, expected: number) {
  if (actual !== expected) {
    failures += 1;
    console.error(`FAIL ${label}: engine ${actual}, preview ${expected}`);
  }
}

console.log('Preview vs engine: player meters, rival meters, trust\n');

ACTIONS.forEach((action) => {
  const config = { ...DEFAULT_COUNCIL, rounds: 10 };
  const start: GameState = newGame(config);
  const target = config.rivals[0];
  if (action === 'negotiate') start.trust[target.id] = -20;
  start.eliminated = config.rivals.map((r) => r.id);

  const targetId = TARGETED.has(action) ? target.id : null;
  const preview = previewAction(start, action, targetId, config);
  const snapshot = JSON.stringify(start);

  // Risky actions have two paths. Test the one that needs a lucky roll (0)
  // and the one that needs an unlucky roll (0.99), never just one of them.
  const rolls = preview.branches.length ? [0, 0.99] : [0.99];
  const originalRandom = Math.random;

  rolls.forEach((roll) => {
    const res = (() => {
      Math.random = () => roll;
      try {
        return resolveRound(start, action, targetId, config);
      } finally {
        Math.random = originalRandom;
      }
    })();

    if (JSON.stringify(start) !== snapshot) {
      failures += 1;
      console.error(`FAIL ${action}: preview mutated the game state`);
    }

    const branch = preview.branches.find((b) => {
      if (action === 'spies') return roll < b.chance ? b.key === 'caught' : b.key === 'clean';
      if (action === 'negotiate') return roll < b.chance ? b.key === 'caught' : b.key === 'clean';
      return false;
    });
    const playerDelta = branch ? branch.player : preview.player;
    const targetDelta = branch ? branch.target ?? {} : preview.target;
    const trustDelta = branch ? branch.trust : preview.trust;

    KEYS.forEach((k) => {
      const expectedPlayer = clamp(start.player[k] + (playerDelta[k] ?? 0) - (k === 'treasury' ? 3 : 0));
      check(`${action}(${roll}) player ${k}`, res.state.player[k], expectedPlayer);

      const expectedRival = clamp(start.rivals[target.id][k] + (targetDelta[k] ?? 0));
      check(`${action}(${roll}) target ${k}`, res.state.rivals[target.id][k], expectedRival);
    });
    check(`${action}(${roll}) trust`, res.state.trust[target.id], clampTrust(start.trust[target.id] + trustDelta));
    console.log(`ok  ${action.padEnd(14)} roll ${roll} ${branch ? `(${branch.label})` : ''}`);
  });

  // The codex table and the board must agree on the fixed numbers.
  if (!preview.branches.length && action !== 'declareWar') {
    const facts = ACTION_FACTS[action];
    KEYS.forEach((k) => {
      check(`${action} facts ${k}`, preview.player[k] ?? 0, facts.player[k] ?? 0);
    });
  }
});

if (failures) {
  console.error(`\n${failures} mismatch(es). The preview would lie to players.`);
  process.exit(1);
}
console.log('\nAll preview numbers match the engine.');
