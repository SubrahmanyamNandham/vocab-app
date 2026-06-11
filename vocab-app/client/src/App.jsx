import React, { useState, useEffect, useCallback } from 'react';
import { api } from './services/api.js';
import { LibraryPage } from './pages/LibraryPage.jsx';
import { ReviewPage } from './pages/ReviewPage.jsx';
import { ToastContainer, useToast } from './components/Toast.jsx';

export default function App() {
  const [view, setView] = useState('library'); // 'library' | 'review'
  const [words, setWords] = useState([]);
  const [loadingWords, setLoadingWords] = useState(true);
  const [devMode, setDevMode] = useState(false);
  const [dueCount, setDueCount] = useState(0);
  const { toasts, show: showToast } = useToast();

  // Load all words on mount
  const fetchWords = useCallback(async () => {
    setLoadingWords(true);
    try {
      const data = await api.getWords();
      setWords(data);
      const now = new Date();
      setDueCount(data.filter(w => new Date(w.nextReviewAt) <= now).length);
    } catch (err) {
      showToast('Failed to load words. Is the server running?', 'error', 6000);
    } finally {
      setLoadingWords(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchWords();
  }, [fetchWords]);

  // Refresh due count every 30s (so new words become due while browsing)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setDueCount(words.filter(w => new Date(w.nextReviewAt) <= now).length);
    }, 30_000);
    return () => clearInterval(interval);
  }, [words]);

  async function handleAddWord(word) {
    const newWord = await api.addWord(word);
    setWords(prev => [...prev, newWord].sort((a, b) => a.word.localeCompare(b.word)));
    showToast(`"${newWord.word}" added to your library.`, 'success');
    const now = new Date();
    if (new Date(newWord.nextReviewAt) <= now) {
      setDueCount(c => c + 1);
    }
  }

  async function handleDeleteWord(id) {
    try {
      await api.deleteWord(id);
      setWords(prev => {
        const removed = prev.find(w => w._id === id);
        const next = prev.filter(w => w._id !== id);
        if (removed && new Date(removed.nextReviewAt) <= new Date()) {
          setDueCount(c => Math.max(0, c - 1));
        }
        return next;
      });
      showToast('Word removed.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function handleAdvanceWord(id) {
    try {
      const updated = await api.advanceWord(id);
      setWords(prev => prev.map(w => w._id === id ? updated : w));
      setDueCount(c => c + 1);
      showToast('Word is now due for review.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  function handleReviewComplete() {
    // Refresh words to get updated nextReviewAt timestamps
    fetchWords();
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)', display: 'flex', flexDirection: 'column' }}>
      {/* Nav */}
      <header style={{
        background: '#fff',
        borderBottom: '1.5px solid var(--paper-border)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        boxShadow: 'var(--shadow-sm)',
      }}>
        <div style={{
          maxWidth: '720px',
          margin: '0 auto',
          padding: '0 20px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}>
          {/* Logo */}
          <div style={{ flex: 1 }}>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '20px',
              fontWeight: 700,
              color: 'var(--ink)',
              letterSpacing: '-0.02em',
            }}>
              vocab
            </span>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '20px',
              fontStyle: 'italic',
              fontWeight: 300,
              color: 'var(--sage)',
              letterSpacing: '-0.02em',
            }}>
              builder
            </span>
          </div>

          {/* Nav tabs */}
          <nav style={{ display: 'flex', gap: '4px' }}>
            <NavTab active={view === 'library'} onClick={() => setView('library')}>
              Library
            </NavTab>
            <NavTab active={view === 'review'} onClick={() => setView('review')}>
              Review
              {dueCount > 0 && (
                <span style={{
                  background: 'var(--amber)',
                  color: '#fff',
                  borderRadius: '10px',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '1px 6px',
                  marginLeft: '6px',
                  minWidth: '18px',
                  textAlign: 'center',
                }}>
                  {dueCount}
                </span>
              )}
            </NavTab>
          </nav>

          {/* Dev mode toggle */}
          <button
            onClick={() => setDevMode(d => !d)}
            title={devMode ? 'Dev mode ON — intervals are in minutes' : 'Enable dev mode for minute-scale intervals'}
            style={{
              background: devMode ? 'var(--amber-light)' : 'var(--paper-warm)',
              color: devMode ? 'var(--amber)' : 'var(--ink-muted)',
              padding: '5px 12px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              border: devMode ? '1.5px solid #f0c07a' : '1.5px solid var(--paper-border)',
              flexShrink: 0,
            }}
          >
            ⚡ Dev
          </button>
        </div>
      </header>

      {/* Dev mode banner */}
      {devMode && (
        <div style={{
          background: 'var(--amber)',
          color: '#fff',
          textAlign: 'center',
          fontSize: '13px',
          fontWeight: 600,
          padding: '7px 16px',
        }}>
          Dev mode on — intervals: 1 min (needs work) · 3 mins (got it right). Use "Make due now" to skip waits.
        </div>
      )}

      {/* Main content */}
      <main style={{
        flex: 1,
        maxWidth: '720px',
        width: '100%',
        margin: '0 auto',
        padding: '32px 20px 64px',
      }}>
        {view === 'library' ? (
          <LibraryPage
            words={words}
            loading={loadingWords}
            devMode={devMode}
            onAdd={handleAddWord}
            onDelete={handleDeleteWord}
            onAdvance={handleAdvanceWord}
          />
        ) : (
          <ReviewPage
            key={view} // remount when switching to review to refresh queue
            devMode={devMode}
            showToast={showToast}
            onReviewComplete={handleReviewComplete}
          />
        )}
      </main>

      <ToastContainer toasts={toasts} />
    </div>
  );
}

function NavTab({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'var(--ink)' : 'transparent',
        color: active ? 'var(--paper)' : 'var(--ink-muted)',
        padding: '6px 14px',
        fontSize: '14px',
        fontWeight: 600,
        borderRadius: '6px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      {children}
    </button>
  );
}
