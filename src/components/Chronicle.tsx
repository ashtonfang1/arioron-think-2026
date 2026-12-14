import { useMemo, useState } from 'react';
import type { GameState, RivalConfig } from '../game/types';
import { roman, TONE_MARKS } from '../game/marks';
import Seal from './Seal';

type Entry = GameState['log'][number];
type Tone = Entry['tone'] | 'all';

const FILTERS: { id: Tone; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'betrayal', label: 'Betrayals' },
  { id: 'bad', label: 'Setbacks' },
  { id: 'good', label: 'Wins' },
];

/** The minutes, grouped by round. Filter them to find the knives. */
export default function Chronicle({ entries, rivals }: { entries: Entry[]; rivals: RivalConfig[] }) {
  const [filter, setFilter] = useState<Tone>('all');
  const nameFor = (id: string) => (id === 'player' ? 'You' : rivals.find((r) => r.id === id)?.name ?? id);
  const rivalFor = (id: string) => rivals.find((r) => r.id === id);

  const bodyFor = (text: string, actorId: string) => {
    if (actorId === 'player') {
      const rest = text.startsWith('You ') ? text.slice(4) : text;
      return rest.charAt(0).toUpperCase() + rest.slice(1);
    }
    const name = nameFor(actorId);
    if (text.startsWith(`${name}:`)) return text.slice(name.length + 1).trim();
    if (text.startsWith(`${name} `)) {
      const rest = text.slice(name.length + 1);
      return rest.charAt(0).toUpperCase() + rest.slice(1);
    }
    return text;
  };

  const byRound = useMemo(() => {
    const shown = filter === 'all' ? entries : entries.filter((e) => e.tone === filter);
    const map = new Map<number, Entry[]>();
    shown.forEach((e) => {
      const list = map.get(e.round) ?? [];
      list.push(e);
      map.set(e.round, list);
    });
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [entries, filter]);

  const betrayals = entries.filter((e) => e.tone === 'betrayal').length;

  return (
    <div className="chronicle">
      <div className="chronicle-head">
        <div>
          <div className="kicker">The record</div>
          <h3 className="chronicle-title">Minutes of the council</h3>
          <p className="muted small" style={{ margin: 0 }}>
            Newest sitting first. Scroll for earlier sittings.{' '}
            {betrayals > 0 && `${betrayals} betrayal${betrayals === 1 ? '' : 's'} recorded.`}
          </p>
        </div>
        <div className="chronicle-filters" role="group" aria-label="Filter the minutes">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`filter-btn ${filter === f.id ? 'on' : ''}`}
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="log-scroll" tabIndex={0} role="region" aria-label="Minutes of the council">
        {byRound.length === 0 ? (
          <p className="muted small" style={{ margin: 0 }}>
            {entries.length === 0
              ? 'The minutes are blank. Seal the first order and the clerk begins to write.'
              : 'Nothing of that kind is recorded. Try another filter.'}
          </p>
        ) : (
          byRound.map(([round, list]) => (
            <section key={round} className="round-group">
              <h4 className="round-head">Round {roman(round)}</h4>
              {list.map((e, i) => {
                const rival = rivalFor(e.actorId);
                return (
                  <div key={`${e.round}-${i}-${e.actorId}`} className={`log-item log-${e.tone}`}>
                    <div className="log-source">
                      {e.actorId === 'player'
                        ? <span className="log-player">You</span>
                        : rival
                          ? <><Seal text={rival.sigil} fallback={rival.name} color={rival.color} size={20} /><span style={{ color: rival.color }}>{nameFor(e.actorId)}</span></>
                          : <span>{nameFor(e.actorId)}</span>}
                      <span className={`log-mark mark-${e.tone}`} aria-hidden="true">{TONE_MARKS[e.tone]}</span>
                    </div>
                    <span>{bodyFor(e.text, e.actorId)}</span>
                  </div>
                );
              })}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
