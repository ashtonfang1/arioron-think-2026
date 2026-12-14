import GameEditor from '../components/GameEditor';
import { Link } from '../router';
import type { CouncilConfig } from '../game/types';
import type { Run } from '../game/storage';

interface Props {
  config: CouncilConfig;
  run: Run | null;
  onChange: (config: CouncilConfig) => void;
  onPlay: () => void;
  onReset: () => void;
}

export default function Council({ config, run, onChange, onPlay, onReset }: Props) {
  const live = run && run.state.phase === 'playing';
  return (
    <>
      <div className="wrap page-head">
        <div className="kicker">Council editor</div>
        <h1 className="page-title">Build your own council</h1>
        <p className="lede" style={{ marginBottom: 0 }}>
          Change the rules, rename every rival, pick a new trait, or add up to eight rivals. Everything saves in your
          browser as you type.
        </p>
        {live && (
          <div className="notice">
            A run is live. Changes on this page apply to your next run. <Link to="/play">Back to the run →</Link>
          </div>
        )}
      </div>
      <GameEditor config={config} onChange={onChange} onPlay={onPlay} onReset={onReset} />
    </>
  );
}
