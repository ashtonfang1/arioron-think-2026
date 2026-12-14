import { Link } from '../router';
import { ROUTES } from '../routes';
import Seal from './Seal';

export default function SiteFooter() {
  return (
    <footer className="footer-note">
      <div className="wrap footer-inner">
        <div>
          <div className="brand footer-brand">
            <Seal text="IC" size={30} wax />
            <span className="brand-name">The Iron Council</span>
          </div>
          <p className="small muted" style={{ margin: 0, lineHeight: 1.55 }}>
            An original game for Arioron Think 2026. Every house, name and line is invented. All plates are original.
          </p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          {ROUTES.map((n) => (
            <Link key={n.path} to={n.path}>{n.label}</Link>
          ))}
        </nav>
        <div className="small muted footer-colophon">
          <p style={{ margin: '0 0 6px' }}>Set in Playfair Display and Spectral.</p>
          <p style={{ margin: '0 0 6px' }}>React and TypeScript. No account, no install.</p>
          <p style={{ margin: 0 }}>Printed in your browser.</p>
        </div>
      </div>
    </footer>
  );
}
