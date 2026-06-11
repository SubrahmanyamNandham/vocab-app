import React, { useState, useEffect } from 'react';

export function ReviewCard({ word, onResult, devMode }) {
  const [revealed, setRevealed] = useState(false);

  // Reset reveal state whenever the word changes
  useEffect(() => {
    setRevealed(false);
  }, [word._id]);

  function handleReveal() {
    setRevealed(true);
  }

  function handleResult(correct) {
    onResult(word._id, correct);
  }

  return (
    <div style={{
      background: '#fff',
      border: '1.5px solid var(--paper-border)',
      borderRadius: '16px',
      boxShadow: 'var(--shadow-lg)',
      overflow: 'hidden',
      maxWidth: '560px',
      width: '100%',
      margin: '0 auto',
    }}>
      {/* Card header */}
      <div style={{
        padding: '40px 40px 32px',
        textAlign: 'center',
        background: 'var(--paper)',
        borderBottom: revealed ? '1.5px solid var(--paper-border)' : 'none',
      }}>
        {/* Progress hint */}
        <p style={{
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'var(--ink-faint)',
          marginBottom: '24px',
        }}>
          What does this word mean?
        </p>

        {/* The word */}
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: 'clamp(36px, 8vw, 52px)',
          color: 'var(--ink)',
          letterSpacing: '-0.02em',
          lineHeight: 1.1,
          marginBottom: word.phonetic ? '12px' : '0',
        }}>
          {word.word}
        </h2>

        {word.phonetic && (
          <p style={{
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            fontSize: '18px',
            color: 'var(--ink-faint)',
            fontWeight: 300,
          }}>
            {word.phonetic}
          </p>
        )}
      </div>

      {/* Definitions area */}
      {!revealed ? (
        <div style={{ padding: '32px 40px', textAlign: 'center' }}>
          <button
            onClick={handleReveal}
            style={{
              background: 'var(--ink)',
              color: 'var(--paper)',
              padding: '14px 36px',
              fontSize: '15px',
              fontWeight: 600,
              borderRadius: '10px',
              letterSpacing: '0.01em',
            }}
          >
            Reveal definition
          </button>
        </div>
      ) : (
        <div>
          {/* Definitions */}
          <div style={{ padding: '28px 40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {word.definitions.slice(0, 2).map((def, i) => (
              <div key={i}>
                <span style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  color: 'var(--sage-dark)',
                  background: 'var(--sage-light)',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  marginBottom: '8px',
                }}>
                  {def.partOfSpeech || 'definition'}
                </span>
                <p style={{ fontSize: '16px', color: 'var(--ink)', lineHeight: 1.6, margin: 0, marginBottom: def.example ? '8px' : 0 }}>
                  {def.definition}
                </p>
                {def.example && (
                  <p style={{
                    fontSize: '14px',
                    color: 'var(--ink-muted)',
                    fontFamily: 'var(--font-display)',
                    fontStyle: 'italic',
                    fontWeight: 300,
                    lineHeight: 1.5,
                    margin: 0,
                    paddingLeft: '12px',
                    borderLeft: '2px solid var(--paper-border)',
                  }}>
                    {def.example}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Judgment buttons */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '0',
            borderTop: '1.5px solid var(--paper-border)',
          }}>
            <button
              onClick={() => handleResult(false)}
              style={{
                background: 'var(--red-light)',
                color: 'var(--red)',
                padding: '18px',
                fontSize: '14px',
                fontWeight: 700,
                borderRadius: 0,
                borderRight: '1px solid var(--paper-border)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '22px' }}>✗</span>
              <span>Needs work</span>
              <span style={{ fontWeight: 400, fontSize: '12px', opacity: 0.7 }}>
                {devMode ? 'Review in 1 min' : 'Review in 1 day'}
              </span>
            </button>
            <button
              onClick={() => handleResult(true)}
              style={{
                background: 'var(--sage-light)',
                color: 'var(--sage-dark)',
                padding: '18px',
                fontSize: '14px',
                fontWeight: 700,
                borderRadius: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <span style={{ fontSize: '22px' }}>✓</span>
              <span>Got it right</span>
              <span style={{ fontWeight: 400, fontSize: '12px', opacity: 0.7 }}>
                {devMode ? 'Review in 3 mins' : 'Review in 3 days'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
