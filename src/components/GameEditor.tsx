import { useRef, useState } from 'react';
import type { CouncilConfig, MeterKey, RivalConfig, TraitKey } from '../game/types';
import { TRAITS, TRAIT_KEYS, DEFAULT_COUNCIL, emptyRival } from '../game/data';
import { meterLabel } from '../game/engine';
import { normalizeConfig } from '../game/storage';
import MeterBar from './MeterBar';
import Seal from './Seal';

interface Props {
  config: CouncilConfig;
  onChange: (config: CouncilConfig) => void;
  onPlay: () => void;
  onReset: () => void;
}

const METER_KEYS: MeterKey[] = ['treasury', 'legions', 'faith', 'renown'];

export default function GameEditor({ config, onChange, onPlay, onReset }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);

  const patchRival = (id: string, patch: Partial<RivalConfig>) => {
    onChange({ ...config, rivals: config.rivals.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
  };
  const patchStart = (id: string, key: MeterKey, value: number) => {
    onChange({
      ...config,
      rivals: config.rivals.map((r) => (r.id === id ? { ...r, start: { ...r.start, [key]: value } } : r)),
    });
  };
  const patchPlayerStart = (key: MeterKey, value: number) => {
    onChange({ ...config, playerStart: { ...config.playerStart, [key]: value } });
  };
  const addRival = () => {
    if (config.rivals.length >= 8) return;
    const taken = new Set(config.rivals.map((r) => r.id));
    let n = config.rivals.length + 1;
    while (taken.has(`rival-${n}`)) n += 1;
    onChange({ ...config, rivals: [...config.rivals, emptyRival(`rival-${n}`)] });
  };
  const removeRival = (id: string) => {
    if (config.rivals.length <= 2) {
      setNote('Keep at least two rivals — a council needs someone to argue with.');
      return;
    }
    setNote(null);
    onChange({ ...config, rivals: config.rivals.filter((r) => r.id !== id) });
  };

  const download = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'iron-council.json';
    a.click();
    URL.revokeObjectURL(url);
    setNote('Council saved as iron-council.json. Share it — or load it on another device.');
  };

  const upload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        onChange(normalizeConfig(JSON.parse(String(reader.result))));
        setNote(`Loaded ${file.name}.`);
      } catch {
        setNote('That file is not a council file. Use a file this editor saved.');
      }
    };
    reader.readAsText(file);
  };

  const powerOf = (r: RivalConfig) => r.start.treasury + r.start.legions + r.start.faith + r.start.renown;

  return (
    <div className="wrap editor-page">
      <div className="panel panel-pad" style={{ display: 'grid', gap: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 18 }}>
          <div className="field">
            <label htmlFor="rounds">Rounds per game: <strong className="accent">{config.rounds}</strong></label>
            <input
              id="rounds"
              type="range"
              min={4}
              max={20}
              value={config.rounds}
              onChange={(e) => onChange({ ...config, rounds: Number(e.target.value) })}
            />
            <span className="muted small">Short (4) is brutal. Long (20) rewards patience and pacts.</span>
          </div>

          <div>
            <div className="small muted" style={{ marginBottom: 8 }}>Your starting power</div>
            <div style={{ display: 'grid', gap: 8 }}>
              {METER_KEYS.map((k) => (
                <div key={k} className="range-row">
                  <span className="small" style={{ width: 92 }}>{meterLabel(k)}</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={config.playerStart[k]}
                    aria-label={`Your starting ${meterLabel(k)}`}
                    onChange={(e) => patchPlayerStart(k, Number(e.target.value))}
                  />
                  <strong className="small" style={{ width: 28, textAlign: 'right' }}>{config.playerStart[k]}</strong>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="small muted" style={{ marginBottom: 8 }}>This council at a glance</div>
            <MeterBar meters={config.playerStart} compact />
            <div className="small muted" style={{ marginTop: 10, lineHeight: 1.5 }}>
              {config.rivals.length} rivals · strongest has {Math.max(...config.rivals.map(powerOf))} total power.
              Average rival power {Math.round(config.rivals.reduce((s, r) => s + powerOf(r), 0) / config.rivals.length)}.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', borderTop: '1px solid var(--line)', paddingTop: 16 }}>
          <button type="button" className="btn btn-ghost btn-small" onClick={addRival} disabled={config.rivals.length >= 8}>
            + Add rival ({config.rivals.length}/8)
          </button>
          <button type="button" className="btn btn-ghost btn-small" onClick={download}>Download JSON</button>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => fileRef.current?.click()}>Load JSON</button>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => { onReset(); setNote('Back to the original council.'); }}>
            Reset defaults
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }}
          />
        </div>
        {note && <div className="small accent" role="status" aria-live="polite">{note}</div>}
      </div>

      <div className="editor-grid" style={{ marginTop: 18 }}>
        {config.rivals.map((r) => (
          <div key={r.id} className="panel panel-pad">
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
              <Seal text={r.sigil} fallback={r.name} color={r.color} size={42} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.name || 'Unnamed rival'}</div>
                <div className="muted small">{TRAITS[r.trait].label} · {powerOf(r)} power</div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => removeRival(r.id)}
                aria-label={`Remove ${r.name}`}
              >
                Remove
              </button>
            </div>

            <div style={{ display: 'grid', gap: 10 }}>
              <div className="field">
                <label htmlFor={`name-${r.id}`}>Name</label>
                <input id={`name-${r.id}`} className="input" value={r.name} maxLength={40}
                  onChange={(e) => patchRival(r.id, { name: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '96px 1fr', gap: 10 }}>
                <div className="field">
                  <label htmlFor={`sigil-${r.id}`}>Monogram</label>
                  <input id={`sigil-${r.id}`} className="input" value={r.sigil} maxLength={2}
                    onChange={(e) => patchRival(r.id, { sigil: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor={`epithet-${r.id}`}>Epithet</label>
                  <input id={`epithet-${r.id}`} className="input" value={r.epithet} maxLength={40}
                    onChange={(e) => patchRival(r.id, { epithet: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label htmlFor={`house-${r.id}`}>House</label>
                  <input id={`house-${r.id}`} className="input" value={r.house} maxLength={40}
                    onChange={(e) => patchRival(r.id, { house: e.target.value })} />
                </div>
                <div className="field">
                  <label htmlFor={`title-${r.id}`}>Title</label>
                  <input id={`title-${r.id}`} className="input" value={r.title} maxLength={48}
                    onChange={(e) => patchRival(r.id, { title: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`trait-${r.id}`}>Trait (this sets how they think)</label>
                <select
                  id={`trait-${r.id}`}
                  className="select"
                  value={r.trait}
                  onChange={(e) => patchRival(r.id, { trait: e.target.value as TraitKey })}
                >
                  {TRAIT_KEYS.map((t) => (
                    <option key={t} value={t}>{TRAITS[t].label} — {TRAITS[t].desc}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor={`bio-${r.id}`}>One-line story</label>
                <textarea id={`bio-${r.id}`} className="input" rows={2} value={r.bio} maxLength={220}
                  onChange={(e) => patchRival(r.id, { bio: e.target.value })} />
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                {METER_KEYS.map((k) => (
                  <div key={k} className="range-row">
                    <span className="small" style={{ width: 92 }}>{meterLabel(k)}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={r.start[k]}
                      aria-label={`${r.name} starting ${meterLabel(k)}`}
                      onChange={(e) => patchStart(r.id, k, Number(e.target.value))}
                    />
                    <strong className="small" style={{ width: 28, textAlign: 'right' }}>{r.start[k]}</strong>
                  </div>
                ))}
              </div>
              <div className="field">
                <label htmlFor={`color-${r.id}`}>House ink</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id={`color-${r.id}`}
                    type="color"
                    value={r.color}
                    style={{ width: 46, height: 38, background: 'transparent', border: '1px solid var(--rule-strong)', borderRadius: 0 }}
                    onChange={(e) => patchRival(r.id, { color: e.target.value })}
                  />
                  <input className="input" value={r.color} maxLength={7}
                    aria-label={`${r.name} colour hex`}
                    onChange={(e) => patchRival(r.id, { color: e.target.value })} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="panel panel-pad" style={{ marginTop: 18, display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="small muted" style={{ maxWidth: 640, lineHeight: 1.5 }}>
          Defaults are the original six. <em>{DEFAULT_COUNCIL.rivals.length} rivals</em>, {DEFAULT_COUNCIL.rounds} rounds.
          Build a council of your own, then play it straight away. Every change saves in this browser as you type.
        </div>
        <button type="button" className="btn" onClick={onPlay}>Play this council</button>
      </div>
    </div>
  );
}
