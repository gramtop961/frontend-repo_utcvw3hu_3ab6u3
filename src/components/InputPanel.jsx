import React, { useState, useEffect } from 'react';

export default function InputPanel({ requiredLetter, onSubmit, onPass, disabled, keyTrigger, isMyTurn }) {
  const [movie, setMovie] = useState('');

  useEffect(() => {
    // clear input when turn changes
    setMovie('');
  }, [keyTrigger]);

  const normalized = (s) => s.trim();

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = normalized(movie);
    if (!value) return;
    if (requiredLetter) {
      const first = value.charAt(0).toLowerCase();
      if (first !== requiredLetter.toLowerCase()) return;
    }
    onSubmit(value);
    setMovie('');
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl mx-auto bg-white/60 backdrop-blur rounded-xl shadow p-6 border border-slate-200 mt-4">
      <div className="flex items-center gap-3">
        <input
          value={movie}
          onChange={(e) => setMovie(e.target.value)}
          disabled={disabled}
          placeholder={requiredLetter ? `Movie starting with '${requiredLetter.toUpperCase()}'` : 'Any movie to start'}
          className="flex-1 px-4 py-3 rounded-md border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !movie.trim() || (requiredLetter && movie.trim().charAt(0).toLowerCase() !== requiredLetter.toLowerCase())}
          className="px-5 py-3 rounded-md bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {isMyTurn ? 'Submit' : 'Waiting...'}
        </button>
        <button
          type="button"
          onClick={onPass}
          disabled={disabled}
          className="px-5 py-3 rounded-md bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50"
        >
          Pass (-5)
        </button>
      </div>
      {!isMyTurn && (
        <div className="mt-2 text-sm text-slate-500">Only the current player can act. Your input is disabled.</div>
      )}
    </form>
  );
}
