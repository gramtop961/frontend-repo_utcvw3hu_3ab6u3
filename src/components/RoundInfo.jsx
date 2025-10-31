import React from 'react';

export default function RoundInfo({ currentPlayer, requiredLetter, lastMovie, turn, maxTurns, timeLeft, onStopAfterRound, stopAfterRound, roomCode }) {
  return (
    <div className="w-full max-w-3xl mx-auto bg-white/60 backdrop-blur rounded-xl shadow p-6 border border-slate-200">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-800">Turn {turn + 1} / {maxTurns}</h2>
          <p className="text-slate-600">Current player: <span className="font-medium text-slate-800">{currentPlayer?.name}</span></p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-600">Timer</div>
          <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-600' : 'text-slate-800'}`}>{timeLeft}s</div>
        </div>
      </div>

      <div className="mt-4">
        {requiredLetter ? (
          <p className="text-slate-700">Say a movie starting with: <span className="font-semibold text-indigo-700 uppercase">{requiredLetter}</span></p>
        ) : (
          <p className="text-slate-700">Say any movie to begin!</p>
        )}
        {lastMovie && (
          <p className="text-slate-500 text-sm mt-1">Last movie was <span className="font-medium text-slate-700">{lastMovie}</span></p>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={onStopAfterRound}
          className={`px-4 py-2 rounded-md border ${stopAfterRound ? 'border-amber-500 text-amber-700 bg-amber-50' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}
        >
          {stopAfterRound ? 'Will stop after this round' : 'Stop after this round'}
        </button>
        <div className="text-xs text-slate-500 flex items-center gap-3">
          <span>Room: <span className="font-mono tracking-widest text-slate-700">{roomCode}</span></span>
          <span>The game will end automatically when the max turns are reached or after this round if selected.</span>
        </div>
      </div>
    </div>
  );
}
