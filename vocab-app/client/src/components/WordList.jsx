import React, { useState } from 'react';

const POS_COLORS = {
  noun:        { bg: 'var(--blue-light)',   text: 'var(--blue)' },
  verb:        { bg: 'var(--sage-light)',   text: 'var(--sage-dark)' },
  adjective:   { bg: 'var(--amber-light)',  text: 'var(--amber)' },
  adverb:      { bg: '#f0e8f5',            text: '#6a3d8c' },
  default:     { bg: 'var(--paper-warm)',   text: 'var(--ink-muted)' },
};

function posColor(pos) {
  return POS_COLORS[(pos || '').toLowerCase()] || POS_COLORS.default;
}

function formatNextReview(nextReviewAt) {
  const diff = new Date(nextReviewAt) - new Date();
  if (diff <= 0) return { label: 'Due now', overdue: true };
  const mins = Math.round(diff / 60000);
  if (mins < 60) return { label: `in ${mins}m`, overdue: false };
  const hrs = Math.round(diff / 3600000);
  if (hrs < 24) return { label: `in ${hrs}h`, overdue: false };
  const days = Math.round(diff / 86400000);
  return { label: `in ${days}d`, overdue: false };
}

export function WordList({ words, devMode, onDelete, onAdvance }) {
  const [expandedId, setExpandedId] = useState(null);

  if (words.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '64px 24px',
        color: 'var(--ink-faint)',
      }}>
        <div style={{ fontSize: '40px', marginBottom: '12px' }}>📖</div>
        <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '18px', marginBottom: '8px', color: 'var(--ink-muted)' }}>
          Your vocabulary list is empty.
        </p>
        <p style={{ fontSize: '14px' }}>Add a word above to get started.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {words.map(word => {
        const isOpen = expandedId === word._id;
        const review = formatNextReview(word.nextReviewAt);
        const mainDef = word.definitions?.[0];

        return (
          <div
            key={word._id}
            style={{
              background: '#fff',
              border: '1.5px solid var(--paper-border)',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: isOpen ? 'var(--shadow-md)' : 'var(--shadow-sm)',
              transition: 'box-shadow 0.18s ease',
            }}
          >
            {/* Header row */}
            <button
              onClick={() => setExpandedId(isOpen ? null : word._id)}
              style={{
                width: '100%',
                background: 'none',
                padding: '14px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                borderRadius: 0,
              }}
            >
              {/* Word + phonetic */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 500,
                  fontSize: '17px',
                  color: 'var(--ink)',
                  marginRight: '8px',
                }}>
                  {word.word}
                </span>
                {word.phonetic && (
                  <span style={{ fontSize: '13px', color: 'var(--ink-faint)', fontStyle: 'italic' }}>
                    {word.phonetic}
                  </span>
                )}
                {mainDef?.partOfSpeech && (
                  <span style={{
                    marginLeft: '8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    padding: '2px 7px',
                    borderRadius: '4px',
                    background: posColor(mainDef.partOfSpeech).bg,
                    color: posColor(mainDef.partOfSpeech).text,
                  }}>
                    {mainDef.partOfSpeech}
                  </span>
                )}
              </div>

              {/* Review badge */}
              <span style={{
                fontSize: '12px',
                fontWeight: 600,
                padding: '3px 9px',
                borderRadius: '20px',
                background: review.overdue ? 'var(--amber-light)' : 'var(--paper-warm)',
                color: review.overdue ? 'var(--amber)' : 'var(--ink-muted)',
                flexShrink: 0,
              }}>
                {review.label}
              </span>

              {/* Chevron */}
              <span style={{
                color: 'var(--ink-faint)',
                transform: isOpen ? 'rotate(180deg)' : 'rotate(0)',
                transition: 'transform 0.18s ease',
                fontSize: '12px',
                flexShrink: 0,
              }}>▾</span>
            </button>

            {/* Expanded content */}
            {isOpen && (
              <div style={{
                borderTop: '1px solid var(--paper-border)',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}>
                {word.definitions.slice(0, 3).map((def, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px' }}>
                    <span style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: posColor(def.partOfSpeech).text,
                      background: posColor(def.partOfSpeech).bg,
                      padding: '2px 7px',
                      borderRadius: '4px',
                      alignSelf: 'flex-start',
                      flexShrink: 0,
                      marginTop: '1px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}>
                      {def.partOfSpeech || '—'}
                    </span>
                    <div>
                      <p style={{ fontSize: '14px', color: 'var(--ink)', margin: 0, marginBottom: def.example ? '4px' : 0 }}>
                        {def.definition}
                      </p>
                      {def.example && (
                        <p style={{ fontSize: '13px', color: 'var(--ink-muted)', fontStyle: 'italic', margin: 0 }}>
                          "{def.example}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}

                {/* Stats */}
                <div style={{
                  display: 'flex',
                  gap: '16px',
                  paddingTop: '8px',
                  borderTop: '1px solid var(--paper-border)',
                  fontSize: '13px',
                  color: 'var(--ink-faint)',
                }}>
                  <span>✓ {word.totalCorrect} correct</span>
                  <span>✗ {word.totalIncorrect} missed</span>
                  <span>🔁 Streak: {word.repetitions}</span>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {devMode && !review.overdue && (
                    <button
                      onClick={() => onAdvance(word._id)}
                      style={{
                        background: 'var(--amber-light)',
                        color: 'var(--amber)',
                        padding: '6px 14px',
                        fontSize: '13px',
                        fontWeight: 600,
                      }}
                    >
                      ⚡ Make due now
                    </button>
                  )}
                  <button
                    onClick={() => onDelete(word._id)}
                    style={{
                      background: 'var(--red-light)',
                      color: 'var(--red)',
                      padding: '6px 14px',
                      fontSize: '13px',
                      fontWeight: 600,
                      marginLeft: 'auto',
                    }}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
