const express = require('express');
const router = express.Router();
const Word = require('../models/Word');
const { fetchWordDefinition } = require('../services/dictionaryService');
const { calculateNextReview } = require('../services/spacedRepetitionService');

const USER_ID = 'test-user';

// ─── GET /api/words ──────────────────────────────────────────────────────────
// Returns all words for the user, sorted alphabetically
router.get('/', async (req, res, next) => {
  try {
    const words = await Word.find({ userId: USER_ID })
      .sort({ word: 1 })
      .lean();
    res.json(words);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/words ─────────────────────────────────────────────────────────
// Add a new word: fetches definition then saves to DB
router.post('/', async (req, res, next) => {
  try {
    const { word } = req.body;
    if (!word || typeof word !== 'string' || !word.trim()) {
      const err = new Error('A word is required.');
      err.status = 400;
      return next(err);
    }

    // Check if already saved (case-insensitive)
    const exists = await Word.findOne({ userId: USER_ID, word: word.trim().toLowerCase() });
    if (exists) {
      const err = new Error('This word is already in your vocabulary list.');
      err.status = 409;
      return next(err);
    }

    // Fetch definition from external API
    const wordData = await fetchWordDefinition(word);

    const newWord = new Word({
      userId: USER_ID,
      ...wordData,
    });
    await newWord.save();
    res.status(201).json(newWord);
  } catch (err) {
    next(err);
  }
});

// ─── DELETE /api/words/:id ────────────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const word = await Word.findOneAndDelete({ _id: req.params.id, userId: USER_ID });
    if (!word) {
      const err = new Error('Word not found.');
      err.status = 404;
      return next(err);
    }
    res.json({ message: 'Word deleted.', id: req.params.id });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/words/review ───────────────────────────────────────────────────
// Returns all words currently due for review
router.get('/review', async (req, res, next) => {
  try {
    const now = new Date();
    const dueWords = await Word.find({
      userId: USER_ID,
      nextReviewAt: { $lte: now },
    })
      .sort({ nextReviewAt: 1 })
      .lean();
    res.json(dueWords);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/words/:id/review ───────────────────────────────────────────────
// Submit a review result: { correct: boolean, devMode: boolean }
router.post('/:id/review', async (req, res, next) => {
  try {
    const { correct, devMode = false } = req.body;
    if (typeof correct !== 'boolean') {
      const err = new Error('`correct` (boolean) is required.');
      err.status = 400;
      return next(err);
    }

    const word = await Word.findOne({ _id: req.params.id, userId: USER_ID });
    if (!word) {
      const err = new Error('Word not found.');
      err.status = 404;
      return next(err);
    }

    const updates = calculateNextReview(word, correct, devMode);
    Object.assign(word, updates);
    await word.save();

    res.json(word);
  } catch (err) {
    next(err);
  }
});

// ─── POST /api/words/:id/advance ─────────────────────────────────────────────
// Dev Mode: force word to be due immediately
router.post('/:id/advance', async (req, res, next) => {
  try {
    const word = await Word.findOneAndUpdate(
      { _id: req.params.id, userId: USER_ID },
      { nextReviewAt: new Date(Date.now() - 1000) },
      { new: true }
    );
    if (!word) {
      const err = new Error('Word not found.');
      err.status = 404;
      return next(err);
    }
    res.json(word);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
