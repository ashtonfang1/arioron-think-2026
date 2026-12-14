import { useEffect, useState } from 'react';
import { Link } from '../router';
import { ROUTES } from '../routes';
import { playerScore } from '../game/engine';
import type { Run } from '../game/storage';
import Seal from './Seal';

interface Props {
  path: string;
  run: Run | null;
  onStart: () => void;
}

export default function SiteHeader({ path, run, onStart }: Props) {
  const [open, setOpen] = useState(false);
  const live = run && run.state.phase === 'playing' ? run : null;

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Link to="/" className="brand">
          <Seal text="IC" size={32} wax />
          <span className="brand-name">The Iron Council</span>
        </Link>
        <nav className="nav nav-desktop" aria-label="Main">
          {ROUTES.map((n) => (
            <Link
              key={n.path}
              to={n.path}
              className={`navlink ${path === n.path ? 'active' : ''}`}
              aria-current={path === n.path ? 'page' : undefined}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="topbar-right">
          {live && (
            <Link to="/play" className="status-chip hide-sm" title="Back to your run">
              Round {live.state.round}/{live.state.maxRounds} · {playerScore(live.state)} pts
            </Link>
          )}
          {!live && (
            <button type="button" className="btn btn-small hide-sm" onClick={onStart}>
              Take a seat
            </button>
          )}
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile">
          {ROUTES.map((n) => (
            <Link
              key={n.path}
              to={n.path}
              className={`mobile-link ${path === n.path ? 'active' : ''}`}
              aria-current={path === n.path ? 'page' : undefined}
            >
              {n.label}
            </Link>
          ))}
          {live ? (
            <Link to="/play" className="mobile-run">
              Round {live.state.round} of {live.state.maxRounds} · {playerScore(live.state)} pts — back to the chamber →
            </Link>
          ) : (
            <button type="button" className="btn btn-small" onClick={onStart}>
              Take a seat
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
