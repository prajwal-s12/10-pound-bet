# Grow email check-ins: setup

The emails run **free on your own Google account** with Google Apps Script. Your Gmail sends the morning, two-hourly and evening emails to itself, reads your replies, and saves them to the app's Firestore database. There's no domain, mail provider, server or password to manage, and nothing leaves Google.

Setup takes about 15 minutes, once.

## What you get
- **Morning email** at wake time ("Good morning — Build the person you want to become."): all your affirmations, today's non-negotiable and challenge, meditation and mobility targets, today's commitments, a one-minute visualisation, the six morning questions and the first check-in.
- **Check-ins** every 2 hours (configurable) until bedtime. Quick mode is mood, emotions and a thought; the rest is optional.
- **Evening reflection** at bedtime: a summary of the day, the eleven questions, and the final check-in.
- Three ways to answer:
  1. **Reply to the email** with lines like `Mood: 4`, `Emotions: calm, hopeful`, `Thoughts: …`, `Meditation: 10`, `Affirmations: done`. Numbered answers work for the morning/evening questions (`5. Call the landlord`).
  2. **Tap the link** for a one-tap form (expires after 36 hours, revocable, never marks anything done just by opening it).
  3. **Answer in the app** (Grow → Today → Check-ins).
- A reply with a bad value (e.g. `Mood: 7`) keeps everything else and gets one short correction email.
- Answers merge: a second reply only changes what it mentions.

## 1. Publish the updated database rules
Firebase console → Firestore Database → Rules → paste `firestore.rules` from this repo → **Publish**.

## 2. Copy your user ID
Open the site → **Grow → Settings → Email check-ins** → **Copy** next to your user ID. Leave the switch off for now.

## 3. Create the Apps Script project
Use the **Google account that owns the Firebase project** (`pound-bet`). If your Gmail is a different account, see *Different Google accounts* below.

1. Go to <https://script.google.com> → **New project**. Rename it "10 Pound Bet email".
2. ⚙️ **Project Settings** → tick **Show "appsscript.json" manifest file in editor**. Set the time zone to yours.
3. Back in the **Editor**:
   - Open `appsscript.json` and replace its contents with [`email/appsscript.json`](appsscript.json).
   - Rename `Code.gs` to `core.gs` and replace its contents with [`email/core.js`](core.js).
   - **+ → Script**, name it `gas`, paste [`email/gas.js`](gas.js).
   - Save (⌘S).
4. ⚙️ **Project Settings → Script properties → Add**: `UID` = the user ID you copied. Optional: `EMAIL` (defaults to this account's address), `PROJECT_ID` (defaults to `pound-bet`).

## 4. Authorise and start the timer
In the editor choose the function **`setup`** → **Run**. Google asks for permission: **Review permissions** → choose your account → *Google hasn't verified this app* → **Advanced → Go to 10 Pound Bet email (unsafe)**. It's your own script, so Google shows this warning for any personal project → **Allow**.

The execution log should end with `Ready. Trigger runs every 10 minutes.` It installs a trigger that checks every 10 minutes what's due.

## 5. Deploy the one-tap form
**Deploy → New deployment** → type **Web app** → *Execute as*: **Me**, *Who has access*: **Anyone** → **Deploy**. Copy the URL, and add it as a script property `WEBAPP_URL` (the script can usually find it itself, but this makes it certain).

"Anyone" only means the link works without signing in. Each emailed link carries a random 256-bit token that's valid for one check-in, for 36 hours.

## 6. Test, then switch on
- Run **`sendTestEmail`** in the editor. A test email should arrive.
- In the app: **Grow → Settings → Email check-ins** → switch on. The status line should say *Email connected* within 10 minutes.
- Optional: in **On the line**, put check-ins, the morning intention or the evening reflection on your £10 slip. Same rules as the other habits: opt-in, 7 penalty-free days first, failures excused.

### Notifications
Emails to yourself sometimes don't notify. The script marks each one unread and labels it **10 Pound Bet**. In the Gmail app → Settings → your account → **Manage labels → 10 Pound Bet → Label notifications** (Android) or set notifications to *All new mail* (iOS).

## Different Google accounts
If the Gmail you want to use isn't the Firebase owner: Firebase console → ⚙️ Project settings → **Users and permissions** → **Add member** → that Gmail address, role **Editor**. Then build the script in that Gmail account.

Alternatively, create a service account key (Project settings → Service accounts → Generate new private key) and paste the whole JSON into a script property `SERVICE_ACCOUNT`. Treat it like a password.

## Free limits (consumer Google account)
Apps Script allows 100 email recipients a day (this uses about 10–15), 20,000 URL fetches a day, and 90 minutes of trigger time a day (this uses about 5–10). Firestore's free tier is 50k reads and 20k writes a day.

## Reliability
- **No duplicates:** each scheduled email has an id like `2026-12-09_0700`. The script creates its delivery record with a "must not exist" condition before sending, so retries and overlapping runs can't send twice.
- **Missed windows:** slots are only sent within 60 minutes of their time. After an outage it skips rather than sending a stale burst. Pauses (vacation, illness) and per-day "No emails" are respected.
- **Clock changes:** times are worked out in your timezone on every run, so summer/winter time is handled.
- **Failed sends:** they're recorded and the check-in is marked **excused**, so a technical failure can never cost money.
- **Replies:** only replies from your own address in the email's thread are read. Quoted text and signatures are stripped. Each message is processed once, and habit completions use ids based on the message, so they can't double-count.
- **Privacy mode:** emails become plain reminders with a link to the app, and replies are ignored.
- **Status:** Grow → Settings shows the last run and any error. The logs hold only ids and counts, never your answers.

## Developing
```bash
node --test email/test
```
Runs the core tests and an end-to-end test of `gas.js` against fake Gmail, Apps Script and Firestore services.

Optional, instead of copy-paste: deploy with [clasp](https://github.com/google/clasp) (`npm i -g @google/clasp`, `clasp login`, enable the Apps Script API at <https://script.google.com/home/usersettings>, then `clasp create --type standalone --rootDir email` and `clasp push`). `.claspignore` keeps the tests out.
