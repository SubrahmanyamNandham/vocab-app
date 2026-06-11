import React, { useState, useCallback, useRef } from 'react';

let toastId = 0;

// Exported hook
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type = 'success', duration = 3500) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  return { toasts, show };
}

export function ToastContainer({ toasts }) {
  const containerStyle = {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    zIndex: 9999,
    maxWidth: '360px',
  };

  return (
    <div style={containerStyle} aria-live="polite">
      {toasts.map(t => (
        <Toast key={t.id} {...t} />
      ))}
    </div>
  );
}

function Toast({ message, type }) {
  const colors = {
    success: { bg: 'var(--sage)', text: '#fff' },
    error: { bg: 'var(--red)', text: '#fff' },
    info: { bg: 'var(--ink)', text: '#fff' },
  };
  const c = colors[type] || colors.info;

  return (
    <div
      role="alert"
      style={{
        background: c.bg,
        color: c.text,
        padding: '12px 16px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: 'var(--shadow-md)',
        animation: 'slideUp 0.2s ease',
        lineHeight: 1.4,
      }}
    >
      <style>{`@keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
      {message}
    </div>
  );
}
