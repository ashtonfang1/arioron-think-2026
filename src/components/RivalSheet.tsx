import type { CouncilConfig, GameState } from '../game/types';
import { meterTotal, trustLabel } from '../game/engine';
import { meterDelta, rivalRead } from '../game/insight';
import { firstName } from '../game/names';
import { portraitFor } from '../game/portraits';
import DeltaChips from './DeltaChips';
import MeterBar from './MeterBar';
import Seal from './Seal';
import { useDialog } from './useDialog';

interface Props {
  rivalId: string;
  state: GameState;
  config: CouncilConfig;
  onClose: () => void;
  onTarget: () => void;
}

/** A printed dossier: wants, habits, likely next move and recent deeds. */
export default function RivalSheet({ rivalId, state, config, onClose, onTarget }: Props) {
  const rival = config.rivals.find((r) => r.id === rivalId);
  const read = rival ? rivalRead(rival.id, state, config) : null;
  const { dialogRef, initialRef } = useDialog(onClose);

  if (!rival) return null;
  const meters = state.rivals[rival.id];
  if (!meters) return null;
  const trust = state.trust[rival.id] ?? 0;
  const out = state.eliminated.includes(rival.id);
  const portrait = portraitFor(rival.id);
  const deeds = [...state.log].reverse().filter((e) => e.actorId === rival.id).slice(0, 4);

  return (
    <div className="modal-backdrop backdrop-sheet" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet panel" role="dialog" aria-modal="true" aria-labelledby="rival-sheet-title" ref={dialogRef}>
        <button type="button" className="sheet-close" onClick={onClose} ref={initialRef} aria-label="Close dossier">×</button>

        <div className="sheet-stamp" aria-hidden="true">By order<br />of the council</div>

        <div className="sheet-head">
          {portrait
            ? <div className="sheet-portrait" style={{ borderColor: rival.color }}><img src={portrait} alt={`Portrait of ${rival.name}`} /></div>
            : <Seal text={rival.sigil} fallback={rival.name} color={rival.color} size={82} />}
          <div style={{ minWidth: 0 }}>
            <div className="kicker">Dossier · the council table</div>
            <h2 id="rival-sheet-title" className="sheet-title">{rival.name}</h2>
            <p className="muted small" style={{ margin: '2px 0 6px' }}>
              “{rival.epithet}” · {rival.house}
            </p>
            <div className="small" style={{ color: rival.color }}>{rival.title}</div>
            {out && <div className="pill pill-out" style={{ marginTop: 8 }}>Out of the council</div>}
          </div>
        </div>

        <p className="sheet-bio">{rival.bio}</p>

        <div className="sheet-grid">
          <section>
            <h3 className="sheet-h">What they want</h3>
            <p className="small" style={{ lineHeight: 1.55, margin: 0 }}>{read?.agenda ?? 'Unknown.'}</p>
            <p className="small muted" style={{ lineHeight: 1.55, margin: '8px 0 0' }}>
              <strong className="accent">Pacts: </strong>{read?.pactRisk}
            </p>
          </section>

          <section>
            <h3 className="sheet-h">Next move, most likely</h3>
            {read ? (
              <>
                <div className="sheet-intent">
                  <strong>{read.name}</strong>
                  <span className="chance">{read.chance}% likely</span>
                </div>
                <div className="small muted" style={{ lineHeight: 1.5 }}>
                  Then {read.secondName} ({read.secondChance}%).
                </div>
                <p className="small muted" style={{ lineHeight: 1.5, margin: '8px 0 0' }}>{read.reason}</p>
                <p className="small muted" style={{ lineHeight: 1.5, margin: '8px 0 0' }}>
                  This is a lean, not a promise. The same weights the game uses.
                </p>
              </>
            ) : <p className="small muted">No read yet.</p>}
          </section>
        </div>

        <section style={{ marginTop: 22 }}>
          <h3 className="sheet-h">Standing</h3>
          <MeterBar meters={meters} />
          <div className="sheet-stats">
            <span>Power <strong>{meterTotal(meters)}</strong></span>
            <span>Trust in you <strong className={trust >= 0 ? 'trust-up' : 'trust-down'}>{trust > 0 ? '+' : ''}{trust}</strong></span>
            <span className="muted">{trustLabel(trust)}</span>
            {state.pact[rival.id] && <span className="pill pill-pact">Pact · {state.pactLeft[rival.id]} rounds left</span>}
          </div>
          <div className="small muted" style={{ marginTop: 8 }}>
            Opening power was <strong>{meterTotal(rival.start)}</strong>.{' '}
            <DeltaChips delta={meterDelta(rival.start, meters)} empty="Unchanged since the first sitting" />
          </div>
        </section>

        <section style={{ marginTop: 20 }}>
          <h3 className="sheet-h">Recent deeds</h3>
          {deeds.length ? (
            <ul className="deed-list">
              {deeds.map((d, i) => (
                <li key={`${d.round}-${i}`} className={`log-${d.tone}`}>
                  <span className="muted small">Round {d.round}</span> {d.text}
                </li>
              ))}
            </ul>
          ) : (
            <p className="small muted" style={{ margin: 0 }}>Nothing yet. They are waiting to see what you do.</p>
          )}
        </section>

        <div className="sheet-actions">
          {!out && (
            <button type="button" className="btn" onClick={onTarget}>
              Name {firstName(rival.name)}
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
