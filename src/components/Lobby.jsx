import React, { useState } from 'react';

export default function Lobby({ onCreateRoom, onJoin, onSetMaxTurns, backendConnected }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');

  const canJoin = code.trim().length >= 3 && name.trim().length >= 1;

  return (
    <div className="w-full max-w-3xl mx-auto bg-white/60 backdrop-blur rounded-xl shadow p-6 border border-slate-200">
      <h2 className="text-2xl font-semibold text-slate-800 mb-4">Join or Create a Room</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-lg border border-slate-200 bg-white/60">
          <h3 className="font-semibold text-slate-800">Create</h3>
          <p className="text-sm text-slate-600 mt-1">Spin up a new game room and share the 5-letter code.</p>
          <button
            onClick={onCreateRoom}
            className="mt-3 px-4 py-2 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
            disabled={!backendConnected}
          >
            Create Room
          </button>
        </div>

        <div className="p-4 rounded-lg border border-slate-200 bg-white/60">
          <h3 className="font-semibold text-slate-800">Join</h3>
          <div className="mt-2 grid grid-cols-1 gap-2">
            <input
              className="px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="px-3 py-2 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 uppercase tracking-widest"
              placeholder="Room code (e.g., ABC12)"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              maxLength={8}
            />
            <button
              onClick={() => canJoin && onJoin(code, name)}
              disabled={!canJoin}
              className="px-4 py-2 rounded-md bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
            >
              Join Room
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 text-xs text-slate-500">
        Tip: Open this site on multiple devices and join the same room code to play together in real time.
      </div>
    </div>
  );
}
