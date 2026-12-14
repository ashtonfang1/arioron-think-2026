import { Link } from '../router';
import { ACTIONS, ACTION_GROUPS, MOTION_NUMBER, TRAITS, TRAIT_KEYS } from '../game/data';
import { ACTION_FACTS, PACT_RISK, TRAIT_AGENDA, TRUST_BANDS } from '../game/insight';
import { meterLabel } from '../game/engine';
import { roman } from '../game/marks';
import DeltaChips from '../components/DeltaChips';
import Glyph, { ACTION_GLYPH, METER_GLYPH, TRAIT_GLYPH } from '../components/Glyph';

const METER_GUIDE = [
  { key: 'treasury' as const, text: 'Pays for every move. Upkeep takes 3 a round.' },
  { key: 'legions' as const, text: 'Wins wars. Weak legions invite them.' },
  { key: 'faith' as const, text: 'Keeps the realm calm. Cruelty drains it.' },
  { key: 'renown' as const, text: 'The chair itself. Betrayal stains it.' },
];

function traitLeans(trait: keyof typeof TRAITS): { name: string; pct: number }[] {
  const weights = TRAITS[trait].weights as Partial<Record<string, number>>;
  let total = 0;
  Object.values(weights).forEach((w) => { total += w ?? 0; });
  return Object.entries(weights)
    .filter(([, w]) => (w ?? 0) > 0)
    .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
    .slice(0, 3)
    .map(([id, w]) => ({
      name: ACTIONS.find((a) => a.id === id)?.name ?? id,
      pct: Math.round(((w ?? 0) / total) * 100),
    }));
}

export default function Codex() {
  return (
    <>
      <div className="wrap page-head">
        <div className="kicker">The almanac</div>
        <h1 className="page-title">The machine, in numbers.</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          Exact effects. The same numbers the board uses.
        </p>
      </div>

      <div className="wrap codex">
        <div className="codex-top">
        <section className="panel panel-pad">
          <h2 className="codex-h">The four meters</h2>
          <p className="small muted codex-lede">
            All four run 0–100. Power is all four added. Upkeep is 3 gold a round.
          </p>
          <div className="meter-guide">
            {METER_GUIDE.map((m) => (
              <div key={m.key} className="meter-guide-card">
                <div className="meter-guide-head">
                  <span className="meter-guide-title">{meterLabel(m.key)}</span>
                  <Glyph name={METER_GLYPH[m.key]} size={21} />
                </div>
                <p className="small muted">{m.text}</p>
                <span className="meter-guide-range">0 — 100</span>
              </div>
            ))}
          </div>
        </section>

        <figure className="plate-figure codex-figure">
          <div className="plate-img">
            <img src="/plates/quill.jpg" alt="A quill in a pewter inkwell beside an open ledger of tallies." />
          </div>
          <figcaption><span className="kicker">Plate IV</span> The record, kept in numbers.</figcaption>
        </figure>
        </div>

        <section className="panel panel-pad" style={{ marginTop: 18 }}>
          <h2 className="codex-h">One round, step by step</h2>
          <ol className="codex-steps">
            <li><strong>You act.</strong> Pick a target, a motion, then seal.</li>
            <li><strong>Rivals talk.</strong> Public lines. Not always true.</li>
            <li><strong>Rivals act.</strong> Trait weights, adjusted by the board.</li>
            <li><strong>Pacts age.</strong> One round each. At zero they end.</li>
            <li><strong>Upkeep.</strong> You pay 3, rivals pay 2.</li>
            <li><strong>Score.</strong> After the last round, highest takes the chair.</li>
          </ol>
          <p className="small muted" style={{ marginBottom: 0 }}>
            A rival broken under 45 total power leaves the council and sits last.
          </p>
        </section>

        <section style={{ marginTop: 26 }}>
          <h2 className="codex-h">The twelve actions</h2>
          <p className="small muted codex-lede">
            Guaranteed numbers. Risks in the last column.
          </p>
          {ACTION_GROUPS.map((group) => (
            <div key={group.label} className="codex-group">
              <h3 className="codex-group-h">{group.label} <span className="muted small">— {group.hint}</span></h3>
              <div className="tbl-scroll">
                <table className="tbl codex-table">
                  <thead>
                    <tr>
                      <th scope="col">Motion</th>
                      <th scope="col">You</th>
                      <th scope="col">Rival</th>
                      <th scope="col">Trust</th>
                      <th scope="col">Risk</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.ids.map((id) => {
                      const a = ACTIONS.find((x) => x.id === id);
                      const f = ACTION_FACTS[id];
                      if (!a) return null;
                      const number = MOTION_NUMBER[id];
                      return (
                        <tr key={id}>
                          <td>
                            <span className="codex-action">
                              <Glyph name={ACTION_GLYPH[id]} size={16} />
                              <span className="codex-num">{roman(number)}</span>
                              {a.name}
                            </span>
                            {f.needsTarget && <span className="codex-needs">needs a rival</span>}
                          </td>
                          <td><DeltaChips delta={f.player} empty="—" /></td>
                          <td className="muted">{f.target ? <DeltaChips delta={f.target} empty="—" /> : '—'}</td>
                          <td className="gold">
                            {f.trust !== undefined ? `${f.trust > 0 ? '+' : ''}${f.trust}` : '—'}
                            {id === 'showMercy' && <span className="small muted"> if named</span>}
                          </td>
                          <td className="muted small">
                            {f.risk && <div className="codex-risk">{f.risk}</div>}
                            {f.pact && <div className="codex-risk">{f.pact}</div>}
                            {!f.risk && !f.pact && '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </section>

        <section style={{ marginTop: 30 }}>
          <h2 className="codex-h">The six tempers</h2>
          <p className="small muted codex-lede">
            Base odds, before the board adjusts them.
          </p>
          <div className="trait-grid">
            {TRAIT_KEYS.map((t) => {
              const leans = traitLeans(t);
              const max = Math.max(...leans.map((l) => l.pct), 1);
              return (
                <div key={t} className="panel panel-pad trait-card">
                  <div className="trait-head">
                    <Glyph name={TRAIT_GLYPH[t]} size={20} />
                    <h3 className="trait-name">{TRAITS[t].label}</h3>
                  </div>
                  <p className="small muted trait-agenda">{TRAIT_AGENDA[t]}</p>
                  <ul className="trait-bars">
                    {leans.map((l) => (
                      <li key={l.name} className="trait-bar">
                        <span>{l.name}</span>
                        <span className="trait-track"><span style={{ width: `${Math.round((l.pct / max) * 100)}%` }} /></span>
                        <strong>{l.pct}%</strong>
                      </li>
                    ))}
                  </ul>
                  <p className="small muted trait-pact"><strong className="codex-label">Pacts:</strong> {PACT_RISK[t]}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="panel panel-pad" style={{ marginTop: 26 }}>
          <h2 className="codex-h">Trust and pacts</h2>
          <div className="codex-two">
            <div>
              <p className="small muted" style={{ lineHeight: 1.6 }}>
                Trust runs from −100 to +100. Only positive trust adds to your score.
              </p>
              <table className="tbl codex-table trust-table" style={{ minWidth: 0 }}>
                <thead><tr><th scope="col">Trust</th><th scope="col">Band</th><th scope="col">Meaning</th></tr></thead>
                <tbody>
                  {TRUST_BANDS.map((b) => (
                    <tr key={b.label}>
                      <td>{b.range}</td>
                      <td className="gold">{b.label}</td>
                      <td className="muted small">{b.hint}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div>
              <h3 className="codex-sub">How a pact works</h3>
              <ul className="score-list">
                <li><strong>Forge Alliance</strong>: 3 rounds, +22 trust.</li>
                <li><strong>Marriage Pact</strong>: 4 rounds, +35, costs 6 gold.</li>
                <li><strong>Honor the Pact</strong>: +18, or a 2-round pact if none.</li>
                <li>Betrayal: <strong>−28</strong>, or <strong>−45</strong> under a pact.</li>
                <li>Pacts age one round each turn.</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="panel panel-pad" style={{ marginTop: 18 }}>
          <h2 className="codex-h">How a rival chooses</h2>
          <p className="small muted">Trait weights, then board adjustments, then a weighted draw. This is the whole AI.</p>
          <ul className="score-list codex-adjust">
            <li>Treasury under 20 → taxes +5.</li>
            <li>Legions under 20 → forts +4.</li>
            <li>Pact active → honor +5; a schemer's betrayal +7.</li>
            <li>Trust under −40 → war +4, seizure +3.</li>
            <li>Your power under 120 → seizure +3, betrayal +2.</li>
          </ul>
          <p className="small muted" style={{ marginBottom: 0 }}>
            Top weight ÷ total is the lean on the dossier.
          </p>
        </section>

        <section className="panel panel-pad" style={{ marginTop: 18 }}>
          <h2 className="codex-h">Your score, exactly</h2>
          <div className="formula">
            <div><span className="formula-big">×1.2</span><span className="kicker">Power</span></div>
            <div><span className="formula-big">×0.6</span><span className="kicker">Positive trust</span></div>
            <div><span className="formula-big">−25</span><span className="kicker">Each betrayal</span></div>
            <div><span className="formula-big">−15</span><span className="kicker">Each bluff</span></div>
          </div>
          <div className="codex-two">
            <p className="small muted" style={{ margin: 0 }}>
              Rivals use power + 30% of positive trust. Your rank counts every rival still in the council.
            </p>
            <div className="codex-example">
              <div className="codex-label">Worked example</div>
              <div className="codex-example-row"><span>Power 160 × 1.2</span><strong>192</strong></div>
              <div className="codex-example-row"><span>Trust 120 × 0.6</span><strong>+72</strong></div>
              <div className="codex-example-row"><span>1 betrayal × 25</span><strong>−25</strong></div>
              <div className="codex-example-row"><span>2 bluffs caught × 15</span><strong>−30</strong></div>
              <div className="codex-example-row total"><span>Council score</span><strong>209</strong></div>
            </div>
          </div>
        </section>

        <section style={{ marginTop: 26 }}>
          <h2 className="codex-h">Questions players ask</h2>
          <div className="faq">
            <details className="faq-item">
              <summary>Can I undo a sealed turn?</summary>
              <p>No. The preview shows every number before you seal.</p>
            </details>
            <details className="faq-item">
              <summary>Why did a rival break our pact?</summary>
              <p>Schemers and the greedy carry betrayal weight. Honorable and pious rivals never do.</p>
            </details>
            <details className="faq-item">
              <summary>Why did I lose with more power?</summary>
              <p>Trust adds up to 60 points per friendly rival. Betrayals cost 25 each.</p>
            </details>
            <details className="faq-item">
              <summary>Does my run save if I close the tab?</summary>
              <p>Yes, in this browser. No account, no server copy.</p>
            </details>
            <details className="faq-item">
              <summary>Is this using a live AI model?</summary>
              <p>No. The rivals are weighted rules in your browser. VexAI could write the bluffs in a full build.</p>
            </details>
            <details className="faq-item">
              <summary>Is this Game of Thrones?</summary>
              <p>No. All names, houses and plates are original.</p>
            </details>
          </div>
        </section>

        <div className="cta-band panel" style={{ marginTop: 30 }}>
          <div>
            <h2>Now use it.</h2>
            <p className="muted small" style={{ margin: 0 }}>Read the preview before you seal. That is the skill.</p>
          </div>
          <div className="cta-actions">
            <Link to="/play" className="btn">Open the council</Link>
            <Link to="/rules" className="btn btn-ghost">The short rules</Link>
          </div>
        </div>
      </div>
    </>
  );
}
