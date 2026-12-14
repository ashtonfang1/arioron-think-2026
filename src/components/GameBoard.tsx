import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameState, ActionId, CouncilConfig } from '../game/types';
import { ACTIONS, MOTION_NUMBER } from '../game/data';
import { meterTotal, trustLabel, rankOfPlayer, playerScore } from '../game/engine';
import { bandFor, previewAction, rivalRead, TARGETED } from '../game/insight';
import { roman } from '../game/marks';
import RivalCard from './RivalCard';
import ActionGrid from './ActionGrid';
import MeterBar from './MeterBar';
import Chronicle from './Chronicle';
import GameOver from './GameOver';
import RivalSheet from './RivalSheet';
import ScoreBreakdown from './ScoreBreakdown';
import DeltaChips from './DeltaChips';
import Seal from './Seal';
import { Link } from '../router';

interface Props {
  state: GameState;
  config: CouncilConfig;
  onTurn: (action: ActionId, targetId: string | null) => void;
  onRestart: () => void;
}

function shortName(name: string): string {
  const words = name.trim().split(/\s+/);
  return words.slice(0, 2).join(' ') || 'Rival';
}

export default function GameBoard({ state, config, onTurn, onRestart }: Props) {
  const [action, setAction] = useState<ActionId | null>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [inspectId, setInspectId] = useState<string | null>(null);
  const [armedBetrayal, setArmedBetrayal] = useState(false);
  const turnRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLButtonElement | null>(null);
  const chipRowRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | null>(null);

  // A new run remounts the board (Play keys it by run id), so a pending seal
  // can never land on a different run.
  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  // A target can leave the council mid-run. Do not keep aiming at them.
  useEffect(() => {
    if (targetId && state.eliminated.includes(targetId)) setTargetId(null);
  }, [state.eliminated, targetId]);

  // A new choice is a new decision. Never keep a pact-break armed.
  useEffect(() => {
    setArmedBetrayal(false);
  }, [action, targetId]);

  const actionDef = useMemo(() => ACTIONS.find((a) => a.id === action) ?? null, [action]);
  const actionNumber = action ? MOTION_NUMBER[action] : 0;
  const target = targetId ? config.rivals.find((r) => r.id === targetId) ?? null : null;
  const councilSize = config.rivals.length + 1;
  const playerRank = rankOfPlayer(state, config);
  const score = playerScore(state);
  const lastLine = state.log.length ? state.log[state.log.length - 1] : null;
  const preview = useMemo(
    () => (action ? previewAction(state, action, targetId, config) : null),
    [state, action, targetId, config],
  );
  const leans = useMemo(() => {
    const map: Record<string, { name: string; chance: number } | null> = {};
    config.rivals.forEach((r) => {
      const read = rivalRead(r.id, state, config);
      map[r.id] = read ? { name: read.name, chance: read.chance } : null;
    });
    return map;
  }, [state, config]);

  const breakingPact = Boolean(action === 'betray' && target && state.pact[target.id]);
  const canSeal = Boolean(action) && (!preview?.needsTarget || Boolean(targetId)) && !busy;

  // Escape backs out of the current choice, like closing a panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || inspectId) return;
      if (action || targetId) {
        setAction(null);
        setTargetId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [action, targetId, inspectId]);

  function chooseAction(id: ActionId) {
    setAction(id);
    const el = turnRef.current;
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    window.requestAnimationFrame(() => {
      if (TARGETED.has(id) && !targetId) {
        chipRowRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
      } else {
        sealRef.current?.focus({ preventScroll: true });
      }
    });
  }

  function playTurn() {
    if (!action || timer.current !== null) return;
    if (preview?.needsTarget && !targetId) return;
    if (breakingPact && !armedBetrayal) {
      setArmedBetrayal(true);
      return;
    }
    const chosen = action;
    const aim = targetId;
    setBusy(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      onTurn(chosen, aim);
      setAction(null);
      setBusy(false);
    }, 320);
  }

  function sealText(): { label: string; sub: string } {
    if (busy) return { label: 'The council deliberates', sub: 'one moment' };
    if (!action) return { label: 'Choose a motion', sub: 'then seal the turn' };
    if (preview?.needsTarget && !targetId) return { label: 'Name a rival', sub: 'then seal the turn' };
    if (breakingPact && !armedBetrayal) return { label: 'Break the pact', sub: 'click to arm' };
    if (breakingPact && armedBetrayal) return { label: 'Confirm the break', sub: 'there is no return' };
    return { label: 'Seal the turn', sub: `Round ${roman(state.round)}` };
  }

  if (state.phase === 'over') {
    return <GameOver state={state} config={config} onRestart={onRestart} />;
  }

  const targetTrust = target ? state.trust[target.id] ?? 0 : 0;
  const seal = sealText();

  return (
    <>
      <div className="wrap page-head play-head">
        <div className="kicker">The chamber · Order paper</div>
        <h1 className="page-title">Hold the council</h1>
      </div>

      <section className="wrap play-wrap">
        <div className="run-bar">
          <div className="round-block">
            <div className="round-roman" aria-hidden="true">{roman(state.round)}</div>
            <div>
              <div className="kicker">Round {state.round} of {state.maxRounds}</div>
              <div className="round-pips" aria-hidden="true">
                {Array.from({ length: state.maxRounds }).map((_, i) => (
                  <span key={i} className={`round-pip ${i < state.round ? 'done' : ''} ${i === state.round - 1 ? 'now' : ''}`} />
                ))}
              </div>
              <div className="small muted run-bar-note">
                {state.maxRounds - state.round + 1} sitting{state.maxRounds - state.round + 1 === 1 ? '' : 's'} remain
              </div>
            </div>
          </div>
          <div className="run-stats">
            <div><div className="stat-num">{score}</div><div className="muted small">Score</div></div>
            <div><div className="stat-num">{playerRank}<span className="stat-of"> / {councilSize}</span></div><div className="muted small">Standing</div></div>
            <div className="hide-sm"><div className="stat-num">{meterTotal(state.player)}</div><div className="muted small">Power</div></div>
            <div className="hide-sm"><div className={`stat-num ${state.playerBetrayals ? 'stat-bad' : ''}`}>{state.playerBetrayals}</div><div className="muted small">Betrayals</div></div>
          </div>
          <div className="run-actions">
            <Link className="btn btn-ghost btn-small hide-sm" to="/council">Edit council</Link>
            <button type="button" className="btn btn-ghost btn-small" onClick={onRestart}>New run</button>
          </div>
        </div>

        <div className="board">
          <div className="c-turn order-sheet" ref={turnRef}>
            <div className="turn-head">
              <h2>Order of business</h2>
              <div className="turn-steps" aria-hidden="true">
                <span className={target ? 'done' : ''}>I Name</span>
                <span className={action ? 'done' : ''}>II Move</span>
                <span>III Seal</span>
              </div>
            </div>

            <div className="small muted field-label">I. Name a rival</div>
            <div className="chips" ref={chipRowRef}>
              {config.rivals.map((r) => {
                const out = state.eliminated.includes(r.id);
                const on = targetId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={out}
                    aria-pressed={on}
                    onClick={() => setTargetId(on ? null : r.id)}
                    className={`chip-rival ${on ? 'on' : ''}`}
                  >
                    <span className="chip-mark" aria-hidden="true">{on ? '●' : '○'}</span> {shortName(r.name)}
                  </button>
                );
              })}
            </div>

            {target ? (
              <div className="target-line small">
                <span>Named: <strong>{target.name}</strong></span>
                <span className="muted"> · trust {targetTrust >= 0 ? '+' : ''}{targetTrust} · {trustLabel(targetTrust)}</span>
                {state.pact[target.id] && <span className="muted"> · pact {state.pactLeft[target.id]} left</span>}
                <button type="button" className="link-btn" onClick={() => setInspectId(target.id)}>dossier</button>
                <button type="button" className="link-btn" onClick={() => setTargetId(null)}>clear</button>
              </div>
            ) : (
              <p className="small muted target-hint">
                Not every motion needs a rival. Feasts, taxes, forts and mercy move the whole realm. Spies work best on a named rival.
              </p>
            )}

            <div className="turn-divider">
              {actionDef ? (
                <>
                  <div className="chosen-head">
                    <span className="motion-num" aria-hidden="true">{roman(actionNumber)}</span>
                    <div>
                      <div className="chosen-name">
                        {actionDef.name}{target ? ` → ${target.name}` : ''}
                      </div>
                      <div className="muted small">{actionDef.desc}</div>
                    </div>
                  </div>

                  {preview && (
                    <div className="preview" aria-live="polite">
                      <div className="preview-title">
                        {preview.branches.length ? 'Outcomes before the council' : 'Effect if sealed'}
                      </div>

                      {preview.branches.length ? (
                        preview.branches.map((b) => (
                          <div key={b.key} className="preview-branch">
                            <div className="preview-branch-head">
                              <strong>{b.label}</strong>
                              <span className="chance">{Math.round(b.chance * 100)}%</span>
                            </div>
                            <div className="preview-row">
                              <span className="preview-who">You</span>
                              <DeltaChips delta={b.player} />
                            </div>
                            {b.target && Object.keys(b.target).length > 0 && (
                              <div className="preview-row">
                                <span className="preview-who">{shortName(preview.targetName ?? 'Them')}</span>
                                <DeltaChips delta={b.target} />
                              </div>
                            )}
                            <div className="small muted">
                              Trust {b.trust > 0 ? '+' : ''}{b.trust} → {bandFor(Math.max(-100, Math.min(100, targetTrust + b.trust)))}
                            </div>
                            <div className="small muted preview-note">{b.note}</div>
                          </div>
                        ))
                      ) : (
                        <>
                          <div className="preview-row">
                            <span className="preview-who">You</span>
                            <DeltaChips delta={preview.player} empty="No meter change" />
                          </div>
                          {preview.targetName && (
                            <div className="preview-row">
                              <span className="preview-who">{shortName(preview.targetName)}</span>
                              <DeltaChips delta={preview.target} empty="No meter change" />
                            </div>
                          )}
                          {preview.targetName && preview.trust !== 0 && (
                            <div className="preview-row">
                              <span className="preview-who">Trust</span>
                              <span className="small">
                                {preview.trust > 0 ? '+' : ''}{preview.trust} → <strong>{bandFor(preview.trustAfter)}</strong>
                              </span>
                            </div>
                          )}
                          {preview.pact !== 'none' && (
                            <div className="preview-row">
                              <span className="preview-who">Pact</span>
                              <span className="small">
                                {preview.pact === 'break' ? 'Breaks your pact' : `Forms a pact (${preview.pactRounds} rounds)`}
                              </span>
                            </div>
                          )}
                        </>
                      )}

                      {preview.war && (
                        <div className="war-read small">
                          Your host <strong>{preview.war.mine}</strong> against theirs <strong>{preview.war.theirs}</strong>{' '}
                          — {preview.war.likelyWin ? 'you should win.' : 'they should win.'}
                        </div>
                      )}

                      {preview.warnings.map((w) => (
                        <p key={w} className="preview-warn small">Note: {w}</p>
                      ))}
                      {preview.randomTarget && <p className="preview-warn small">Note: name a rival above to choose the court.</p>}
                    </div>
                  )}
                </>
              ) : (
                <div className="muted small choose-hint">
                  II. Choose a motion{target ? ` against ${target.name}` : ''}. Each one gains something and costs something. The preview gives the exact numbers.
                </div>
              )}
            </div>

            <div className="seal-row">
              <button
                ref={sealRef}
                type="button"
                className="seal-btn"
                disabled={!canSeal}
                onClick={playTurn}
                aria-label={seal.label}
              >
                <span className="seal-btn-label">{seal.label}</span>
                <span className="seal-btn-sub">{seal.sub}</span>
              </button>
            </div>
            {breakingPact && (
              <p className="small oath-warning">
                This breaks a sworn pact. Trust falls hard, and the realm remembers. Click once more to do it.
              </p>
            )}

            {lastLine && (
              <div className="small last-word" role="status" aria-live="polite">
                <span className="kicker">Last word</span> {lastLine.text}
              </div>
            )}
          </div>

          <div className="c-actions">
            <div className="counc-actions-head">
              <h2 className="section-title">Motions before the council</h2>
              <p className="muted" style={{ marginTop: 0, marginBottom: 12 }}>
                One motion each round. Choose from twelve, then seal the order.
              </p>
              {state.log.length === 0 && (
                <div className="tip-box small">
                  <strong>First sitting?</strong> Name a rival above, then choose a motion. The preview gives the exact gain and cost.{' '}
                  <Link to="/rules">Read the standing orders</Link> or <Link to="/codex">open the almanac</Link>.
                </div>
              )}
            </div>
            <ActionGrid selected={action} onSelect={chooseAction} />
          </div>

          <div className="c-player claim">
            <div className="claim-head">
              <Seal text="YOU" size={54} wax />
              <div>
                <div className="kicker">Your claim</div>
                <div className="claim-name">Claimant to the Throne</div>
                <div className="muted small">No house. No name the bards trust yet. That is fixable.</div>
              </div>
            </div>
            <MeterBar meters={state.player} />
            <div className="small muted claim-note">
              End round {state.maxRounds} with the highest council score to take the throne.
            </div>
            <details className="score-details">
              <summary>How is my score {score}? <span aria-hidden="true">▾</span></summary>
              <ScoreBreakdown state={state} compact />
            </details>
          </div>

          <div className="c-council">
            <h2 className="section-title">The council table</h2>
            <p className="muted" style={{ marginTop: 0, marginBottom: 12 }}>
              {config.rivals.length} plates at the table. Click a name to name a rival. Read the leaning before you move.
            </p>
            <div className="grid-rivals">
              {config.rivals.filter((r) => state.rivals[r.id]).map((r) => (
                <RivalCard
                  key={r.id}
                  rival={r}
                  meters={state.rivals[r.id]}
                  trust={state.trust[r.id] ?? 0}
                  pact={Boolean(state.pact[r.id])}
                  pactLeft={state.pactLeft[r.id] ?? 0}
                  eliminated={state.eliminated.includes(r.id)}
                  selected={targetId === r.id}
                  lean={leans[r.id]}
                  onSelect={() => setTargetId(targetId === r.id ? null : r.id)}
                  onInspect={() => setInspectId(r.id)}
                />
              ))}
            </div>
          </div>

          <div className="c-chronicle">
            <Chronicle entries={state.log} rivals={config.rivals} />
          </div>
        </div>
      </section>

      {inspectId && (
        <RivalSheet
          rivalId={inspectId}
          state={state}
          config={config}
          onClose={() => setInspectId(null)}
          onTarget={() => {
            setTargetId(inspectId);
            setInspectId(null);
          }}
        />
      )}

      <div className="mobile-seal" role="region" aria-label="Seal the turn">
        <div className="mobile-seal-info">
          <span className="small muted">Round {roman(state.round)} of {roman(state.maxRounds)}</span>
          <strong className="small">
            {actionDef ? actionDef.name : 'No motion chosen'}
            {target ? ` → ${shortName(target.name)}` : ''}
          </strong>
        </div>
        <button type="button" className="btn btn-small" disabled={!canSeal} onClick={playTurn}>
          {breakingPact ? (armedBetrayal ? 'Confirm' : 'Break pact') : 'Seal'}
        </button>
      </div>
    </>
  );
}
