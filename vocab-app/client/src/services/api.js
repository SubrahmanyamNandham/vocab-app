const BASE = '/api/words';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.message || data.error || `HTTP ${res.status}`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  /** Fetch all saved words */
  getWords: () =>
    fetch(BASE).then(handleResponse),

  /** Add a new word (auto-fetches definition) */
  addWord: (word) =>
    fetch(BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ word }),
    }).then(handleResponse),

  /** Delete a word */
  deleteWord: (id) =>
    fetch(`${BASE}/${id}`, { method: 'DELETE' }).then(handleResponse),

  /** Get words due for review */
  getDueWords: () =>
    fetch(`${BASE}/review`).then(handleResponse),

  /** Submit a review result */
  submitReview: (id, correct, devMode) =>
    fetch(`${BASE}/${id}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correct, devMode }),
    }).then(handleResponse),

  /** Dev mode: force a word to be due immediately */
  advanceWord: (id) =>
    fetch(`${BASE}/${id}/advance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).then(handleResponse),
};
