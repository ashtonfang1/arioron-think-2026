import GameBoard from '../components/GameBoard';
import { Link } from '../router';
import { meterTotal } from '../game/engine';
import { TRAITS } from '../game/data';
import type { ActionId, CouncilConfig } from '../game/types';
import type { Run } from '../game/storage';
import type { RunRecord } from '../game/history';
import Seal from '../components/Seal';

interface Props {
  run: Run | null;
  config: CouncilConfig;
  records: RunRecord[];
  onStart: () => void;
  onTurn: (action: ActionId, targetId: string | null) => void;
  onRestart: () => void;
}

export default function Play({ run, config, records, onStart, onTurn, onRestart }: Props) {
  if (run) {
    return <GameBoard key={run.id} state={run.state} config={run.config} onTurn={onTurn} onRestart={onRestart} />;
  }

  const power = meterTotal(config.playerStart);

  return (
    <>
      <div className="wrap page-head">
        <div className="kicker">The chamber · Closed</div>
        <h1 className="page-title">No run is open.</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          Take the seat. A full run takes about five minutes.
        </p>
      </div>

      <div className="wrap" style={{ paddingBottom: 90 }}>
        <div className="start-split">
          <figure className="plate-figure">
            <div className="plate-img">
              <img src="/plates/table.jpg" alt="A council table set with sealed letters, goblets and a dagger." />
            </div>
            <figcaption><span className="kicker">Plate V</span> The table is laid. One chair.</figcaption>
          </figure>
          <div>
            <div className="card-kicker">The council in waiting</div>
            <h2 className="start-h">A council of {config.rivals.length}.</h2>
            <div className="sigil-row">
              {config.rivals.map((r) => (
                <Seal key={r.id} text={r.sigil} fallback={r.name} color={r.color} size={40} />
              ))}
            </div>
            <p className="small muted">
              {config.rounds} sittings · your opening power {power}. The record is saved after every round.
            </p>
            <button type="button" className="btn" onClick={onStart}>Take your seat →</button>
          </div>
        </div>

        <div className="start-details">
          <div>
            <div className="kicker">The table</div>
            <h2 className="start-h">Who sits with you</h2>
            <ul className="start-roster">
              {config.rivals.map((r) => (
                <li key={r.id}>
                  <Seal text={r.sigil} fallback={r.name} color={r.color} size={34} />
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <strong>{r.name}</strong>
                    <span className="small muted"> · {r.title}</span>
                    <div className="small muted">{TRAITS[r.trait].label}</div>
                  </span>
                  <span className="small muted">{meterTotal(r.start)} power</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="kicker">Before you sit</div>
            <h2 className="start-h">Three rules</h2>
            <ul className="score-list">
              <li>One motion a round, {config.rounds} rounds. Every rival acts too.</li>
              <li>Highest council score at the end takes the chair.</li>
              <li>Pacts last 2–4 rounds. Betrayal ends them.</li>
            </ul>
            {records.length > 0 && (
              <p className="small muted" style={{ margin: '0 0 8px' }}>
                Last run: <strong className="accent">{records[0].score}</strong> · standing {records[0].rank} of {records[0].councilSize}.
              </p>
            )}
            <div className="start-links">
              <Link to="/rules" className="btn btn-ghost btn-small">Read the orders</Link>
              <Link to="/codex" className="btn btn-ghost btn-small">The almanac</Link>
            </div>
          </div>
        </div>

        <p className="small muted" style={{ marginTop: 16 }}>
          Want other rivals? <Link to="/council">Edit the council</Link>.
        </p>
      </div>
    </>
  );
}
