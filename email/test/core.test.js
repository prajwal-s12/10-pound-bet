// Run: node --test email/test
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../core.js");

const S = { wake: "07:00", bed: "23:00", interval: 120, pause: {} };

test("schedule: morning, two-hourly check-ins, evening; no separate first or last check-in", () => {
  const s = C.schedule(S, "2026-12-08");
  assert.deepEqual(s.map(x => `${x.slot} ${x.kind}`), ["07:00 morning", "09:00 checkin", "11:00 checkin", "13:00 checkin", "15:00 checkin", "17:00 checkin", "19:00 checkin", "21:00 checkin", "23:00 evening"]);
  assert.equal(s[0].id, "2026-12-08_0700");
});

test("schedule: weekday overrides, days off and bedtime after midnight", () => {
  const sat = C.schedule({ ...S, days: { 6: { wake: "09:30", bed: "00:30" } } }, "2026-12-12");
  assert.equal(sat[0].slot, "09:30");
  assert.equal(sat.at(-1).slot, "00:30");
  assert.equal(sat.at(-1).min, 24 * 60 + 30);
  assert.equal(sat.at(-1).date, "2026-12-12");
  assert.deepEqual(C.schedule({ ...S, days: { 0: { off: true } } }, "2026-12-13"), []);
});

test("dueSlots: sends within the window only, never during sleep, never twice per slot id", () => {
  assert.deepEqual(C.dueSlots(S, "2026-12-08", 7 * 60 + 5).map(x => x.id), ["2026-12-08_0700"]);
  assert.deepEqual(C.dueSlots(S, "2026-12-08", 3 * 60), []); // 03:00 asleep
  assert.deepEqual(C.dueSlots(S, "2026-12-08", 8 * 60 + 30), []); // 07:00 window closed after an outage: skipped, not sent late
  const late = { ...S, bed: "00:30" };
  assert.deepEqual(C.dueSlots(late, "2026-12-09", 40).map(x => x.id), ["2026-12-08_0030"]); // after midnight: yesterday's evening
});

test("dueSlots: pause modes stop emails", () => {
  const p = { ...S, pause: { mode: "vacation", from: "2026-12-07", to: "2026-12-10" } };
  assert.deepEqual(C.dueSlots(p, "2026-12-08", 7 * 60), []);
  assert.equal(C.dueSlots(p, "2026-12-11", 7 * 60).length, 1);
});

test("nextSlot rolls over to tomorrow", () => {
  assert.equal(C.nextSlot(S, "2026-12-08", 23 * 60 + 10).id, "2026-12-09_0700");
  assert.equal(C.nextSlot(S, "2026-12-08", 9 * 60).slot, "11:00");
});

test("stripQuoted removes Gmail (EN/DE) quotes, > lines and signatures", () => {
  const body = "Mood: 4\nEmotions: calm\n\nOn Tue, 8 Dec 2026 at 09:00, Me <me@gmail.com>\nwrote:\n> Mood:\n> Emotions:";
  assert.equal(C.stripQuoted(body), "Mood: 4\nEmotions: calm");
  const de = "Mood: 2\n\nAm Di., 8. Dez. 2026 um 09:00 Uhr schrieb Me <me@gmail.com>:\n> Mood:";
  assert.equal(C.stripQuoted(de), "Mood: 2");
  assert.equal(C.stripQuoted("Mood: 3\n-- \nPrajwal\nSent from my iPhone"), "Mood: 3");
});

test("parseReply: the spec's example reply", () => {
  const r = C.parseReply("Mood: 4\nEmotions: Calm, hopeful\nThoughts: Looking forward to finishing my project\nTrigger: Made good progress\nReframe: I am progressing at my own pace\nPositive action: Finish the next small task\nMood afterwards: 5", "checkin");
  assert.equal(r.fields.mood, 4);
  assert.deepEqual(r.fields.emotions, ["Peace", "Hope"]);
  assert.equal(r.fields.thought, "Looking forward to finishing my project");
  assert.equal(r.fields.thoughtMode, "recorded");
  assert.equal(r.fields.trigger, "Made good progress");
  assert.equal(r.fields.reframe, "I am progressing at my own pace");
  assert.equal(r.fields.action, "Finish the next small task");
  assert.equal(r.fields.after, 5);
  assert.deepEqual(r.errors, []);
});

test("parseReply: habit completions and multi-line answers", () => {
  const r = C.parseReply("Affirmations: Done\nMeditation: 10 minutes\nMobility: 15\nThoughts: first line\nsecond line", "morning");
  assert.deepEqual(r.habits, { aff: true, med: 10, mob: 15 });
  assert.equal(r.fields.thought, "first line\nsecond line");
  assert.deepEqual(C.parseReply("Meditation: 1h", "checkin").habits, { med: 60 });
  assert.deepEqual(C.parseReply("Meditation: done", "checkin").habits, { med: "done" });
});

test("parseReply: invalid values produce errors and are not stored; other answers kept", () => {
  const r = C.parseReply("Mood: 7\nEmotions: tired\nMeditation: lots", "checkin");
  assert.equal(r.fields.mood, undefined);
  assert.deepEqual(r.fields.emotions, ["Tiredness"]);
  assert.equal(r.errors.length, 2);
});

test("parseReply: no notable thought / declined, custom emotions, morning labels and numbers", () => {
  assert.equal(C.parseReply("Thoughts: none", "checkin").fields.thoughtMode, "none");
  assert.equal(C.parseReply("Thoughts: skip", "checkin").fields.thoughtMode, "declined");
  assert.deepEqual(C.parseReply("Emotions: nostalgic, anxious", "checkin").fields, { emotions: ["Anxiety"], customEmotions: ["Nostalgic"] });
  const m = C.parseReply("Promise: Send the application\n5. Ask the professor\nGrateful: sunshine", "morning");
  assert.equal(m.fields.promise, "Send the application");
  assert.equal(m.fields.hard, "Ask the professor");
  assert.equal(m.fields.grateful, "sunshine");
  const e = C.parseReply("11. Finish chapter 2\nGrateful: friends, food, sleep", "evening");
  assert.equal(e.fields.commitment, "Finish chapter 2");
  assert.equal(e.fields.grateful3, "friends, food, sleep");
});

test("parseReply: empty or quote-only replies are empty", () => {
  assert.equal(C.parseReply("\n\nOn Tue, X wrote:\n> Mood: 4", "checkin").empty, true);
});

test("cleanForm validates web submissions", () => {
  const r = C.cleanForm("checkin", { mood: "3", emotions: ["Hope", "Nonsense"], thought: "", thoughtMode: "none", med: "12", aff: true, reframePrompts: { fact: "interpretation", evil: "x" } });
  assert.equal(r.fields.mood, 3);
  assert.deepEqual(r.fields.emotions, ["Hope"]);
  assert.equal(r.fields.thoughtMode, "none");
  assert.deepEqual(r.fields.reframePrompts, { fact: "interpretation" });
  assert.deepEqual(r.habits, { aff: true, med: 12 });
  assert.equal(C.cleanForm("checkin", { mood: "9" }).errors.length, 1);
});

test("statusFor: upcoming, pending within grace, missed, late, done, excused", () => {
  const at = Date.UTC(2026, 11, 8, 9), g = 60;
  assert.equal(C.statusFor({ kind: "checkin", scheduledAt: at }, at - 1, g), "upcoming");
  assert.equal(C.statusFor({ kind: "checkin", scheduledAt: at }, at + 30 * 60000, g), "pending");
  assert.equal(C.statusFor({ kind: "checkin", scheduledAt: at }, at + 61 * 60000, g), "missed");
  assert.equal(C.statusFor({ kind: "checkin", scheduledAt: at, mood: 3, submittedAt: at + 90 * 60000 }, at, g), "late");
  assert.equal(C.statusFor({ kind: "checkin", scheduledAt: at, mood: 3, submittedAt: at + 5 * 60000 }, at, g), "done");
  assert.equal(C.statusFor({ kind: "checkin", scheduledAt: at, status: "excused" }, at, g), "excused");
});

test("emails: morning has all 12 affirmations, the day's principle, targets, questions; privacy mode hides content", () => {
  const affs = Array.from({ length: 12 }, (_, i) => ({ text: "Affirmation " + (i + 1), focus: i === 11 }));
  const ctx = { date: "2026-12-08", affirmations: affs, principle: C.principleFor("2026-12-08"), med: { min: 2, std: 10 }, mob: { min: 5, std: 15 }, commitments: ["Read 20 pages"], link: "https://x.test/?t=abc" };
  const m = C.morningEmail(ctx);
  assert.equal(m.subject, "Good morning — Build the person you want to become.");
  for (let i = 1; i <= 12; i++) { assert.ok(m.text.includes("Affirmation " + i)); assert.ok(m.html.includes("Affirmation " + i)); }
  assert.ok(m.text.includes("GET MY HOUSE IN ORDER"));
  for (const q of C.MORNING_QS) assert.ok(m.html.includes(C.esc(q[2])));
  assert.ok(m.text.includes("Read 20 pages") && m.text.includes("https://x.test/?t=abc"));
  const p = C.morningEmail({ ...ctx, privacy: true, appLink: "https://site/#grow" });
  assert.ok(!p.text.includes("Affirmation 1") && p.text.includes("https://site/#grow"));
});

test("principles rotate through all seven each week", () => {
  const ns = Array.from({ length: 7 }, (_, i) => C.principleFor(C.shiftKey("2026-12-07", i)).n);
  assert.deepEqual(ns, [1, 2, 3, 4, 5, 6, 7]);
});

test("form page escapes stored text and posts via google.script.run", () => {
  const html = C.formPage("checkin", { thought: "<script>alert(1)</script>", mood: 2 }, { token: "tok", date: "2026-12-08", slot: "09:00" });
  assert.ok(!html.includes("<script>alert(1)"));
  assert.ok(html.includes("submitForm(\"tok\""));
  assert.ok(html.includes('value="2" checked'));
});

test("Firestore value round trip", () => {
  const o = { a: 1, b: 1.5, c: "x", d: true, e: null, f: [1, "y"], g: { h: [ { i: 2 } ] } };
  assert.deepEqual(C.fromFields(C.toFields(o)), o);
});
