import React, { useState } from 'react';
import { Spinner } from './Spinner.jsx';

export function AddWordForm({ onAdd }) {
  const [word, setWord] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = word.trim();
    if (!trimmed) return;

    setLoading(true);
    setError('');
    try {
      await onAdd(trimmed);
      setWord('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={word}
          onChange={e => { setWord(e.target.value); setError(''); }}
          placeholder="Type a word to learn…"
          disabled={loading}
          autoComplete="off"
          spellCheck="false"
          style={{ flex: 1 }}
        />
        <button
          type="submit"
          disabled={loading || !word.trim()}
          style={{
            background: 'var(--ink)',
            color: 'var(--paper)',
            padding: '0 20px',
            height: '42px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '14px',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {loading ? <Spinner size={14} color="var(--paper)" /> : null}
          {loading ? 'Looking up…' : 'Add word'}
        </button>
      </div>
      {error && (
        <p style={{
          fontSize: '13px',
          color: 'var(--red)',
          background: 'var(--red-light)',
          padding: '8px 12px',
          borderRadius: '6px',
          margin: 0,
        }}>
          {error}
        </p>
      )}
    </form>
  );
}
