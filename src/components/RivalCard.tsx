import type { RivalConfig, Meters } from '../game/types';
import { trustLabel, meterTotal } from '../game/engine';
import { TRAITS } from '../game/data';
import { portraitFor } from '../game/portraits';
import MeterBar from './MeterBar';
import Seal from './Seal';

interface Props {
  rival: RivalConfig;
  meters: Meters;
  trust: number;
  pact: boolean;
  pactLeft: number;
  eliminated: boolean;
  selected: boolean;
  lean?: { name: string; chance: number } | null;
  onSelect: () => void;
  onInspect: () => void;
}

export default function RivalCard({
  rival, meters, trust, pact, pactLeft, eliminated, selected, lean, onSelect, onInspect,
}: Props) {
  const total = meterTotal(meters);
  const trait = TRAITS[rival.trait];
  const portrait = portraitFor(rival.id);

  return (
    <div className={`rival-card ${selected ? 'selected' : ''}`} style={{ opacity: eliminated ? 0.55 : 1 }}>
      <div className="rival-top">
        <button
          type="button"
          onClick={onSelect}
          disabled={eliminated}
          className="rival-select"
          aria-pressed={selected}
          aria-label={`${selected ? 'Untarget' : 'Target'} ${rival.name}`}
        >
          {portrait
            ? <span className="rival-portrait" style={{ borderColor: rival.color }}><img src={portrait} alt="" loading="lazy" /></span>
            : <Seal text={rival.sigil} fallback={rival.name} color={rival.color} size={58} />}
          <span className="rival-id">
            <span className="rival-name">{rival.name}</span>
            <span className="muted small rival-sub">“{rival.epithet}” · {rival.house}</span>
            <span className="small rival-title" style={{ color: rival.color }}>{rival.title}</span>
          </span>
          <span className="rival-power">
            <strong>{total}</strong>
            <span className="muted">power</span>
          </span>
        </button>
      </div>

      <div className="rival-body">
        <div className="rival-pills">
          {eliminated && <span className="pill pill-out">Out of council</span>}
          {pact && !eliminated && <span className="pill pill-pact">Pact · {pactLeft} left</span>}
          {trust <= -40 && !eliminated && <span className="pill pill-war">Hostile · war risk</span>}
          {trust >= 40 && !eliminated && <span className="pill pill-pact">{trustLabel(trust)}</span>}
          {selected && <span className="pill pill-you">Named</span>}
        </div>

        <p className="rival-bio small">{rival.bio}</p>
        <div className="small rival-trait">
          <span className="muted">Temper: </span>
          <span style={{ color: rival.color }}>{trait.label}</span>
          <span className="muted"> — {trait.desc}</span>
        </div>

        {lean && !eliminated && (
          <div className="rival-lean small">
            Next likely: <strong>{lean.name}</strong> <span className="muted">({lean.chance}%)</span>
          </div>
        )}

        <MeterBar meters={meters} compact />
        <div className="rival-trust">
          <span className="muted">Trust in you</span>
          <strong className={trust > 0 ? 'trust-up' : trust < 0 ? 'trust-down' : ''}>
            {trust > 0 ? '+' : ''}{trust} · {trustLabel(trust)}
          </strong>
        </div>
        <button type="button" className="rival-link small" onClick={onInspect}>
          Open the dossier →
        </button>
      </div>
    </div>
  );
}
