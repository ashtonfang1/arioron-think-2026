import { Link } from '../router';
import { ACTIONS, MOTION_NUMBER } from '../game/data';
import { roman } from '../game/marks';
import Glyph, { ACTION_GLYPH } from '../components/Glyph';
import type { GlyphName } from '../components/Glyph';

const ORDERS: { t: string; d: string; g: GlyphName }[] = [
  { t: 'Name a rival.', d: 'Wars and pacts need a name.', g: 'seal' },
  { t: 'Choose a motion.', d: 'One a round. Each has a price.', g: 'scroll' },
  { t: 'Read the preview.', d: 'Exact numbers before you seal.', g: 'eye' },
  { t: 'Feed four accounts.', d: 'Gold, legions, faith, renown.', g: 'coin' },
  { t: 'Keep trust.', d: 'Feasts buy it. Betrayal spends it.', g: 'handshake' },
  { t: 'Take the chair.', d: 'Highest score at the last sitting.', g: 'crown' },
];

const MOTIONS = [...ACTIONS].sort((a, b) => MOTION_NUMBER[a.id] - MOTION_NUMBER[b.id]);

export default function Rules() {
  return (
    <>
      <div className="wrap page-head">
        <div className="kicker">Standing orders</div>
        <h1 className="page-title">Win the chair in five minutes.</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          One motion a round. Every rival moves too. Highest score takes the chair.
        </p>
      </div>

      <div className="wrap" style={{ paddingBottom: 80 }}>
        <figure className="plate-banner">
          <div className="plate-img">
            <img src="/plates/table.jpg" alt="A council table with sealed letters, three goblets, a dagger and coins." />
          </div>
          <figcaption><span className="kicker">Plate V</span> The table is laid. One place is yours.</figcaption>
        </figure>

        <section className="section" style={{ paddingTop: 32 }}>
          <div className="kicker">The six orders</div>
          <h2 className="section-title">The whole game, in six lines.</h2>
          <div className="orders-grid">
            {ORDERS.map((o, i) => (
              <div key={o.t} className="order">
                <div className="order-head">
                  <Glyph name={o.g} size={22} />
                  <span className="order-num">{roman(i + 1)}</span>
                </div>
                <h3>{o.t}</h3>
                <p className="small muted">{o.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="kicker">The twelve motions</div>
          <h2 className="section-title">Every move has a price.</h2>
          <div className="motion-tiles">
            {MOTIONS.map((a) => (
              <article key={a.id} className="motion-tile">
                <div className="motion-tile-top">
                  <Glyph name={ACTION_GLYPH[a.id]} size={22} />
                  <span className="motion-tile-num">{roman(MOTION_NUMBER[a.id])}</span>
                </div>
                <h3>{a.name}</h3>
                <p>{a.effect}</p>
              </article>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>
            Exact numbers and risks: <Link to="/codex">the almanac</Link>.
          </p>
        </section>

        <section className="section">
          <div className="kicker">The tally</div>
          <h2 className="section-title">How the score is built.</h2>
          <div className="formula">
            <div><span className="formula-big">×1.2</span><span className="kicker">Power</span></div>
            <div><span className="formula-big">×0.6</span><span className="kicker">Positive trust</span></div>
            <div><span className="formula-big">−25</span><span className="kicker">Each betrayal</span></div>
            <div><span className="formula-big">−15</span><span className="kicker">Each bluff caught</span></div>
          </div>
          <div className="score-foot">
            <p className="small muted" style={{ margin: 0 }}>
              Highest score wins. Standing counts every rival still in the council.
            </p>
            <Link to="/codex" className="small">Worked example →</Link>
          </div>
          <div className="notice">
            Feasts buy trust. Honor your pacts. Never war a stronger host.
          </div>
        </section>

        <div className="cta-band">
          <div>
            <div className="kicker">The chair is empty</div>
            <h2>Take your seat.</h2>
            <p className="muted small" style={{ margin: 0 }}>A full run is about five minutes.</p>
          </div>
          <div className="cta-actions">
            <Link to="/play" className="btn">Open the chamber</Link>
            <Link to="/codex" className="btn btn-ghost">Exact numbers</Link>
          </div>
        </div>
      </div>
    </>
  );
}
