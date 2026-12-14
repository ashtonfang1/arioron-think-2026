import type { GameState } from '../game/types';
import { meterTotal, playerScore } from '../game/engine';

/**
 * The same numbers the engine uses, shown as a sum a player can check.
 * Trust only counts above zero; betrayals and caught bluffs are penalties.
 */
export default function ScoreBreakdown({ state, compact = false }: { state: GameState; compact?: boolean }) {
  const power = meterTotal(state.player);
  const powerPts = Math.round(power * 1.2);
  const trustSum = Object.values(state.trust).reduce((s, v) => s + Math.max(0, v), 0);
  const trustPts = Math.round(trustSum * 0.6);
  const betrayPts = state.playerBetrayals * 25;
  const bluffPts = state.bluffCaught * 15;
  const total = playerScore(state);

  return (
    <div className={`score-breakdown ${compact ? 'is-compact' : ''}`.trim()}>
      <div className="sb-row">
        <span>Power <span className="muted">({power} × 1.2)</span></span>
        <strong>+{powerPts}</strong>
      </div>
      <div className="sb-row">
        <span>Trust earned <span className="muted">({trustSum} × 0.6)</span></span>
        <strong>+{trustPts}</strong>
      </div>
      <div className="sb-row">
        <span>Your betrayals <span className="muted">({state.playerBetrayals} × 25)</span></span>
        <strong className={betrayPts ? 'neg' : ''}>{betrayPts ? `−${betrayPts}` : '0'}</strong>
      </div>
      <div className="sb-row">
        <span>Bluffs caught <span className="muted">({state.bluffCaught} × 15)</span></span>
        <strong className={bluffPts ? 'neg' : ''}>{bluffPts ? `−${bluffPts}` : '0'}</strong>
      </div>
      <div className="sb-row sb-total">
        <span>Council score</span>
        <strong>{total}</strong>
      </div>
      <p className="small muted sb-note">Only positive trust counts. Betrayals and caught bluffs always hurt.</p>
    </div>
  );
}
