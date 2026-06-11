import React from 'react';
import { AddWordForm } from '../components/AddWordForm.jsx';
import { WordList } from '../components/WordList.jsx';
import { LoadingBlock } from '../components/Spinner.jsx';

export function LibraryPage({ words, loading, devMode, onAdd, onDelete, onAdvance }) {
  const dueCount = words.filter(w => new Date(w.nextReviewAt) <= new Date()).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '22px',
          fontWeight: 500,
          color: 'var(--ink)',
          marginBottom: '4px',
        }}>
          Your vocabulary
        </h2>
        <p style={{ fontSize: '13px', color: 'var(--ink-faint)' }}>
          {words.length === 0
            ? 'No words yet. Add one below.'
            : `${words.length} word${words.length !== 1 ? 's' : ''}${dueCount > 0 ? ` · ${dueCount} due for review` : ''}`}
        </p>
      </div>

      {/* Add form */}
      <AddWordForm onAdd={onAdd} />

      {/* List */}
      {loading
        ? <LoadingBlock message="Loading your words…" />
        : <WordList
            words={words}
            devMode={devMode}
            onDelete={onDelete}
            onAdvance={onAdvance}
          />
      }
    </div>
  );
}
