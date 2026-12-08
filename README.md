# 10 Pound Bet

A gamified daily to-do list. Set your tasks for the day: finish them all by midnight and win £1, leave one undone and you owe £10 (plus a one-tap reason why).

- **Site:** https://prajwal-s12.github.io/10-pound-bet/
- **Hosting:** GitHub Pages (static `index.html`)
- **Login + database:** Firebase Authentication (Google, email/password) and Cloud Firestore, Spark (free) plan

## Files
- `index.html` — the app shell, bet slip, progress, leaderboard and ledger
- `pd.js`, `pd.css` — **Grow**, the personal development section (see below)
- `config.js` — Firebase web config (public values)
- `firestore.rules` — database security rules: each user can only access `users/{their uid}` and its `days`, `pd`, `pdDays` and `pdWeeks` subcollections; `leaderboard` is readable by any signed-in player
- `docs/email-milestone.md` — design and setup plan for the email-first workflow (Milestone 2)

## Data model
- `users/{uid}` — `{ payTo, daily: [task text], payments: [{id, at, amount, method}] }`
- `users/{uid}/days/{YYYY-MM-DD}` — `{ date, tasks: [{id, text, done, missed?, reason?, reasonTag?}], settled, outcome: won|lost|void, stake, reward }`

- `leaderboard/{uid}` — public scorecard, numbers only: `{ name, photo, streak, streakEnd, best, won, lost, rate, owes, today, todayDone, todayTotal, todayStatus, updatedAt }`. Readable by any signed-in player; each player writes only their own. "Hide me" deletes it.

Days settle lazily: when a player opens the app, any earlier unsettled day is scored (all done = won, otherwise lost) and lost days prompt for reasons.

## Personal development (Grow)

The **Grow** tab adds daily affirmations, meditation, mobility, the seven non-negotiables, daily promises, an intentional challenge, and identity & purpose. It's Milestone 1 of the personal development spec. Email check-ins are Milestone 2 (`docs/email-milestone.md`).

### Data
- `users/{uid}/pd/settings`: schedule (wake, bed, check-in interval, weekly report day, timezone, default `Europe/Berlin`), meditation/mobility targets (min/std/ext), which habits are on the bet (`bet.{affirmations|meditation|mobility} = {on, start, offFrom, calibrated}`), pause (`{mode: vacation|illness|pause, from, to, reason}`), privacy mode
- `users/{uid}/pd/library`: affirmations (the 12 originals from 3 Sep 2023 have ids `a1`–`a12` and `original: true`; they can be edited, given alternative wording, reordered or hidden, never deleted), exercise library, routines, identity, purpose, identity statements, per-principle notes
- `users/{uid}/pdDays/{YYYY-MM-DD}`: `aff` (done, time, focus), `med[]` and `mob[]` sessions (`source: timer|manual`, `late`, moods before/after, reflections, notes), `rest` (mobility recovery day), `promises[]` (`open|kept|broken|excused`, optional `slipTask`), `challenge`, principle `reflect`ions, per-habit `excused` reasons
- `users/{uid}/pdWeeks/{YYYY-Www}`: weekly mobility reflection

Each daily record stores only what you did. A missing record stays missing and is never read as a bad day.

### How it uses the £10 bet
- Nothing is on the line unless you switch it on (Grow → Settings → On the line). Only then does a habit become a managed task (`pd: "meditation"`, etc.) on that day's normal slip, ticked automatically once its minimum target is met.
- The first time you switch a habit on, you get 7 penalty-free calibration days. Switching it off takes effect tomorrow, so today's bet stands.
- Rest days, pause modes and "Excuse today" mark that habit's slip task `excused`. Excused tasks are left out of the win/lose decision everywhere (live status, midnight settlement, leaderboard, reason prompts). A day with only excused tasks is void.
- A single promise can go on the slip with "Bet on it". It's then a normal slip task.
- Moods, emotions and reflections never affect money.
- Existing rules are unchanged: still £10 stake, £1 reward, lazy settlement when the app opens.

### Deploying
1. **Publish the rules first.** Firebase console → Firestore Database → Rules → paste `firestore.rules` → Publish. Until you do, Grow shows "Grow couldn't load" and the rest of the app keeps working.
2. Merge to `main`. GitHub Pages deploys it. When you change them, bump `?v=` on the `pd.js` import and the `pd.css` link in `index.html` so browsers fetch the new files.

No new environment variables, services or migrations: new documents are created with defaults the first time Grow loads.
