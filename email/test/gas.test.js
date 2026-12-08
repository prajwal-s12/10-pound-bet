// Runs the real gas.js against fake Apps Script services, a fake Gmail and a fake Firestore REST API.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");

function makeEnv({ now = Date.UTC(2026, 11, 8, 6, 5), settings = {}, failSend = false } = {}) {
  const DB = {};          // path -> plain object
  const C = require("../core.js");
  const clock = { now };
  const props = { UID: "u1", TOKEN_SECRET: "secret", EMAIL: "me@gmail.com" };
  const cache = new Map();
  const mail = { threads: new Map(), sent: [], seq: 0 };

  const msg = (thread, from, subject, text, html) => {
    const m = { id: "m" + (++mail.seq), from, subject, text, html, date: clock.now, read: false, thread };
    thread.messages.push(m);
    return {
      getId: () => m.id, getThread: () => thrApi(thread), markUnread: () => { m.read = false; }, markRead: () => { m.read = true; },
      getFrom: () => m.from, getPlainBody: () => m.text, getDate: () => new Date(m.date), isDraft: () => false, isInTrash: () => false,
      createDraftReply: (body, o) => ({ send: () => { if (failSend) throw new Error("Gmail down"); const r = msg(thread, "Me <me@gmail.com>", "Re: " + subject, body, o.htmlBody); mail.sent.push(r); return r; } })
    };
  };
  const thrApi = t => ({ getId: () => t.id, addLabel() {}, moveToInbox() {}, getMessages: () => t.messages.map(m => msgApi(m)) });
  const msgApi = m => ({
    getId: () => m.id, getFrom: () => m.from, getPlainBody: () => m.text, getDate: () => new Date(m.date), isDraft: () => false, isInTrash: () => false,
    markRead() { m.read = true; }, markUnread() { m.read = false; }, getThread: () => thrApi(m.thread),
    createDraftReply: (body, o) => ({ send: () => { const r = msg(m.thread, "Me <me@gmail.com>", "Re", body, o.htmlBody); mail.sent.push({ subject: "Re", text: body, html: o.htmlBody }); return r; } })
  });
  const userReply = (threadId, text, from = "Prajwal <me@gmail.com>") => { const t = mail.threads.get(threadId); msg(t, from, "Re", text); };

  const root = "projects/pound-bet/databases/(default)/documents";
  const fetch = (url, o) => {
    const res = (code, body) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(body) });
    const u = new URL(url), p = decodeURIComponent(u.pathname).replace("/v1/" + root, "").replace(/^\//, "");
    const body = o.payload ? JSON.parse(o.payload) : null;
    if (o.method === "get") return DB[p] ? res(200, { fields: C.toFields(DB[p]) }) : res(404, { error: { status: "NOT_FOUND" } });
    if (o.method === "patch") { const fields = C.fromFields(body.fields); DB[p] = Object.assign(DB[p] || {}, fields); return res(200, {}); }
    if (p === ":commit") {
      const w = body.writes[0], dp = w.update.name.replace(root + "/", "");
      if (w.currentDocument && w.currentDocument.exists === false && DB[dp]) return res(400, { error: { status: "FAILED_PRECONDITION" } });
      DB[dp] = C.fromFields(w.update.fields); return res(200, {});
    }
    if (p.endsWith(":runQuery")) {
      const parent = p.replace(":runQuery", ""), q = body.structuredQuery, col = q.from[0].collectionId, f = q.where.fieldFilter, v = C.fromValue(f.value);
      const out = Object.keys(DB).filter(k => k.startsWith(parent + "/" + col + "/") && k.split("/").length === parent.split("/").length + 2)
        .filter(k => f.op === "EQUAL" ? DB[k][f.field.fieldPath] === v : DB[k][f.field.fieldPath] >= v)
        .map(k => ({ document: { name: root + "/" + k, fields: C.toFields(DB[k]) } }));
      return res(200, out);
    }
    throw new Error("unexpected " + o.method + " " + p);
  };

  const sandbox = {
    console: { log() {}, warn() {}, error() {} }, JSON, Math, Date: class extends Date { constructor(...a) { super(...(a.length ? a : [clock.now])); } static now() { return clock.now; } },
    Object, String, Number, Array, Error, encodeURIComponent, decodeURIComponent, URL,
    PropertiesService: { getScriptProperties: () => ({ getProperties: () => ({ ...props }), getProperty: k => props[k], setProperty: (k, v) => { props[k] = v; } }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => "me@gmail.com" }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v) }) },
    ScriptApp: { getOAuthToken: () => "tok", getService: () => ({ getUrl: () => "https://script.test/exec" }), getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() {} }) }) }) },
    UrlFetchApp: { fetch },
    Utilities: {
      formatDate: (d, tz) => { const s = new Intl.DateTimeFormat("sv-SE", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d); return s.replace(",", ""); },
      getUuid: () => crypto.randomUUID(),
      computeHmacSha256Signature: (s, k) => [...crypto.createHmac("sha256", k).update(s).digest()].map(b => (b > 127 ? b - 256 : b)),
      base64EncodeWebSafe: s => Buffer.from(s).toString("base64url")
    },
    GmailApp: {
      createDraft: (to, subject, text, o) => ({ send: () => {
        if (failSend) throw new Error("Gmail down");
        const t = { id: "t" + (mail.threads.size + 1), messages: [] }; mail.threads.set(t.id, t);
        const m = msg(t, "Me <me@gmail.com>", subject, text, o.htmlBody); mail.sent.push({ to, subject, text, html: o.htmlBody }); return m;
      } }),
      getThreadById: id => mail.threads.has(id) ? thrApi(mail.threads.get(id)) : null,
      getUserLabelByName: () => ({}), createLabel: () => ({})
    },
    HtmlService: { createHtmlOutput: h => ({ html: h, addMetaTag() { return this; }, setTitle() { return this; }, setXFrameOptionsMode() { return this; } }), XFrameOptionsMode: { DEFAULT: 1 } }
  };
  sandbox.module = undefined;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../core.js"), "utf8").replace('if (typeof module !== "undefined") module.exports = CORE;', "this.CORE = CORE;"), sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../gas.js"), "utf8"), sandbox);

  DB["users/u1/pd/settings"] = { tz: "Europe/Berlin", wake: "07:00", bed: "23:00", interval: 120, med: { min: 2, std: 10 }, mob: { min: 5, std: 15 }, email: { enabled: true }, pause: {}, ...settings };
  DB["users/u1/pd/library"] = { affirmations: Array.from({ length: 12 }, (_, i) => ({ id: "a" + (i + 1), text: "Aff " + (i + 1), hidden: false })) };
  DB["users/u1/days/2026-12-08"] = { tasks: [{ text: "Read 20 pages" }] };
  return { DB, mail, clock, g: sandbox, userReply, setNow: ms => { clock.now = ms; } };
}
const berlin = (h, m = 0, d = 8) => Date.UTC(2026, 11, d, h - 1, m); // CET = UTC+1 in December

test("tick sends the morning email once at wake time, with all 12 affirmations, and records it", () => {
  const e = makeEnv({ now: berlin(7, 3) });
  e.g.tick(); e.g.tick(); // second run (or an overlapping retry) must not resend
  assert.equal(e.mail.sent.length, 1);
  const m = e.mail.sent[0];
  assert.equal(m.subject, "Good morning — Build the person you want to become.");
  for (let i = 1; i <= 12; i++) assert.ok(m.text.includes("Aff " + i));
  assert.ok(m.text.includes("Read 20 pages"));
  assert.match(m.text, /https:\/\/script\.test\/exec\?t=[a-f0-9]{64}/);
  const d = e.DB["users/u1/emailDeliveries/2026-12-08_0700"];
  assert.equal(d.status, "sent");
  assert.equal(e.DB["users/u1/checkins/2026-12-08_0700"].kind, "morning");
  assert.equal(e.DB["users/u1/pd/emailStatus"].ok, true);
});

test("nothing is sent while asleep, when disabled, or when paused", () => {
  let e = makeEnv({ now: berlin(3) }); e.g.tick(); assert.equal(e.mail.sent.length, 0);
  e = makeEnv({ now: berlin(7, 1), settings: { email: { enabled: false } } }); e.g.tick(); assert.equal(e.mail.sent.length, 0);
  e = makeEnv({ now: berlin(7, 1), settings: { pause: { mode: "illness", from: "2026-12-08" } } }); e.g.tick(); assert.equal(e.mail.sent.length, 0);
});

test("a reply is parsed into the check-in and habit completions go to pdInbox; reprocessing creates no duplicates", () => {
  const e = makeEnv({ now: berlin(9, 2) });
  e.g.tick();
  const d = e.DB["users/u1/emailDeliveries/2026-12-08_0900"];
  e.userReply(d.threadId, "Mood: 4\nEmotions: calm, hopeful\nThoughts: Looking forward to finishing my project\nMeditation: 10 minutes\n\nOn Tue, 8 Dec 2026 at 09:00, Me <me@gmail.com>\nwrote:\n> Mood:");
  e.setNow(berlin(9, 12)); e.g.tick();
  const c = e.DB["users/u1/checkins/2026-12-08_0900"];
  assert.equal(c.mood, 4); assert.deepEqual(c.emotions, ["Peace", "Hope"]); assert.equal(c.source, "email");
  const inbox = Object.keys(e.DB).filter(k => k.startsWith("users/u1/pdInbox/"));
  assert.equal(inbox.length, 1); assert.equal(e.DB[inbox[0]].mins, 10);
  // the delivery remembers the reply; running again (or a crash before saving `seen`) doesn't duplicate anything
  e.setNow(berlin(9, 22)); e.g.tick();
  assert.equal(Object.keys(e.DB).filter(k => k.startsWith("users/u1/pdInbox/")).length, 1);
  e.DB["users/u1/emailDeliveries/2026-12-08_0900"].seen = [];
  e.g.tick();
  assert.equal(Object.keys(e.DB).filter(k => k.startsWith("users/u1/pdInbox/")).length, 1);
});

test("a partial second reply keeps the earlier answers; edits are timestamped and thoughts keep history", () => {
  const e = makeEnv({ now: berlin(11, 1) });
  e.g.tick();
  const d = e.DB["users/u1/emailDeliveries/2026-12-08_1100"];
  e.userReply(d.threadId, "Mood: 2\nEmotions: anxious\nThoughts: Worried about the deadline");
  e.setNow(berlin(11, 11)); e.g.tick();
  e.userReply(d.threadId, "Thoughts: It's one step at a time\nMood afterwards: 3");
  e.setNow(berlin(11, 21)); e.g.tick();
  const c = e.DB["users/u1/checkins/2026-12-08_1100"];
  assert.equal(c.mood, 2); assert.deepEqual(c.emotions, ["Anxiety"]); assert.equal(c.after, 3);
  assert.equal(c.thought, "It's one step at a time");
  assert.equal(c.thoughtHistory[0].text, "Worried about the deadline");
  assert.ok(c.submittedAt < c.editedAt);
});

test("replies from other senders are ignored; invalid lines get one correction email", () => {
  const e = makeEnv({ now: berlin(13, 1) });
  e.g.tick();
  const d = e.DB["users/u1/emailDeliveries/2026-12-08_1300"];
  e.userReply(d.threadId, "Mood: 5", "Someone <other@example.com>");
  e.userReply(d.threadId, "Mood: 9\nEmotions: tired", "Me <m.e+grow@googlemail.com>");
  e.setNow(berlin(13, 11)); e.g.tick();
  const c = e.DB["users/u1/checkins/2026-12-08_1300"];
  assert.equal(c.mood, undefined); assert.deepEqual(c.emotions, ["Tiredness"]);
  const fix = e.mail.sent.filter(m => /couldn't read|weren't/.test(m.text || ""));
  assert.equal(fix.length, 1);
  e.setNow(berlin(13, 21)); e.g.tick(); // the correction email itself is not parsed as a reply
  assert.equal(e.mail.sent.filter(m => /weren't/.test(m.text || "")).length, 1);
});

test("morning promise and hard thing, and the evening commitment, become inbox items", () => {
  const e = makeEnv({ now: berlin(7, 1) });
  e.g.tick();
  e.userReply(e.DB["users/u1/emailDeliveries/2026-12-08_0700"].threadId, "Promise: Send the application\nHard thing: Call the landlord\nAffirmations: done");
  e.setNow(berlin(7, 11)); e.g.tick();
  assert.equal(e.DB["users/u1/pdInbox/2026-12-08_0700_promise"].text, "Send the application");
  assert.equal(e.DB["users/u1/pdInbox/2026-12-08_0700_challenge"].text, "Call the landlord");
  assert.ok(Object.keys(e.DB).some(k => k.startsWith("users/u1/pdInbox/m") && e.DB[k].type === "aff"));
  e.setNow(berlin(23, 2)); e.g.tick();
  const ev = e.mail.sent.find(m => /^Evening reflection/.test(m.subject || ""));
  assert.ok(ev && /Check-ins: \d+ of \d+ answered/.test(ev.text));
  e.userReply(e.DB["users/u1/emailDeliveries/2026-12-08_2300"].threadId, "Commitment: Finish chapter 2\nMood: 4");
  e.setNow(berlin(23, 12)); e.g.tick();
  assert.equal(e.DB["users/u1/pdInbox/2026-12-08_2300_commit"].date, "2026-12-09");
});

test("web form: valid token shows the form; expired, revoked and forged tokens are rejected; opening never completes", () => {
  const e = makeEnv({ now: berlin(15, 1) });
  e.g.tick();
  const tok = e.mail.sent[0].text.match(/\?t=([a-f0-9]{64})/)[1];
  const page = e.g.doGet({ parameter: { t: tok } }).html;
  assert.ok(page.includes("submitForm("));
  assert.equal(e.DB["users/u1/checkins/2026-12-08_1500"].mood, undefined); // opening the link changed nothing
  assert.equal(e.g.submitForm(tok, { mood: "3", emotions: ["Hope"], thoughtMode: "none", mob: "15" }).ok, true);
  assert.equal(e.DB["users/u1/checkins/2026-12-08_1500"].mood, 3);
  assert.equal(e.DB["users/u1/checkins/2026-12-08_1500"].source, "web");
  assert.equal(e.g.submitForm("f".repeat(64), { mood: "3" }).ok, false);
  assert.equal(e.g.submitForm(tok, { mood: "8" }).ok, false);
  e.DB["users/u1/pd/settings"].email.revokedBefore = berlin(16);
  e.setNow(berlin(16, 1));
  assert.match(e.g.doGet({ parameter: { t: tok } }).html, /revoked/);
  e.DB["users/u1/pd/settings"].email.revokedBefore = 0;
  e.setNow(berlin(15, 1) + 37 * 3600000);
  assert.match(e.g.doGet({ parameter: { t: tok } }).html, /expired/);
});

test("a failed send is recorded and the check-in is excused, so it can't cost money", () => {
  const e = makeEnv({ now: berlin(17, 1), failSend: true });
  e.g.tick();
  assert.equal(e.DB["users/u1/emailDeliveries/2026-12-08_1700"].status, "failed");
  assert.equal(e.DB["users/u1/checkins/2026-12-08_1700"].status, "excused");
  e.g.tick(); // and it isn't retried into a duplicate later
  assert.equal(e.DB["users/u1/emailDeliveries/2026-12-08_1700"].status, "failed");
});

test("privacy mode: reminder-only emails and replies are not stored", () => {
  const e = makeEnv({ now: berlin(19, 1), settings: { privacy: true } });
  e.g.tick();
  assert.ok(!/\?t=/.test(e.mail.sent[0].text));
  e.userReply(e.DB["users/u1/emailDeliveries/2026-12-08_1900"].threadId, "Mood: 4");
  e.setNow(berlin(19, 11)); e.g.tick();
  assert.equal(e.DB["users/u1/checkins/2026-12-08_1900"].mood, undefined);
});

test("DST: the morning email still goes at 07:00 local after the clocks change", () => {
  const e = makeEnv({ now: Date.UTC(2027, 2, 28, 5, 3) }); // 28 Mar 2027 07:03 CEST (UTC+2)
  e.g.tick();
  assert.ok(e.DB["users/u1/emailDeliveries/2027-03-28_0700"]);
});
