import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';
import { ReviewCard } from '../components/ReviewCard.jsx';
import { LoadingBlock } from '../components/Spinner.jsx';

export function ReviewPage({ devMode, showToast, onReviewComplete }) {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sessionStats, setSessionStats] = useState({ correct: 0, incorrect: 0 });
  const [done, setDone] = useState(false);

  const loadDueWords = useCallback(async () => {
    setLoading(true);
    try {
      const words = await api.getDueWords();
      setQueue(words);
      setCurrentIndex(0);
      setDone(words.length === 0);
    } catch (err) {
      showToast('Failed to load review queue.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDueWords();
  }, [loadDueWords]);

  async function handleResult(wordId, correct) {
    if (submitting) return;
    setSubmitting(true);
    try {
      await api.submitReview(wordId, correct, devMode);
      setSessionStats(s => ({
        correct: s.correct + (correct ? 1 : 0),
        incorrect: s.incorrect + (correct ? 0 : 1),
      }));

      const next = currentIndex + 1;
      if (next >= queue.length) {
        setDone(true);
        onReviewComplete();
      } else {
        setCurrentIndex(next);
      }
    } catch (err) {
      showToast('Failed to save result. Try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingBlock message="Loading your review queue…" />;

  const dueCount = queue.length;
  const progress = done ? dueCount : currentIndex;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '22px',
            fontWeight: 500,
            color: 'var(--ink)',
          }}>
            Review session
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--ink-faint)', marginTop: '2px' }}>
            {done
              ? `Session complete — ${dueCount} words reviewed`
              : `${dueCount - currentIndex} words left in queue`}
          </p>
        </div>
        {dueCount > 0 && (
          <div style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--ink-muted)',
            background: 'var(--paper-warm)',
            padding: '4px 12px',
            borderRadius: '20px',
            whiteSpace: 'nowrap',
          }}>
            {progress} / {dueCount}
          </div>
        )}
      </div>

      {/* Progress bar */}
      {dueCount > 0 && (
        <div style={{
          height: '4px',
          background: 'var(--paper-border)',
          borderRadius: '2px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${(progress / dueCount) * 100}%`,
            background: 'var(--sage)',
            borderRadius: '2px',
            transition: 'width 0.4s ease',
          }} />
        </div>
      )}

      {done ? (
        <CompletionScreen stats={sessionStats} onRestart={loadDueWords} />
      ) : (
        <ReviewCard
          key={queue[currentIndex]?._id}
          word={queue[currentIndex]}
          onResult={handleResult}
          devMode={devMode}
        />
      )}
    </div>
  );
}

function CompletionScreen({ stats, onRestart }) {
  const total = stats.correct + stats.incorrect;
  const pct = total > 0 ? Math.round((stats.correct / total) * 100) : 0;

  return (
    <div style={{
      background: '#fff',
      border: '1.5px solid var(--paper-border)',
      borderRadius: '16px',
      padding: '48px 40px',
      textAlign: 'center',
      boxShadow: 'var(--shadow-lg)',
      maxWidth: '560px',
      margin: '0 auto',
      width: '100%',
    }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>
        {pct >= 80 ? '🌟' : pct >= 50 ? '📚' : '💪'}
      </div>
      <h3 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '28px',
        fontWeight: 500,
        color: 'var(--ink)',
        marginBottom: '8px',
      }}>
        {total === 0 ? 'No words due right now' : 'All done!'}
      </h3>
      {total > 0 && (
        <p style={{ color: 'var(--ink-muted)', fontSize: '15px', marginBottom: '24px' }}>
          You got {stats.correct} of {total} right — {pct}%
        </p>
      )}
      {total === 0 && (
        <p style={{ color: 'var(--ink-muted)', fontSize: '15px', marginBottom: '24px' }}>
          Add words to your library and come back when they're due.
        </p>
      )}
      <button
        onClick={onRestart}
        style={{
          background: 'var(--ink)',
          color: 'var(--paper)',
          padding: '12px 28px',
          fontSize: '14px',
          fontWeight: 600,
          borderRadius: '8px',
        }}
      >
        Refresh queue
      </button>
    </div>
  );
}
