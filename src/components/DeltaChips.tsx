import type { Meters, MeterKey } from '../game/types';
import { meterLabel } from '../game/engine';

const KEYS: MeterKey[] = ['treasury', 'legions', 'faith', 'renown'];

interface Props {
  delta: Partial<Meters>;
  /** Text to show when every value is zero. */
  empty?: string;
  className?: string;
}

/** Signed meter change, printed as "+14 Treasury". Words, not icons. */
export default function DeltaChips({ delta, empty = 'No meter change', className = '' }: Props) {
  const keys = KEYS.filter((k) => (delta[k] ?? 0) !== 0);
  if (!keys.length) return <span className="small muted">{empty}</span>;
  return (
    <span className={`deltas ${className}`.trim()}>
      {keys.map((k) => {
        const v = delta[k] ?? 0;
        return (
          <span key={k} className={`delta ${v > 0 ? 'up' : 'down'}`} title={meterLabel(k)}>
            <b>{v > 0 ? '+' : '−'}{Math.abs(v)}</b> {meterLabel(k)}
          </span>
        );
      })}
    </span>
  );
}
