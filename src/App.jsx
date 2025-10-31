import React, { useEffect, useMemo, useRef, useState } from 'react';
import Lobby from './components/Lobby';
import RoundInfo from './components/RoundInfo';
import InputPanel from './components/InputPanel';
import Scoreboard from './components/Scoreboard';

const TURN_SECONDS = 30;

function useWebSocket(room, onMessage) {
  const wsRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!room) return;
    const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
    const wsUrl = base.replace('http', 'ws').replace('https', 'wss') + `/ws/${room}`;
    let ws;
    try {
      ws = new WebSocket(wsUrl);
    } catch (e) {
      setConnected(false);
      return;
    }
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => {};
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        onMessage?.(msg);
      } catch {}
    };

    return () => {
      try { ws.close(); } catch {}
      wsRef.current = null;
    };
  }, [room]);

  const send = (msg) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  };

  return { send, connected };
}

function useCountdown(deadlineTs, seconds) {
  const [now, setNow] = useState(Date.now() / 1000);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() / 1000), 200);
    return () => clearInterval(id);
  }, [deadlineTs]);
  if (!deadlineTs) return seconds;
  return Math.max(0, Math.ceil(deadlineTs - now));
}

export default function App() {
  const backendBase = useMemo(() => import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000', []);

  const [backendStatus, setBackendStatus] = useState('checking'); // checking | ok | down
  const [errorMsg, setErrorMsg] = useState('');

  const [room, setRoom] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerId, setPlayerId] = useState(null);

  // Shared game state from server
  const [state, setState] = useState({
    room: '',
    players: [],
    currentIndex: 0,
    requiredLetter: null,
    lastMovie: '',
    turnCount: 0,
    maxTurns: 50,
    stopAfterRound: false,
    stopAtIndex: null,
    gameStarted: false,
    turnDeadlineTs: null,
    turnSeconds: TURN_SECONDS,
  });

  // Check backend health once on load and every 10s while in lobby
  useEffect(() => {
    let timer;
    const ping = async () => {
      try {
        const res = await fetch(`${backendBase}/health`);
        if (res.ok) {
          setBackendStatus('ok');
          setErrorMsg('');
        } else {
          setBackendStatus('down');
        }
      } catch (e) {
        setBackendStatus('down');
      }
    };
    ping();
    timer = setInterval(ping, 10000);
    return () => clearInterval(timer);
  }, [backendBase]);

  const { send, connected } = useWebSocket(room, (msg) => {
    if (msg.type === 'state') {
      setState(msg.payload);
    } else if (msg.type === 'joined') {
      setPlayerId(msg.payload.playerId);
      if (msg.payload.name && msg.payload.name !== playerName) {
        setPlayerName(msg.payload.name);
      }
    } else if (msg.type === 'error') {
      setErrorMsg(msg.payload?.message || 'An error occurred.');
    }
  });

  const timeLeft = useCountdown(state.turnDeadlineTs, state.turnSeconds);

  const createRoom = async () => {
    setErrorMsg('');
    try {
      const res = await fetch(`${backendBase}/room`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to create room');
      const data = await res.json();
      if (data.room) setRoom(data.room);
      setBackendStatus('ok');
    } catch (e) {
      setBackendStatus('down');
      setErrorMsg('Can\'t reach the game server. Please try again in a moment.');
    }
  };

  const joinRoom = (code, name) => {
    setRoom(code.toUpperCase());
    setPlayerName(name);
  };

  useEffect(() => {
    // Once socket connects and we have a name, send join
    if (connected && playerName && room) {
      send({ type: 'join', payload: { name: playerName } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connected, playerName, room]);

  const startGame = () => send({ type: 'start_game' });
  const forceStop = () => send({ type: 'force_stop' });
  const stopAfterRound = () => send({ type: 'stop_after_round' });
  const submitMovie = (title) => send({ type: 'submit_movie', payload: { title } });
  const passTurn = () => send({ type: 'pass' });
  const setMaxTurns = (maxTurns) => send({ type: 'set_max_turns', payload: { maxTurns } });

  const currentPlayer = state.players[state.currentIndex] || null;
  const isMyTurn = currentPlayer && playerId && currentPlayer.id === playerId;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-bold text-slate-900">Movie Chain — Realtime Party Game</h1>
          <p className="text-slate-600 mt-1">Join a room from different devices. 30s per turn. +15 for a valid movie, -5 on pass/timeout. Game ends at a turn limit or after a full round.</p>
        </header>

        {backendStatus === 'down' && (
          <div className="max-w-3xl mx-auto mb-4 p-3 rounded-md border border-amber-300 bg-amber-50 text-amber-800">
            The game server is currently unreachable. You can still prepare your name and room code. We\'ll reconnect automatically.
          </div>
        )}

        {!room || !playerId ? (
          <Lobby
            onCreateRoom={createRoom}
            onJoin={joinRoom}
            onSetMaxTurns={setMaxTurns}
            backendConnected={backendStatus === 'ok'}
          />
        ) : !state.gameStarted ? (
          <div className="space-y-4">
            <div className="w-full max-w-3xl mx-auto bg-white/60 backdrop-blur rounded-xl shadow p-6 border border-slate-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-slate-700">Room</div>
                  <div className="text-2xl font-semibold tracking-widest text-slate-900">{state.room}</div>
                </div>
                <div className="text-right">
                  <div className="text-slate-700">You are</div>
                  <div className="font-semibold text-slate-900">{playerName}</div>
                </div>
              </div>
              <div className="mt-4 text-slate-700">Players in lobby:</div>
              <ul className="mt-1 list-disc list-inside text-slate-800">
                {state.players.map((p) => (
                  <li key={p.id}>{p.name}</li>
                ))}
              </ul>
              <div className="flex items-center gap-3 mt-4">
                <label className="text-sm text-slate-700">Max Turns</label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={state.maxTurns}
                  onChange={(e) => setMaxTurns(Number(e.target.value))}
                  className="w-24 px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button onClick={startGame} className="ml-auto px-5 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50" disabled={state.players.length < 1}>
                  Start Game
                </button>
              </div>
              {errorMsg && <div className="mt-3 text-sm text-red-600">{errorMsg}</div>}
            </div>
          </div>
        ) : (
          <>
            <RoundInfo
              currentPlayer={currentPlayer}
              requiredLetter={state.requiredLetter}
              lastMovie={state.lastMovie}
              turn={state.turnCount}
              maxTurns={state.maxTurns}
              timeLeft={timeLeft}
              onStopAfterRound={stopAfterRound}
              stopAfterRound={state.stopAfterRound}
              roomCode={state.room}
            />
            <InputPanel
              requiredLetter={state.requiredLetter}
              onSubmit={submitMovie}
              onPass={passTurn}
              disabled={!isMyTurn}
              keyTrigger={`${state.currentIndex}-${state.turnCount}`}
              isMyTurn={isMyTurn}
            />
            <Scoreboard players={state.players} currentIndex={state.currentIndex} />

            <div className="w-full max-w-3xl mx-auto mt-4 flex items-center justify-between">
              <div className="text-slate-600 text-sm">Turns played: <span className="font-semibold text-slate-800">{state.turnCount}</span> / {state.maxTurns}</div>
              <button onClick={forceStop} className="px-4 py-2 rounded-md bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Force Stop (admin)</button>
            </div>
          </>
        )}

        <footer className="max-w-3xl mx-auto mt-8 text-sm text-slate-500">
          If you’d like, we can next switch file-based persistence to a database, add validation against a real movie API, or add room ownership/host controls.
        </footer>
      </div>
    </div>
  );
}
