import { Link } from '../router';
import Glyph from '../components/Glyph';

export default function About() {
  return (
    <>
      <div className="wrap page-head">
        <div className="kicker">Colophon</div>
        <h1 className="page-title">Printed, not borrowed.</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          An original court game, set in ink on paper.
        </p>
      </div>

      <div className="wrap" style={{ paddingBottom: 80 }}>
        <figure className="front-plate about-plate">
          <img src="/hero.jpg" alt="The council chamber at Ironhold: an empty throne, a long table and tall windows." />
          <figcaption><span className="kicker">Plate I</span> The chamber at Ironhold. Original plate made for this edition.</figcaption>
        </figure>

        <div className="plate-band about-plates">
          <figure className="plate-card">
            <div className="plate-img"><img src="/plates/realm.jpg" alt="Engraved map of the realm." loading="lazy" /></div>
            <figcaption className="plate-card-body">
              <div className="plate-card-num">Plate II</div>
              <p className="small muted">The realm.</p>
            </figcaption>
          </figure>
          <figure className="plate-card">
            <div className="plate-img"><img src="/plates/quill.jpg" alt="A quill and ledger." loading="lazy" /></div>
            <figcaption className="plate-card-body">
              <div className="plate-card-num">Plate IV</div>
              <p className="small muted">The record.</p>
            </figcaption>
          </figure>
          <figure className="plate-card">
            <div className="plate-img"><img src="/plates/crown.jpg" alt="An iron crown on a cushion beside a dagger." loading="lazy" /></div>
            <figcaption className="plate-card-body">
              <div className="plate-card-num">Plate VII</div>
              <p className="small muted">The chair.</p>
            </figcaption>
          </figure>
        </div>

        <div className="about-columns">
          <div>
            <div className="kicker">The game</div>
            <h2 className="section-title">Made here. Every mark.</h2>
            <div className="notes">
              <div className="note">
                <Glyph name="seal" size={22} />
                <div><h3>An original court.</h3><p className="small muted">Every house, name and line is invented.</p></div>
              </div>
              <div className="note">
                <Glyph name="quill" size={22} />
                <div><h3>Printed plates.</h3><p className="small muted">Paper, ink, wax, Roman numerals. No stock art.</p></div>
              </div>
              <div className="note">
                <Glyph name="coin" size={22} />
                <div><h3>No account.</h3><p className="small muted">React and TypeScript. Your run saves in this browser.</p></div>
              </div>
            </div>
          </div>

          <div>
            <div className="kicker">The brief</div>
            <h2 className="section-title">Arioron Think 2026</h2>
            <ul className="score-list">
              <li>Originality <strong>30%</strong></li>
              <li>Creative use of technology <strong>30%</strong></li>
              <li>Impact and usefulness <strong>20%</strong></li>
              <li>Execution and demo <strong>20%</strong></li>
            </ul>
            <p className="small muted">
              Deadline <strong className="ink-strong">17 Dec 2026</strong>. VexAI use is encouraged, not required.
            </p>
            <div className="notice" style={{ marginTop: 4 }}>
              No live AI runs the rivals. In a full build, VexAI / VexAPI could write the bluffs.
            </div>
          </div>
        </div>

        <div className="about-links">
          <a className="btn btn-ghost" href="https://arioron-think-2026.devpost.com/" target="_blank" rel="noreferrer">
            Devpost page ↗
          </a>
          <a className="btn btn-ghost" href="https://www.ticketase.com/events/arioron-think-2026" target="_blank" rel="noreferrer">
            Register on Ticketase ↗
          </a>
          <a className="btn btn-ghost" href="https://instagram.com/arioronthink2026" target="_blank" rel="noreferrer">
            Instagram @arioronthink2026 ↗
          </a>
        </div>

        <div className="cta-band">
          <div>
            <div className="kicker">The chair is empty</div>
            <h2>Play the council.</h2>
            <p className="muted small" style={{ margin: 0 }}>All characters and plates are original.</p>
          </div>
          <div className="cta-actions">
            <Link to="/play" className="btn">Open the chamber</Link>
            <Link to="/rules" className="btn btn-ghost">Standing orders</Link>
          </div>
        </div>
      </div>
    </>
  );
}
