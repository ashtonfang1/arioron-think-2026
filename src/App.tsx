import { useEffect, useState } from 'react';
import { navigate, useRoute } from './router';
import Home from './pages/Home';
import Play from './pages/Play';
import Council from './pages/Council';
import Rules from './pages/Rules';
import Codex from './pages/Codex';
import About from './pages/About';
import NotFound from './pages/NotFound';
import SiteHeader from './components/SiteHeader';
import SiteFooter from './components/SiteFooter';
import ConfirmDialog from './components/ConfirmDialog';
import { titleFor } from './routes';
import {
  loadConfig,
  loadRun,
  newRunId,
  normalizeConfig,
  resetConfig,
  saveConfig,
  saveRun,
} from './game/storage';
import type { Run } from './game/storage';
import { newGame, playerScore, playerWon, rankOfPlayer, resolveRound } from './game/engine';
import { addRecord, loadHistory, recordFromRun } from './game/history';
import type { RunRecord } from './game/history';
import type { ActionId, CouncilConfig } from './game/types';

export default function App() {
  const path = useRoute();
  const [config, setConfig] = useState<CouncilConfig>(() => loadConfig());
  const [run, setRun] = useState<Run | null>(() => loadRun());
  const [records, setRecords] = useState<RunRecord[]>(() => loadHistory());
  const [confirmRestart, setConfirmRestart] = useState(false);
  const [pendingConfig, setPendingConfig] = useState<CouncilConfig | null>(null);

  useEffect(() => {
    document.title = titleFor(path);
    window.scrollTo(0, 0);
  }, [path]);

  // Old links used in-page hashes. Send each one to its own page.
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    const legacy: Record<string, string> = { play: '/play', editor: '/council', how: '/rules', codex: '/codex', top: '/' };
    if (legacy[hash]) navigate(legacy[hash], { replace: true });
  }, []);

  // Keep raw text while typing; clean it only when a run starts or a file loads.
  function updateConfig(next: CouncilConfig) {
    setConfig(next);
    saveConfig(next);
  }

  function startRun(cfg: CouncilConfig = config) {
    const clean = normalizeConfig(cfg);
    const next: Run = { id: newRunId(), config: clean, state: newGame(clean) };
    setConfig(clean);
    saveConfig(clean);
    setRun(next);
    saveRun(next);
    setConfirmRestart(false);
    setPendingConfig(null);
    navigate('/play');
  }

  function restart() {
    startRun(run ? run.config : config);
  }

  /** A live run is progress. Ask before it goes away. */
  function requestNewRun() {
    if (run && run.state.phase === 'playing') {
      setPendingConfig(null);
      setConfirmRestart(true);
      return;
    }
    restart();
  }

  /** The editor can start a run with unsaved-to-play edits. Ask before a live run goes away. */
  function requestStart(cfg: CouncilConfig) {
    if (run && run.state.phase === 'playing') {
      setPendingConfig(cfg);
      setConfirmRestart(true);
      return;
    }
    startRun(cfg);
  }

  function turn(action: ActionId, targetId: string | null) {
    if (!run || run.state.phase !== 'playing') return;
    const res = resolveRound(run.state, action, targetId, run.config);
    const next: Run = { ...run, state: res.state };
    setRun(next);
    saveRun(next);
    if (res.state.phase === 'over') {
      const rank = rankOfPlayer(res.state, run.config);
      const won = playerWon(res.state, run.config);
      setRecords(addRecord(recordFromRun(next, rank, won)));
    }
  }

  function reset() {
    setConfig(resetConfig());
  }

  const page = (() => {
    switch (path) {
      case '/':
        return <Home run={run} config={config} records={records} onStart={() => startRun()} onNewRun={requestNewRun} />;
      case '/play':
        return (
          <Play
            run={run}
            config={config}
            records={records}
            onStart={() => startRun()}
            onTurn={turn}
            onRestart={requestNewRun}
          />
        );
      case '/council':
        return <Council config={config} run={run} onChange={updateConfig} onPlay={() => requestStart(config)} onReset={reset} />;
      case '/rules':
        return <Rules />;
      case '/codex':
        return <Codex />;
      case '/about':
        return <About />;
      default:
        return <NotFound />;
    }
  })();

  return (
    <div className="app">
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteHeader path={path} run={run} onStart={requestNewRun} />
      <main className="page" id="main" key={path} tabIndex={-1}>
        {page}
      </main>
      <SiteFooter />
      {confirmRestart && run && (
        <ConfirmDialog
          title="Abandon this run?"
          body={`You are at Round ${run.state.round} of ${run.state.maxRounds} with ${playerScore(run.state)} points. A new run starts again at Round 1, and this run will not be added to your records.`}
          confirmLabel="Start a new run"
          onCancel={() => { setConfirmRestart(false); setPendingConfig(null); }}
          onConfirm={() => { if (pendingConfig) startRun(pendingConfig); else restart(); }}
        />
      )}
    </div>
  );
}
