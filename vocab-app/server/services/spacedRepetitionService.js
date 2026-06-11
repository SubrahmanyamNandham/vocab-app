/**
 * Spaced Repetition Engine
 *
 * Base schedule:
 *   "Needs work" (incorrect) → 1 day
 *   "Got it right" (correct)  → 3 days (doubles each consecutive correct streak up to 30 days)
 *
 * Dev Mode intervals (minutes instead of days):
 *   "Needs work" → 1 minute
 *   "Got it right" → 3 minutes (proportionally scaled)
 */

const BASE_INTERVALS_DAYS = {
  correct: 3,
  incorrect: 1,
};

const DEV_INTERVALS_MINUTES = {
  correct: 3,
  incorrect: 1,
};

const MAX_INTERVAL_DAYS = 30;

/**
 * Calculate the next review date and updated SR fields.
 *
 * @param {Object} word   - Current word document fields
 * @param {boolean} correct  - Whether the user answered correctly
 * @param {boolean} devMode  - Whether dev mode (minute-scale) is active
 * @returns {Object}       - Fields to $set on the document
 */
function calculateNextReview(word, correct, devMode = false) {
  const now = new Date();

  let nextInterval;
  let newRepetitions;

  if (!correct) {
    // Reset streak on incorrect
    newRepetitions = 0;
    nextInterval = devMode ? minutesToMs(DEV_INTERVALS_MINUTES.incorrect) : daysToMs(BASE_INTERVALS_DAYS.incorrect);
  } else {
    newRepetitions = (word.repetitions || 0) + 1;
    if (devMode) {
      // Scale minutes: 3 min * 2^(streak-1), max 30 min
      const minuteInterval = Math.min(DEV_INTERVALS_MINUTES.correct * Math.pow(2, newRepetitions - 1), 30);
      nextInterval = minutesToMs(minuteInterval);
    } else {
      // Scale days: 3 days * 2^(streak-1), max 30 days
      const dayInterval = Math.min(BASE_INTERVALS_DAYS.correct * Math.pow(2, newRepetitions - 1), MAX_INTERVAL_DAYS);
      nextInterval = daysToMs(dayInterval);
    }
  }

  const nextReviewAt = new Date(now.getTime() + nextInterval);

  return {
    interval: nextInterval,
    repetitions: newRepetitions,
    nextReviewAt,
    lastReviewedAt: now,
    totalCorrect: (word.totalCorrect || 0) + (correct ? 1 : 0),
    totalIncorrect: (word.totalIncorrect || 0) + (correct ? 0 : 1),
  };
}

/**
 * Get a human-readable string for how long until next review.
 */
function formatNextReview(nextReviewAt, devMode) {
  const diffMs = new Date(nextReviewAt) - new Date();
  if (diffMs <= 0) return 'due now';

  if (devMode) {
    const mins = Math.round(diffMs / 60000);
    return `${mins} min${mins !== 1 ? 's' : ''}`;
  }

  const days = Math.round(diffMs / 86400000);
  return `${days} day${days !== 1 ? 's' : ''}`;
}

function daysToMs(days) {
  return days * 24 * 60 * 60 * 1000;
}

function minutesToMs(minutes) {
  return minutes * 60 * 1000;
}

module.exports = { calculateNextReview, formatNextReview };
