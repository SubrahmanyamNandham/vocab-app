const mongoose = require('mongoose');

const definitionSchema = new mongoose.Schema({
  partOfSpeech: { type: String, default: '' },
  definition: { type: String, required: true },
  example: { type: String, default: '' },
}, { _id: false });

const wordSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true, default: 'test-user' },
  word: { type: String, required: true, trim: true, lowercase: true },
  phonetic: { type: String, default: '' },
  definitions: [definitionSchema],

  // Spaced repetition fields
  interval: { type: Number, default: 0 },       // days until next review
  repetitions: { type: Number, default: 0 },    // how many times answered correctly in a row
  nextReviewAt: { type: Date, default: Date.now },
  lastReviewedAt: { type: Date, default: null },

  // Stats
  totalCorrect: { type: Number, default: 0 },
  totalIncorrect: { type: Number, default: 0 },
}, {
  timestamps: true,
});

// Compound index to prevent duplicate words per user
wordSchema.index({ userId: 1, word: 1 }, { unique: true });

// Index for efficient "due for review" queries
wordSchema.index({ userId: 1, nextReviewAt: 1 });

module.exports = mongoose.model('Word', wordSchema);
