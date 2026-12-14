import { useState } from 'react';
import type { CouncilConfig, GameState } from '../game/types';
import { journeyOf } from '../game/history';
import { playerWon } from '../game/engine';
import { TONE_LEGEND } from '../game/marks';

function buildText(state: GameState, config: CouncilConfig, rank: number): string {
  const won = playerWon(state, config);
  const journey = journeyOf(state);
  return [
    `The Iron Council — ${won ? 'crown kept' : 'crown lost'}`,
    `${state.score} points · standing ${rank} of ${config.rivals.length + 1} · ${state.maxRounds} rounds`,
    `${state.playerBetrayals} betrayal${state.playerBetrayals === 1 ? '' : 's'} · ${state.bluffCaught} bluff${state.bluffCaught === 1 ? '' : 's'} caught`,
    journey ? `${journey}` : '',
    TONE_LEGEND,
    window.location.origin,
  ].filter(Boolean).join('\n');
}

/** Copy a spoiler-light printed result card. No account, no server. */
export default function ShareResult({ state, config, rank }: { state: GameState; config: CouncilConfig; rank: number }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    const text = buildText(state, config, rank);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const box = document.createElement('textarea');
        box.value = text;
        box.setAttribute('readonly', '');
        box.style.position = 'fixed';
        box.style.opacity = '0';
        document.body.appendChild(box);
        box.select();
        document.execCommand('copy');
        box.remove();
      }
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2600);
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className="share-result">
      <button type="button" className="btn" onClick={copy}>
        {status === 'copied' ? 'Copied' : 'Share the result'}
      </button>
      <span className="small muted" role="status" aria-live="polite">
        {status === 'copied'
          ? 'A printed result card is on your clipboard.'
          : status === 'failed'
            ? 'Your browser blocked the clipboard. Select the score and copy it by hand.'
            : 'Copies a short text card. The ending stays light.'}
      </span>
    </div>
  );
}
