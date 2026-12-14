import { Link } from '../router';
import type { CouncilConfig } from '../game/types';
import type { Run } from '../game/storage';
import { meterTotal, playerScore, rankOfPlayer, rivalScore } from '../game/engine';
import { TRAITS } from '../game/data';
import { portraitFor } from '../game/portraits';
import { bestRecord } from '../game/history';
import type { RunRecord } from '../game/history';
import { printedMarks, TONE_LEGEND } from '../game/marks';
import Seal from '../components/Seal';
import Glyph from '../components/Glyph';

interface Props {
  run: Run | null;
  config: CouncilConfig;
  records: RunRecord[];
  onStart: () => void;
  onNewRun: () => void;
}

const STEPS = [
  {
    t: 'Name a rival.',
    d: 'Wars and pacts need a name.',
    img: '/plates/pact.jpg',
    alt: 'Two hands clasped over a letter sealed in red wax.',
    plate: 'III',
  },
  {
    t: 'Choose a motion.',
    d: 'Twelve trades. Exact numbers.',
    img: '/plates/quill.jpg',
    alt: 'A quill in a pewter inkwell beside an open ledger.',
    plate: 'IV',
  },
  {
    t: 'Seal the order.',
    d: 'Every rival answers in the same round.',
    img: '/plates/table.jpg',
    alt: 'A council table with sealed letters, goblets and a dagger.',
    plate: 'V',
  },
];

function shortDate(iso: string): string {
  if (!iso) return 'Unknown date';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown date';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

export default function Home({ run, config, records, onStart, onNewRun }: Props) {
  const live = run && run.state.phase === 'playing' ? run : null;
  const done = run && run.state.phase === 'over' ? run : null;
  const preview = live ? live.config : done ? done.config : config;
  const best = bestRecord(records);
  const leader = live
    ? live.config.rivals
        .filter((r) => !live.state.eliminated.includes(r.id))
        .map((r) => ({ r, s: rivalScore(live.state.rivals[r.id], live.state.trust[r.id] ?? 0) }))
        .sort((a, b) => b.s - a.s)[0] ?? null
    : null;

  return (
    <>
      <section className="front">
        <div className="wrap">
          <div className="front-meta">
            <span>Arioron Think 2026</span>
            <span>An original game</span>
            <span>Vol. I · No. 1</span>
          </div>
          <div className="front-grid">
            <div className="front-lead">
              <div className="kicker">The lead</div>
              <h1 className="hero-title">
                Keep your word.<br />
                <em>Or keep the throne.</em>
              </h1>
              <p className="lede">
                {preview.rivals.length} rivals. {preview.rounds} sittings. One chair. Every promise is written down.
              </p>
              <div className="hero-actions">
                {live ? (
                  <>
                    <Link to="/play" className="btn">Continue run →</Link>
                    <button type="button" className="btn btn-ghost" onClick={onNewRun}>New run</button>
                  </>
                ) : done ? (
                  <>
                    <Link to="/play" className="btn">Read the result →</Link>
                    <button type="button" className="btn btn-ghost" onClick={onNewRun}>New run</button>
                  </>
                ) : (
                  <button type="button" className="btn" onClick={onStart}>Start a run →</button>
                )}
                <Link to="/council" className="hero-quiet">Build a council →</Link>
              </div>
              <div className="hero-meta">No sign-up · No install · Five minutes</div>
            </div>

            <aside className="clipping" aria-label="Your run">
              {live ? (
                <>
                  <div className="card-kicker">Bulletin · your run</div>
                  <div className="hero-score">{playerScore(live.state)}</div>
                  <div className="small muted">
                    Council score · standing {rankOfPlayer(live.state, live.config)} of {live.config.rivals.length + 1}
                  </div>
                  <div className="ledger-mini">
                    <div><span>Treasury</span><strong>{live.state.player.treasury}</strong></div>
                    <div><span>Legions</span><strong>{live.state.player.legions}</strong></div>
                    <div><span>Faith</span><strong>{live.state.player.faith}</strong></div>
                    <div><span>Renown</span><strong>{live.state.player.renown}</strong></div>
                  </div>
                  <div className="small muted" style={{ marginBottom: 14 }}>
                    {leader ? (
                      <>Leading rival: <strong style={{ color: leader.r.color }}>{leader.r.name}</strong></>
                    ) : (
                      'No rivals are left standing.'
                    )}
                  </div>
                  <Link to="/play" className="btn btn-small clipping-btn">Back to the chamber</Link>
                </>
              ) : done ? (
                <>
                  <div className="card-kicker">Last edition · finished</div>
                  <div className="hero-score">{done.state.score}</div>
                  <div className="small muted" style={{ marginBottom: 14 }}>{done.state.outcomeTitle ?? 'The council has decided.'}</div>
                  <Link to="/play" className="btn btn-small clipping-btn">Read the result</Link>
                </>
              ) : (
                <>
                  <div className="card-kicker">The council awaits</div>
                  <h2 className="clip-title">{preview.rivals.length} rivals. {preview.rounds} sittings.</h2>
                  <div className="sigil-row">
                    {preview.rivals.map((r) => (
                      <Seal key={r.id} text={r.sigil} fallback={r.name} color={r.color} size={38} />
                    ))}
                  </div>
                  <div className="small muted">
                    Your opening power: <strong className="ink-strong">{meterTotal(preview.playerStart)}</strong>
                  </div>
                  {best && (
                    <div className="small muted" style={{ marginTop: 6 }}>
                      Best reign: <strong className="accent">{best.score}</strong> · standing {best.rank} of {best.councilSize}
                    </div>
                  )}
                </>
              )}
            </aside>
          </div>
        </div>
      </section>

      <figure className="front-plate">
        <div className="wrap">
          <img src="/hero.jpg" alt="The council chamber at Ironhold: an empty throne, a long table and tall windows." />
          <figcaption>
            <span className="kicker">Plate I</span> The chamber at Ironhold, where the council sits. From a print in the royal archive.
          </figcaption>
        </div>
      </figure>

      <section className="section">
        <div className="wrap">
          <div className="plate-feature">
            <figure className="plate-figure">
              <div className="plate-img">
                <img src="/plates/realm.jpg" alt="Engraved map of one island realm with a compass rose and red roads." loading="lazy" />
              </div>
              <figcaption><span className="kicker">Plate II</span> The realm, as the council draws it.</figcaption>
            </figure>
            <div className="glance">
              <div className="kicker">The realm</div>
              <h2 className="section-title">One realm.<br />Every appetite.</h2>
              <div className="glance-list">
                <div><Glyph name="seal" size={22} /><strong>{String(preview.rivals.length).padStart(2, '0')}</strong><span>rivals</span></div>
                <div><Glyph name="scroll" size={22} /><strong>{String(preview.rounds).padStart(2, '0')}</strong><span>sittings</span></div>
                <div><Glyph name="quill" size={22} /><strong>12</strong><span>motions</span></div>
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                Each rival reads the board by a different temper.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="kicker">How a run goes</div>
          <h2 className="section-title">Three moves. One chair.</h2>
          <div className="plate-band">
            {STEPS.map((s) => (
              <figure key={s.t} className="plate-card">
                <div className="plate-img">
                  <img src={s.img} alt={s.alt} loading="lazy" />
                </div>
                <figcaption className="plate-card-body">
                  <div className="plate-card-num">Plate {s.plate}</div>
                  <h3>{s.t}</h3>
                  <p className="small muted">{s.d}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="kicker">The table</div>
          <h2 className="section-title">The rivals who want your chair</h2>
          <div className="roster-grid">
            {preview.rivals.map((r) => {
              const portrait = portraitFor(r.id);
              return (
                <article key={r.id} className="roster-card">
                  <div className="roster-img" style={{ borderBottomColor: r.color }}>
                    {portrait
                      ? <img src={portrait} alt={`Portrait of ${r.name}`} loading="lazy" />
                      : <Seal text={r.sigil} fallback={r.name} color={r.color} size={64} />}
                  </div>
                  <div className="roster-body">
                    <div className="roster-name">{r.name}</div>
                    <div className="roster-line">
                      <Seal text={r.sigil} fallback={r.name} color={r.color} size={22} />
                      <span className="small" style={{ color: r.color }}>{TRAITS[r.trait].label}</span>
                    </div>
                    <div className="small muted">{r.title}</div>
                    <div className="small muted">Power <strong className="ink-strong">{meterTotal(r.start)}</strong></div>
                  </div>
                </article>
              );
            })}
          </div>
          <p className="small muted" style={{ marginTop: 14 }}>
            Open a run to read every dossier.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="split-feature">
            <figure className="plate-figure">
              <div className="plate-img">
                <img src="/plates/dagger.jpg" alt="A dagger driven through a broken red wax seal." loading="lazy" />
              </div>
              <figcaption><span className="kicker">Plate VI</span> A promise, broken.</figcaption>
            </figure>
            <div>
              <div className="kicker">Field notes</div>
              <h2 className="section-title">Why it plays differently</h2>
              <div className="notes">
                <div className="note">
                  <Glyph name="eye" size={22} />
                  <div><h3>Six tempers.</h3><p className="small muted">A schemer spies. A warmonger marches. Temper sets the odds.</p></div>
                </div>
                <div className="note">
                  <Glyph name="handshake" size={22} />
                  <div><h3>Trust is coin.</h3><p className="small muted">Feasts buy it. Betrayal cuts deep.</p></div>
                </div>
                <div className="note">
                  <Glyph name="scroll" size={22} />
                  <div><h3>Every number printed.</h3><p className="small muted">Preview, dossier and almanac show the same maths.</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="kicker">The record</div>
          <h2 className="section-title">Your past reigns</h2>
          {records.length === 0 ? (
            <div className="empty-record">
              <figure className="empty-record-figure">
                <div className="plate-img">
                  <img src="/plates/crown.jpg" alt="An iron crown on a velvet cushion." loading="lazy" />
                </div>
                <figcaption><span className="kicker">Plate VII</span> The chair.</figcaption>
              </figure>
              <p className="small muted" style={{ margin: 0 }}>
                No reigns yet. Finish a run and it stays here, in this browser.
              </p>
            </div>
          ) : (
            <div className="records-grid">
              <div className="record-best">
                <div className="card-kicker">Best score</div>
                <div className="record-big">{best?.score ?? 0}</div>
                <div className="small muted">
                  {best ? `${best.won ? 'Crown kept' : 'Crown lost'} · standing ${best.rank} of ${best.councilSize} · ${shortDate(best.date)}` : ''}
                </div>
                <div className="record-marks" aria-hidden="true">{printedMarks(best?.journey ?? '')}</div>
                <div className="small muted record-legend">{TONE_LEGEND}</div>
              </div>
              <div>
                <h3 className="record-h">Recent editions</h3>
                <ol className="record-list">
                  {records.slice(0, 4).map((r) => (
                    <li key={`${r.id}-${r.date}`}>
                      <strong>{r.score}</strong>
                      <span className="small muted">
                        {r.won ? 'kept' : 'lost'} · standing {r.rank}/{r.councilSize} · {shortDate(r.date)}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="cta-band">
            <div>
              <div className="kicker">The chair is empty</div>
              <h2>Take the seat.</h2>
              <p className="muted small">
                {live ? 'Your run is still open.' : 'One click starts a full run.'}
              </p>
            </div>
            <div className="cta-actions">
              {live ? (
                <Link to="/play" className="btn">Continue run →</Link>
              ) : (
                <button type="button" className="btn" onClick={onStart}>Start a run →</button>
              )}
              <Link to="/rules" className="btn btn-ghost">Read the orders</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
