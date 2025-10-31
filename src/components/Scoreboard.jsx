import React from 'react';

export default function Scoreboard({ players, currentIndex }) {
  return (
    <div className="w-full max-w-3xl mx-auto bg-white/60 backdrop-blur rounded-xl shadow p-6 border border-slate-200 mt-4">
      <h3 className="text-lg font-semibold text-slate-800 mb-3">Scores</h3>
      <ul className="divide-y divide-slate-200">
        {players.map((p, idx) => (
          <li key={p.id} className={`flex items-center justify-between py-2 ${idx === currentIndex ? 'bg-indigo-50/60 rounded-md px-2' : ''}`}>
            <div className="flex items-center gap-2">
              <span className={`inline-block w-2 h-2 rounded-full ${idx === currentIndex ? 'bg-indigo-600' : 'bg-slate-300'}`} />
              <span className={`font-medium ${idx === currentIndex ? 'text-indigo-700' : 'text-slate-800'}`}>{p.name}</span>
            </div>
            <span className="text-slate-700 font-semibold">{p.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
