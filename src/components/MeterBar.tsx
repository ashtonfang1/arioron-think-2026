import type { Meters } from '../game/types';
import { meterLabel } from '../game/engine';
import Glyph, { METER_GLYPH } from './Glyph';

/** Printing inks, dark enough to read on cream paper. */
const COLORS: Record<keyof Meters, string> = {
  treasury: '#8a6a23',
  legions: '#8e2f22',
  faith: '#a34a2b',
  renown: '#2f4a3f',
};

export default function MeterBar({ meters, compact = false }: { meters: Meters; compact?: boolean }) {
  const keys = Object.keys(meters) as (keyof Meters)[];
  return (
    <div className={`meters ${compact ? 'meters-compact' : ''}`.trim()}>
      {keys.map((k) => (
        <div key={k} className="meter-row">
          <div className="meter-head">
            <span className="meter-name">
              <span style={{ color: COLORS[k] }}><Glyph name={METER_GLYPH[k]} size={compact ? 11 : 13} /></span>
              {meterLabel(k)}
            </span>
            <strong style={{ color: COLORS[k] }}>{meters[k]}</strong>
          </div>
          <div className="meter-track">
            <div className="meter-fill" style={{ width: `${meters[k]}%`, background: COLORS[k] }} />
          </div>
        </div>
      ))}
    </div>
  );
}
