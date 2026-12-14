import type { ActionId } from '../game/types';
import { ACTIONS, ACTION_GROUPS, MOTION_NUMBER } from '../game/data';
import { ACTION_FACTS } from '../game/insight';
import { roman } from '../game/marks';
import DeltaChips from './DeltaChips';
import Glyph, { ACTION_GLYPH } from './Glyph';

interface Props {
  selected: ActionId | null;
  onSelect: (id: ActionId) => void;
}

export default function ActionGrid({ selected, onSelect }: Props) {
  return (
    <div className="action-groups">
      {ACTION_GROUPS.map((group) => (
        <section key={group.label} className="action-group">
          <div className="action-group-head">
            <h3>{group.label}</h3>
            <span className="small muted">{group.hint}</span>
          </div>
          <div className="motions">
            {group.ids.map((id) => {
              const a = ACTIONS.find((x) => x.id === id);
              if (!a) return null;
              const facts = ACTION_FACTS[id];
              const number = MOTION_NUMBER[id];
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onSelect(a.id)}
                  className={`motion ${selected === a.id ? 'sel' : ''}`}
                  aria-pressed={selected === a.id}
                >
                  <span className="motion-mark" aria-hidden="true">
                    <Glyph name={ACTION_GLYPH[a.id]} size={20} />
                    <span className="motion-roman">{roman(number)}</span>
                  </span>
                  <span className="motion-body">
                    <span className="motion-head">
                      <span className="motion-name">{a.name}</span>
                      {facts.needsTarget && <span className="motion-tag">needs a rival</span>}
                    </span>
                    <span className="motion-desc small muted">{a.desc}</span>
                    <span className="motion-fx">
                      <span className="motion-fx-label">For you</span>
                      <DeltaChips delta={facts.player} empty="No meter gain" />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
