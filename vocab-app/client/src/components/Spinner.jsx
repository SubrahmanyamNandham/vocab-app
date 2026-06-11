import React from 'react';

const styles = {
  inline: {
    display: 'inline-block',
    width: '16px',
    height: '16px',
    border: '2px solid currentColor',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 0.6s linear infinite',
  },
  block: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px',
    gap: '12px',
    color: 'var(--ink-faint)',
    fontFamily: 'var(--font-body)',
    fontSize: '14px',
  }
};

export function Spinner({ size = 16, color = 'currentColor' }) {
  return (
    <>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span
        role="status"
        aria-label="Loading"
        style={{ ...styles.inline, width: size, height: size, borderColor: color, borderTopColor: 'transparent' }}
      />
    </>
  );
}

export function LoadingBlock({ message = 'Loading…' }) {
  return (
    <div style={styles.block}>
      <Spinner size={20} color="var(--ink-faint)" />
      <span>{message}</span>
    </div>
  );
}
