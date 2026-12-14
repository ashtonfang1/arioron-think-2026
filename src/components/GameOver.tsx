import { Link } from '../router';
import type { GameState, CouncilConfig } from '../game/types';
import { meterTotal, playerWon, rankOfPlayer, rivalScore } from '../game/engine';
import { journeyOf } from '../game/history';
import { roman, TONE_LEGEND } from '../game/marks';
import Chronicle from './Chronicle';
import ScoreBreakdown from './ScoreBreakdown';
import ShareResult from './ShareResult';
import Seal from './Seal';

interface Props {
  state: GameState;
  config: CouncilConfig;
  onRestart: () => void;
}

export default function GameOver({ state, config, onRestart }: Props) {
  const won = playerWon(state, config);
  const councilSize = config.rivals.length + 1;
  const playerRank = rankOfPlayer(state, config);
  const journey = journeyOf(state);

  const standings = [
    { id: 'player', name: 'You', sigil: 'YOU', color: '#8e2f22', score: state.score, out: false, you: true },
    ...config.rivals.map((r) => ({
      id: r.id,
      name: r.name,
      sigil: r.sigil,
      color: r.color,
      score: Math.round(rivalScore(state.rivals[r.id], state.trust[r.id] ?? 0)),
      out: state.eliminated.includes(r.id),
      you: false,
    })),
  ].sort((a, b) => (Number(a.out) - Number(b.out)) || b.score - a.score);

  return (
    <section className="wrap result-wrap">
      <div className="special-head">
        <span>The Iron Council</span>
        <span>Special edition</span>
        <span>Ironhold</span>
      </div>

      <div className="result-hero rise">
        <div className={`verdict ${won ? 'won' : 'lost'}`}>{won ? 'Crown kept' : 'Crown lost'}</div>
        <div className="kicker">The council has decided · after round {roman(state.maxRounds)}</div>
        <h1 className="result-title">{state.outcomeTitle ?? 'The council has decided'}</h1>
        <p className="lede result-lede">
          {state.outcome ?? 'The last round is sealed. The realm counts its loyalty.'}
        </p>

        <div className="result-stats">
          <div className="result-stat"><div className="stat-num">{state.score}</div><div className="muted small">Final score</div></div>
          <div className="result-stat"><div className="stat-num">{playerRank}<span className="stat-of"> / {councilSize}</span></div><div className="muted small">Standing</div></div>
          <div className="result-stat"><div className="stat-num">{state.playerBetrayals}</div><div className="muted small">Your betrayals</div></div>
          <div className="result-stat"><div className="stat-num">{state.bluffCaught}</div><div className="muted small">Bluffs caught</div></div>
        </div>

        {journey && (
          <div className="journey">
            <div className="journey-marks" aria-hidden="true">{journey}</div>
            <div className="small muted">Your reign, round by round. {TONE_LEGEND}</div>
          </div>
        )}

        <div className="result-actions">
          <ShareResult state={state} config={config} rank={playerRank} />
        </div>

        <p className="muted small result-tip">
          {won ? 'A clean crown is rare. Try a harder council.' : 'Trust wins late. Watch who is scheming.'}
        </p>

        <div className="result-buttons">
          <button type="button" className="btn" onClick={onRestart}>Play again</button>
          <Link className="btn btn-ghost" to="/council">Change the council</Link>
          <Link className="btn btn-ghost" to="/codex">Open the almanac</Link>
        </div>
      </div>

      <figure className="result-plate">
        <div className="plate-img">
          <img
            src={won ? '/plates/crown.jpg' : '/plates/dagger.jpg'}
            alt={won ? 'An iron crown on a velvet cushion beside a dagger.' : 'A dagger driven through a broken red wax seal.'}
          />
        </div>
        <figcaption>
          <span className="kicker">Plate {won ? 'VII' : 'VI'}</span> {won ? 'The crown, kept.' : 'The seal, broken.'}
        </figcaption>
      </figure>

      <div className="result-grid">
        <div className="result-col">
          <div className="kicker">The tally</div>
          <h2 className="result-h">Your score, line by line</h2>
          <ScoreBreakdown state={state} />
          <div className="small muted result-facts">
            Power at the end: <strong>{meterTotal(state.player)}</strong>. Council size: <strong>{councilSize}</strong>.
            Rounds played: <strong>{state.maxRounds}</strong>.
          </div>
        </div>

        <div className="result-col">
          <div className="kicker">The vote</div>
          <h2 className="result-h">Final standings</h2>
          <p className="muted small" style={{ margin: '0 0 8px' }}>Council score at the last sitting. Rivals who left sit last.</p>
          <ol className="standings">
            {standings.map((s, i) => (
              <li key={s.id} className={s.you ? 'you' : ''}>
                <span className="rank-num">{roman(i + 1)}</span>
                <Seal text={s.sigil} fallback={s.name} color={s.color} size={30} wax={s.you} />
                <span className="stand-name">
                  {s.name}
                  {s.out && <span className="pill pill-out">Out</span>}
                  {s.you && <span className="pill pill-you">You</span>}
                </span>
                <strong>{s.score}</strong>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="result-record">
        <Chronicle entries={state.log} rivals={config.rivals} />
      </div>
    </section>
  );
}
