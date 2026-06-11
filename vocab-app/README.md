# Vocab Builder — Smart Spaced-Repetition App

A full-stack MERN application for saving vocabulary words, automatically fetching definitions, and reviewing them with spaced repetition.

---

## Tech Stack

| Layer    | Technology              |
|----------|------------------------|
| Runtime  | Node.js 18+            |
| Backend  | Express.js             |
| Database | MongoDB + Mongoose ORM |
| Frontend | React 18 + Vite        |

---

## Project Structure

```
vocab-app/
├── server/
│   ├── index.js                       # Express entry point
│   ├── models/
│   │   └── Word.js                    # Mongoose schema
│   ├── routes/
│   │   └── words.js                   # API route handlers
│   ├── services/
│   │   ├── dictionaryService.js       # Free Dictionary API client
│   │   └── spacedRepetitionService.js # SR scheduling engine
│   └── middleware/
│       └── errorHandler.js            # Central error handling
└── client/
    └── src/
        ├── App.jsx                    # Root with nav + state
        ├── pages/
        │   ├── LibraryPage.jsx        # Word list & management
        │   └── ReviewPage.jsx         # Review session orchestration
        ├── components/
        │   ├── AddWordForm.jsx        # Word ingestion form
        │   ├── ReviewCard.jsx         # Flashcard with reveal
        │   ├── WordList.jsx           # Expandable word library
        │   ├── Spinner.jsx            # Loading states
        │   └── Toast.jsx              # Feedback notifications
        └── services/
            └── api.js                 # Typed API client
```

---

## Setup & Running

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas URI in `server/.env`

### 1. Install dependencies
```bash
# From the vocab-app root:
npm run install:all
```

### 2. Configure the server
```bash
cd server
cp .env.example .env
# Edit .env if your MongoDB is not on the default local port
```

Environment variables used by the backend:
- `MONGO_URI` - MongoDB connection string
- `PORT` - Express port, default `5001`
- `CLIENT_ORIGIN` - Allowed frontend origin for CORS, default `http://localhost:5173`

### 3. Start the backend only
```bash
cd server
npm run dev
```

### 4. Start the frontend only
```bash
cd client
npm run dev
```

### 5. Start both from the repo root
```bash
# From vocab-app root:
npm install
npm run dev       # starts both server (5001) and client (5173)
```

Then open **http://localhost:5173**

---

## API Endpoints

| Method | Path                    | Description                              |
|--------|-------------------------|------------------------------------------|
| GET    | `/api/words`            | List all saved words                     |
| POST   | `/api/words`            | Add a word (auto-fetches definition)     |
| DELETE | `/api/words/:id`        | Remove a word                            |
| GET    | `/api/words/review`     | Get words currently due for review       |
| POST   | `/api/words/:id/review` | Submit review result `{correct, devMode}`|
| POST   | `/api/words/:id/advance`| (Dev) Force word to be due immediately   |
| GET    | `/api/health`           | Health check                             |

---

## Spaced Repetition Logic

The scheduler lives in `server/services/spacedRepetitionService.js`.

| Result      | Normal mode   | Dev mode    |
|-------------|---------------|-------------|
| Needs work  | +1 day        | +1 minute   |
| Got it right| +3 days (×2 per consecutive correct, max 30 days) | +3 mins (proportional) |

Consecutive correct answers extend the interval geometrically: 3d → 6d → 12d → 24d → 30d.
A single incorrect answer resets the streak.

---

## Dev Test Mode

Click the **⚡ Dev** button in the top-right to toggle Dev Mode.

In Dev Mode:
- Intervals are **minutes** instead of days (1 min / 3 mins)
- Each word in the library shows a **"Make due now"** button to instantly expire its review timer
- A yellow banner confirms the mode is active

This allows a reviewer to complete the full word lifecycle (add → first review → reschedule → re-review) in under 5 minutes.

---

## Design Decisions

**Separation of concerns**: Dictionary API calls are isolated in `dictionaryService.js` and SR logic in `spacedRepetitionService.js` — route handlers only coordinate, not implement.

**Error handling**: All errors flow through the central `errorHandler` middleware. The client `api.js` service normalizes error messages so components only need to `catch(err) => showToast(err.message)`.

**Data model**: Words store definitions as an embedded array (not a separate collection) since definitions are always fetched and displayed with the word — no JOIN overhead.

**Duplicate prevention**: A unique compound index on `{userId, word}` at the DB layer ensures idempotency even under concurrent requests.

**Auth**: Hardcoded `USER_ID = 'test-user'` as specified. The schema is ready for real auth — just swap the constant for `req.user.id`.

**Dev Test Mode**: The UI uses a visible toggle that switches review intervals from days to minutes and a per-word "Make due now" control so the full lifecycle can be exercised quickly.
