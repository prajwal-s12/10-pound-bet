// Personal development ("Grow") for 10 Pound Bet.
// Affirmations, meditation, mobility, the seven non-negotiables, daily promises, identity and purpose.
// Data lives under users/{uid}/pd/{settings|library}, users/{uid}/pdDays/{YYYY-MM-DD} and users/{uid}/pdWeeks/{YYYY-Www}.
// Habits the player opts into become managed tasks on that day's existing £10 slip; nothing here adds a new penalty.

export const BET_HABITS = ["affirmations", "meditation", "mobility", "checkins", "morning", "evening"];
const EMAIL_HABITS = ["checkins", "morning", "evening"];
const CORE = window.CORE; // email/core.js: schedule, questions and validation shared with the Apps Script
const CAL_DAYS = 7;

const AFFIRMATIONS_2023 = [
  "I am mentally, physically and emotionally healthy.",
  "I am an interesting person.",
  "Everyone loves talking to me and finds me interesting.",
  "I am an assertive and trustworthy person.",
  "I attract genuine, assertive and trustworthy people.",
  "I have a great presence of mind and am an awesome decision-maker.",
  "I attract many good opportunities that help me grow financially, mentally and emotionally.",
  "I stay calm, happy, blissful and confident.",
  "I am open-minded. I learn from life.",
  "I manage change in a healthy way and adapt to the situation.",
  "I am in a great relationship with love, respect, trust and healthy communication.",
  "I BELIEVE IN MYSELF."
];

const PRINCIPLES = [
  { n: 1, title: "Keep promises to yourself", motto: "Confidence comes from keeping my word.",
    text: "Whenever I say I will do something and follow through, I strengthen my trust in myself. Whenever I repeatedly break my own promises, I build doubt and resistance. Break large goals into manageable commitments. Make realistic promises and execute them consistently.",
    qs: ["What did I promise myself today?", "Did I keep my word?", "What did I unnecessarily negotiate with myself about?", "What can I change to make my commitments more reliable?"],
    ch: ["Make one small, specific promise to yourself before 10:00, and keep it.", "Cut today's list to what you can realistically finish, then finish all of it.", "Write tomorrow's single most important commitment tonight, and make it realistic."] },
  { n: 2, title: "Get my house in order", motto: "Stability close to home before bigger problems.",
    text: "When my home, responsibilities, relationships and personal affairs are in order, I can operate more effectively. Create stability in my immediate environment before trying to solve larger problems.",
    qs: ["Is there something in my environment creating unnecessary stress?", "Is there a responsibility I have been neglecting?", "Is there someone important I should check in on?", "What small thing can I put in order today?"],
    ch: ["Spend 10 minutes putting one area of your space in order.", "Handle one piece of admin you've been postponing: a bill, a form, an email.", "Message one person who matters to you and ask how they're really doing."] },
  { n: 3, title: "Be a student of yourself", motto: "Make the unconscious conscious.",
    text: "Until I make my unconscious patterns conscious, they can influence my life without me recognising them. Understand my motivations, fears, habits, emotional triggers and recurring behaviours. Find my driving force.",
    qs: ["Why did I react the way I did?", "What recurring pattern am I noticing?", "What am I avoiding?", "What motivates me?", "What did I learn about myself today?"],
    ch: ["Notice one strong reaction today and write down what triggered it.", "Name one thing you've been avoiding, and the honest reason why.", "Write down what actually moved you to act today, not what should have."] },
  { n: 4, title: "Standards over feelings", motto: "STANDARDS OVER FEELINGS.",
    text: "I do not need to feel motivated to follow through on a meaningful commitment. My temporary emotional state does not have to determine my behaviour. Ordinary reluctance is not the same as a real physical or psychological limit: rest and recovery can also be part of a high standard.",
    qs: ["What did I do today despite not feeling like doing it?", "Did I act according to my standards or temporary impulses?", "Where can I improve my discipline?"],
    ch: ["Do one planned task at the planned time, however you feel about it.", "When you hear 'I don't feel like it', start for five minutes, then decide.", "Pick one standard for one habit and hold it today, without negotiating."] },
  { n: 5, title: "Do hard things intentionally", motto: "Hard things reveal who I am.",
    text: "Rather than constantly avoiding discomfort, I choose challenges that help me grow into the person I want to become. Face the things I have been avoiding. Choose meaningful difficulty instead of unnecessary suffering.",
    qs: ["What difficult thing did I deliberately choose today?", "What have I been avoiding?", "Did this challenge help me grow?", "What meaningful challenge should I face next?"],
    ch: ["Choose one hard but meaningful thing and do it before lunch.", "Have the conversation you've been postponing, calmly and constructively.", "Spend 45 focused minutes on the task you've been putting off, phone in another room."] },
  { n: 6, title: "Build identity over achievement", motto: "Achievements are outcomes, not my worth.",
    text: "My achievements are outcomes, not my identity or the measure of my worth. Focus on becoming a disciplined, capable, trustworthy and resilient person rather than relying on external success for confidence.",
    qs: ["Who am I becoming?", "Which actions today reflected the person I want to be?", "Would I still respect myself if the outcome did not go my way?", "What identity am I strengthening through my habits?"],
    ch: ["Pick one identity statement and do one action today that proves it.", "Notice one outcome you're tying your worth to; write who you are regardless.", "Before each decision today, ask what the person you're becoming would do."] },
  { n: 7, title: "Have something bigger than yourself", motto: "Leave things better than I found them.",
    text: "My life should contribute to something beyond my own achievements, comfort and financial success. Give back to the world. Build something meaningful. Leave things better than I found them.",
    qs: ["Who benefited from my actions today?", "How am I contributing beyond myself?", "What larger purpose am I working towards?", "What small action can bring me closer to that purpose?"],
    ch: ["Do one genuinely helpful thing for someone without being asked.", "Spend 20 minutes on something that serves your long-term purpose.", "Leave one shared place better than you found it."] }
];

const MED_MODES = [["breath", "Breath awareness"], ["mindful", "Mindfulness"], ["bodyscan", "Body scan"], ["kindness", "Loving-kindness"], ["gratitude", "Gratitude"], ["visual", "Visualisation"], ["silent", "Silent"], ["custom", "Custom practice"]];
const MED_HINT = {
  breath: "Rest your attention on the breath at the nostrils or belly. When the mind wanders, notice it and come back.",
  mindful: "Let sounds, sensations and thoughts come and go. Notice each one, without following it.",
  bodyscan: "Move your attention slowly from the top of your head to your toes, noticing each area without changing it.",
  kindness: "Silently repeat: may I be well, may I be at ease. Then extend it to someone you love, someone neutral, everyone.",
  gratitude: "Bring to mind three specific things you're grateful for, and stay with how each one feels.",
  visual: "Picture yourself as the person you want to become, going through today calmly and confidently.",
  silent: "Sit quietly. No technique, just being here.",
  custom: "Your own practice."
};
const MOB_AREAS = [["neck", "Neck & shoulders"], ["thoracic", "Thoracic spine & upper back"], ["wrists", "Wrists & arms"], ["hips", "Hips"], ["hamstrings", "Hamstrings"], ["ankles", "Ankles"], ["full", "Full-body mobility"]];
const EXERCISES = [
  ["neck-tilt", "neck", "Neck side tilts", 60, 0, "Sit tall. Slowly lower one ear towards your shoulder until you feel a gentle stretch, hold 15 s, switch sides. Keep the shoulders relaxed."],
  ["shoulder-roll", "neck", "Shoulder rolls", 30, 0, "Roll both shoulders up, back and down in slow circles. Reverse halfway."],
  ["chin-tuck", "neck", "Chin tucks", 0, 10, "Glide your chin straight back, hold 2 s, release. Don't tip your head down."],
  ["cat-cow", "thoracic", "Cat–cow", 60, 0, "On hands and knees, slowly round your back towards the ceiling, then let the chest sink and lift your gaze. Move with your breath."],
  ["thread-needle", "thoracic", "Thread the needle", 60, 0, "On hands and knees, slide one arm under your body to rotate the upper back, then open it to the ceiling. 30 s each side."],
  ["open-book", "thoracic", "Open book", 0, 8, "Lie on your side, knees bent, arms forward. Open the top arm across to the other side, eyes following the hand. 8 per side."],
  ["wrist-circles", "wrists", "Wrist circles", 30, 0, "Interlace your fingers and draw slow circles in both directions."],
  ["wrist-flexor", "wrists", "Wrist flexor stretch", 40, 0, "Arm straight, palm up, gently draw the fingers back with the other hand. 20 s each side. Keep it mild."],
  ["doorway-chest", "wrists", "Doorway chest & arm stretch", 40, 0, "Forearm on a door frame at shoulder height, step through gently until you feel the chest and arm open. 20 s each side."],
  ["hip-9090", "hips", "90/90 hip switches", 60, 0, "Sit with both knees bent at 90°, feet wide. Slowly rotate both knees to one side, then the other. Use your hands for support."],
  ["hip-flexor", "hips", "Half-kneeling hip flexor stretch", 60, 0, "Kneel on one knee, squeeze that side's glute and shift the hips gently forward. 30 s each side."],
  ["hip-circles", "hips", "Standing hip circles", 30, 0, "Hands on hips, draw slow, big circles in both directions."],
  ["ham-hinge", "hamstrings", "Standing hamstring hinge", 45, 0, "Soft knees, hinge at the hips with a long back until you feel the backs of your legs. Breathe, then rise slowly."],
  ["forward-fold", "hamstrings", "Seated forward fold", 45, 0, "Legs straight, reach forward from the hips. Stop at a gentle stretch and bend the knees if you need to."],
  ["ankle-circles", "ankles", "Ankle circles", 30, 0, "Lift one foot and circle the ankle slowly both ways. 15 s each foot."],
  ["knee-wall", "ankles", "Knee-to-wall ankle rocks", 0, 10, "Foot a hand's width from a wall, rock the knee towards the wall with the heel down. 10 per side."],
  ["worlds-greatest", "full", "World's greatest stretch", 0, 5, "Step into a long lunge, both hands inside the front foot, then rotate the inside arm to the ceiling. 5 per side, slowly."],
  ["deep-squat", "full", "Supported deep squat hold", 45, 0, "Hold a door frame or table and sit into a comfortable squat. Rise if your knees complain."],
  ["childs-pose", "full", "Child's pose", 60, 0, "Kneel, sit back towards your heels and walk the hands forward. Breathe slowly into your back."]
].map(([id, area, name, secs, reps, how]) => ({ id, area, name, secs, reps, how, video: "" }));
const STD_ITEMS = ["neck-tilt", "shoulder-roll", "chin-tuck", "cat-cow", "thread-needle", "open-book", "wrist-circles", "doorway-chest", "hip-9090", "hip-flexor", "hip-circles", "ham-hinge", "forward-fold", "ankle-circles", "knee-wall", "worlds-greatest", "deep-squat", "childs-pose"];
const exItem = (id, mult = 1) => { const e = EXERCISES.find(x => x.id === id); return { ex: id, secs: e.secs * mult, reps: e.reps }; };
const ROUTINES = [
  { id: "r-min", name: "Minimum", items: [["neck-tilt", 60], ["shoulder-roll", 30], ["cat-cow", 60], ["hip-flexor", 60], ["ham-hinge", 45], ["childs-pose", 45]].map(([ex, secs]) => ({ ex, secs, reps: 0 })) },
  { id: "r-std", name: "Standard", items: STD_ITEMS.map(id => exItem(id)) },
  { id: "r-ext", name: "Extended", items: STD_ITEMS.map(id => exItem(id, 2)) }
];

const MOODS = ["Very low", "Low", "Okay", "Good", "Great"];
const PAUSE_MODES = [["", "Off"], ["vacation", "Vacation"], ["illness", "Illness"], ["pause", "Temporary pause"]];
const REST_REASONS = ["Planned rest day", "Sore / recovering", "Pain or injury", "Unwell", "Other"];
const HABIT_NAME = { affirmations: "Affirmations", meditation: "Meditation", mobility: "Mobility", checkins: "Check-ins", morning: "Morning intention", evening: "Evening reflection" };
const KIND_NAME = { morning: "Morning", checkin: "Check-in", evening: "Evening", manual: "Check-in" };
const EMAIL_SETUP_URL = "https://github.com/prajwal-s12/10-pound-bet/blob/main/email/README.md";

export function initPD(api) {
  const { S, esc, rid, dkey, parseKey, addDays, fmtDay, toast } = api;
  const $ = (s, r = document) => r.querySelector(s);
  const P = {
    loaded: false, error: null, uid: null, refs: {},
    settings: null, library: null, days: {}, weeks: {},
    checkins: {}, emailStatus: null, emailError: null,
    sub: "today", timer: null, routine: null, editRoutine: null, editEx: null, editAff: false,
    medPick: null, logOpen: null, armed: null, speaking: false, ac: null, tick: null, deferRender: false
  };
  try { const t = localStorage.getItem("tpb-grow-sub"); if (t) P.sub = t; } catch (_) {}

  /* ---------- dates ---------- */
  const todayK = () => S.todayKey;
  const shift = (k, n) => dkey(addDays(parseKey(k), n));
  function isoWeek(k) {
    const d = parseKey(k), t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
    return { y, w, key: `${y}-W${String(w).padStart(2, "0")}` };
  }
  const weekStart = k => shift(k, -((parseKey(k).getDay() + 6) % 7));
  const principleNo = k => (parseKey(k).getDay() + 6) % 7 + 1; // Mon = 1 … Sun = 7: each week covers all seven
  const principleOf = k => PRINCIPLES[principleNo(k) - 1];
  const challengeOf = k => { const p = principleOf(k); return p.ch[isoWeek(k).w % p.ch.length]; };
  const clock = ms => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const hhmm = ts => new Date(ts).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const clampInt = (v, lo, hi, dflt) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt; };

  /* ---------- normalising ---------- */
  function normSettings(s) {
    s = s || {};
    const tgt = (t, d) => ({ min: clampInt(t && t.min, 1, 240, d[0]), std: clampInt(t && t.std, 1, 240, d[1]), ext: clampInt(t && t.ext, 1, 240, d[2]) });
    const bet = {};
    for (const h of BET_HABITS) { const b = (s.bet || {})[h] || {}; bet[h] = { on: !!b.on, start: b.start || null, offFrom: b.offFrom || null, calibrated: !!b.calibrated }; }
    return {
      v: 1, createdAt: s.createdAt || Date.now(), startDay: s.startDay || todayK(),
      tz: s.tz || "Europe/Berlin", wake: s.wake || "07:00", bed: s.bed || "23:00", interval: clampInt(s.interval, 60, 360, 120),
      weeklyDay: clampInt(s.weeklyDay, 0, 6, 0), grace: clampInt(s.grace, 0, 240, 60),
      med: tgt(s.med, [2, 10, 20]), mob: tgt(s.mob, [5, 15, 30]),
      medDefault: { mode: (s.medDefault && s.medDefault.mode) || "breath", bells: !(s.medDefault && s.medDefault.bells === false) },
      bet, pause: { mode: (s.pause && s.pause.mode) || "", from: (s.pause && s.pause.from) || "", to: (s.pause && s.pause.to) || "", reason: (s.pause && s.pause.reason) || "" },
      privacy: !!s.privacy, ttsRate: typeof s.ttsRate === "number" ? s.ttsRate : 0.85,
      email: { enabled: !!(s.email && s.email.enabled), confirm: !!(s.email && s.email.confirm), revokedBefore: (s.email && s.email.revokedBefore) || 0 },
      days: s.days && typeof s.days === "object" ? s.days : {}, ckRate: clampInt(s.ckRate, 25, 100, 75)
    };
  }
  function normLibrary(l) {
    l = l || {};
    let aff = Array.isArray(l.affirmations) ? l.affirmations.filter(a => a && typeof a.text === "string") : null;
    if (!aff) aff = AFFIRMATIONS_2023.map((text, i) => ({ id: "a" + (i + 1), text, alt: "", useAlt: false, original: true, hidden: false, written: "2023-09-03" }));
    const ex = Array.isArray(l.exercises) ? l.exercises.filter(e => e && e.id && e.name) : EXERCISES.map(e => ({ ...e }));
    const rt = Array.isArray(l.routines) ? l.routines.filter(r => r && r.id && Array.isArray(r.items)) : ROUTINES.map(r => JSON.parse(JSON.stringify(r)));
    const id = l.identity || {};
    return {
      v: 1, affirmations: aff, exercises: ex, routines: rt,
      identity: { become: id.become || "", values: id.values || "", standards: id.standards || "", purpose: id.purpose || "", mission: id.mission || "", legacy: id.legacy || "" },
      statements: Array.isArray(l.statements) ? l.statements.filter(x => x && x.id) : [],
      notes: l.notes && typeof l.notes === "object" ? l.notes : {}
    };
  }
  function normDay(k, d) {
    d = d || {};
    return {
      date: k,
      aff: { done: !!(d.aff && d.aff.done), at: (d.aff && d.aff.at) || null, late: !!(d.aff && d.aff.late), focus: (d.aff && d.aff.focus) || null },
      med: Array.isArray(d.med) ? d.med.filter(x => x && typeof x.mins === "number") : [],
      mob: Array.isArray(d.mob) ? d.mob.filter(x => x && typeof x.mins === "number") : [],
      rest: d.rest && d.rest.reason ? { reason: d.rest.reason, note: d.rest.note || "" } : null,
      stiff: typeof d.stiff === "string" ? d.stiff : "",
      promises: Array.isArray(d.promises) ? d.promises.filter(x => x && typeof x.text === "string") : [],
      challenge: d.challenge && d.challenge.text ? d.challenge : null,
      reflect: d.reflect && typeof d.reflect === "object" ? d.reflect : {},
      excused: d.excused && typeof d.excused === "object" ? d.excused : {},
      updatedAt: d.updatedAt || null
    };
  }
  const day = k => (P.days[k] ||= normDay(k));
  const peek = k => P.days[k] || null;

  /* ---------- saving ---------- */
  const saveSettings = () => api.queueWrite(P.refs.settings, P.settings);
  const saveLibrary = () => api.queueWrite(P.refs.library, P.library);
  function saveDay(k) { const d = day(k); d.updatedAt = Date.now(); api.queueWrite(P.refs.days.doc(k), d); }
  function saveWeek(wk) { api.queueWrite(P.refs.weeks.doc(wk), P.weeks[wk]); }
  function changed(k) { if (k) saveDay(k); syncSlip(); draw(); }

  /* ---------- habit status ---------- */
  const medMins = k => { const d = peek(k); return d ? d.med.reduce((a, s) => a + s.mins, 0) : 0; };
  const mobMins = k => { const d = peek(k); return d ? d.mob.reduce((a, s) => a + s.mins, 0) : 0; };
  function pausedOn(k) {
    const p = P.settings.pause;
    return p.mode && p.from && k >= p.from && (!p.to || k <= p.to) ? p : null;
  }
  function excuseOf(h, k) {
    const d = peek(k), p = pausedOn(k);
    if (p) return PAUSE_MODES.find(m => m[0] === p.mode)[1] + (p.reason ? `: ${p.reason}` : "");
    if (d && d.excused[h]) return d.excused[h];
    if (h === "mobility" && d && d.rest) return d.rest.reason;
    if (EMAIL_HABITS.includes(h)) { // technical failures and unsent emails never count against you
      if (h === "checkins") { if (k < todayK() && !ckNeed(k).total) return "No check-in emails were sent"; }
      else {
        const c = ckOf(k).find(x => x.kind === h);
        if (c && c.status === "excused") return c.excuse || "Email failed to send";
        if (!c && k < todayK()) return `No ${h} email was sent`;
      }
    }
    return null;
  }
  /* check-ins (written by the Apps Script, or in the app) */
  const ckOf = k => Object.values(P.checkins).filter(c => c.date === k);
  const ckOnTime = c => CORE.isAnswered(c) && !!c.submittedAt && c.submittedAt <= (c.scheduledAt || 0) + P.settings.grace * 60000;
  function ckNeed(k) {
    const all = ckOf(k).filter(c => c.kind !== "manual"), sched = all.filter(c => c.status !== "excused");
    let total = sched.length;
    if (k === todayK() && P.settings.email.enabled && !pausedOn(k)) total = Math.max(total, CORE.schedule(P.settings, k).length - (all.length - sched.length));
    return { sched, total, need: Math.ceil(total * P.settings.ckRate / 100) };
  }
  // strict = on time only (what the bet uses): late logs and answers after the grace period still show as "Completed late".
  function doneOn(h, k, strict) {
    const d = peek(k), mins = arr => arr.filter(x => !strict || !x.late).reduce((a, x) => a + x.mins, 0);
    if (h === "affirmations") return !!(d && d.aff.done && !(strict && d.aff.late));
    if (h === "meditation") return !!d && mins(d.med) >= P.settings.med.min;
    if (h === "mobility") return !!d && mins(d.mob) >= P.settings.mob.min;
    if (h === "checkins") { const n = ckNeed(k); return n.need > 0 && n.sched.filter(c => strict ? ckOnTime(c) : CORE.isAnswered(c)).length >= n.need; }
    if (h === "morning" || h === "evening") { const c = ckOf(k).find(x => x.kind === h && x.status !== "excused"); return !!c && (strict ? ckOnTime(c) : CORE.isAnswered(c)); }
    return false;
  }
  // upcoming | pending | done | late | missed | excused | none (before tracking started)
  function statusOf(h, k) {
    if (k > todayK()) return "upcoming";
    if (doneOn(h, k, true)) return "done";
    if (doneOn(h, k, false)) return "late";
    if (excuseOf(h, k)) return "excused";
    if (k === todayK()) {
      const c = (h === "morning" || h === "evening") && ckOf(k).find(x => x.kind === h);
      return c && Date.now() > c.scheduledAt + P.settings.grace * 60000 ? "missed" : "pending";
    }
    if (k < P.settings.startDay) return "none";
    return "missed";
  }
  const STATUS_LABEL = { upcoming: "Upcoming", pending: "Pending", done: "Completed", late: "Completed late", missed: "Missed", excused: "Excused", none: "–" };
  function consistency(h, n = 30) {
    let done = 0, denom = 0, streak = 0, counting = true;
    const cells = [];
    for (let i = 0; i < n; i++) {
      const k = shift(todayK(), -i), st = statusOf(h, k);
      cells.unshift({ k, st });
      if (st === "done" || st === "late") { done++; denom++; }
      else if (st === "missed") denom++;
      if (counting) {
        if (st === "done" || st === "late") streak++;
        else if (st === "missed") counting = false;
        // pending today, excused and none don't break a streak
      }
    }
    return { cells, done, denom, rate: denom ? Math.round(done / denom * 100) : null, streak };
  }

  /* ---------- promises ---------- */
  function promiseState(p, k) {
    if (p.slipTask && k === todayK()) {
      const t = (S.days[k] && S.days[k].tasks || []).find(x => x.id === p.slipTask);
      if (t) return t.done ? "kept" : t.missed ? "broken" : "open";
    }
    return p.status || "open";
  }
  function selfTrust(n) {
    let kept = 0, broken = 0, open = 0, excused = 0, made = 0;
    for (let i = 0; i < n; i++) {
      const k = shift(todayK(), -i), d = peek(k); if (!d) continue;
      const items = [...d.promises, ...(d.challenge ? [{ ...d.challenge, isCh: true }] : [])];
      for (const p of items) {
        const st = p.isCh ? (p.status === "done" ? "kept" : p.status === "skipped" ? "broken" : "open") : promiseState(p, k);
        made++;
        if (st === "kept") kept++; else if (st === "broken") broken++; else if (st === "excused") excused++; else if (k < todayK()) open++;
      }
    }
    return { kept, broken, open, excused, made, rate: kept + broken ? Math.round(kept / (kept + broken) * 100) : null };
  }

  /* ---------- the £10 slip ---------- */
  function betRule(h) { return P.settings.bet[h]; }
  function countsOn(h, k) { const b = betRule(h); return !!(b.start && k >= b.start && (!b.offFrom || k < b.offFrom)); }
  const slipText = h => ({
    affirmations: "Read my affirmations aloud", meditation: `Meditate ${P.settings.med.min}+ min`, mobility: `Mobility ${P.settings.mob.min}+ min`,
    checkins: `Answer ${P.settings.ckRate}% of check-ins on time`, morning: "Morning intention on time", evening: "Evening reflection on time"
  })[h];
  // Keep Grow-managed slip tasks in step: today's slip (creating tasks) and any earlier slip not yet settled (updating only).
  function syncSlip() {
    if (!P.loaded) return false;
    let dirty = false;
    for (const k of Object.keys(S.days)) if (k < todayK() && !S.days[k].settled && S.days[k].tasks.some(t => t.pd)) dirty = syncDay(k, false) || dirty;
    return syncDay(todayK(), true) || dirty;
  }
  function syncDay(k, create) {
    const habits = BET_HABITS.filter(h => countsOn(h, k));
    const existing = S.days[k];
    if (existing && existing.settled) return false;
    if (!existing && !create) return false;
    if (!habits.length && !(existing && existing.tasks.some(t => t.pd))) return false;
    const d = create ? api.today() : existing;
    let dirty = false;
    for (const h of habits) {
      let t = d.tasks.find(x => x.pd === h);
      if (!t) { if (!create) continue; t = { id: rid(), text: slipText(h), done: false, pd: h }; d.tasks.push(t); dirty = true; }
      const done = doneOn(h, k, true), exc = done ? null : excuseOf(h, k);
      if (t.text !== slipText(h)) { t.text = slipText(h); dirty = true; }
      if (t.done !== done) { t.done = done; dirty = true; }
      if (t.missed) { t.missed = false; delete t.reason; delete t.reasonTag; dirty = true; }
      if (exc && t.excused !== exc) { t.excused = exc; dirty = true; }
      if (!exc && t.excused) { delete t.excused; dirty = true; }
    }
    if (dirty) api.saveDay(k);
    return dirty;
  }
  // Don't settle a slip with email habits until its last check-in's grace period is over.
  function holdSettle(k) {
    if (!P.loaded) return false;
    const d = S.days[k];
    if (!d || !d.tasks.some(t => EMAIL_HABITS.includes(t.pd))) return false;
    const last = Math.max(0, ...ckOf(k).map(c => c.scheduledAt || 0));
    return Date.now() < Math.max(parseKey(shift(k, 1)).getTime(), last) + P.settings.grace * 60000;
  }
  function setBet(h, on) {
    const b = betRule(h), t = todayK(), tomorrow = shift(t, 1);
    if (on) {
      const start = b.calibrated ? tomorrow : shift(t, CAL_DAYS);
      P.settings.bet[h] = { on: true, start, offFrom: null, calibrated: b.calibrated };
      toast(b.calibrated ? `${HABIT_NAME[h]} goes on your slip from tomorrow` : `${HABIT_NAME[h]}: 7 penalty-free days first, then it's on your slip`);
    } else {
      const live = b.start && b.start <= t;
      P.settings.bet[h] = { on: false, start: live ? b.start : null, offFrom: live ? tomorrow : null, calibrated: b.calibrated || live };
      toast(live ? `${HABIT_NAME[h]} comes off your slip from tomorrow; today's bet stands` : `${HABIT_NAME[h]} won't go on your slip`);
    }
    saveSettings(); syncSlip(); draw();
  }
  function betLine(h) {
    const b = betRule(h), t = todayK();
    if (b.on && b.start > t) {
      const calStart = shift(b.start, -CAL_DAYS);
      return b.calibrated ? `On your slip from ${fmtDay(b.start)}` : `Calibrating, day ${Math.max(1, Math.min(CAL_DAYS, dayDiff(calStart, t) + 1))} of ${CAL_DAYS}. No money at stake until ${fmtDay(b.start)}`;
    }
    if (b.on) return "On today's slip";
    if (b.offFrom && b.offFrom > t) return `On today's slip; comes off ${fmtDay(b.offFrom)}`;
    return "Not on your slip";
  }
  const dayDiff = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
  function onSettled() { // called after past days settle: mark calibration complete once a habit has counted
    if (!P.loaded) return;
    let dirty = false;
    for (const h of BET_HABITS) { const b = betRule(h); if (b.on && b.start && b.start <= todayK() && !b.calibrated) { b.calibrated = true; dirty = true; } }
    if (dirty) saveSettings();
  }

  /* ---------- check-in schedule (used by the email service in the next milestone) ---------- */
  const toMin = s => { const [h, m] = String(s).split(":").map(Number); return h * 60 + (m || 0); };
  const nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  function nextCheckIn() {
    const n = CORE.nextSlot(P.settings, todayK(), nowMin());
    if (!n) return "none planned";
    return (n.date === todayK() ? "" : n.date === shift(todayK(), 1) ? "tomorrow " : fmtDay(n.date) + " ") + n.slot;
  }
  const emailReady = () => P.settings.email.enabled && !!(P.emailStatus && P.emailStatus.setupAt);
  function emailLine() {
    const st = P.emailStatus;
    if (P.emailError) return "Email data can't load yet: publish the updated Firestore rules.";
    if (!P.settings.email.enabled) return "Email check-ins are off.";
    if (!st || !st.setupAt) return "Waiting for the Apps Script to connect (see setup).";
    if (st.ok === false) return `Email problem at ${hhmm(st.lastRun)}: ${st.error || "unknown error"}`;
    const age = Date.now() - (st.lastRun || 0);
    return age > 45 * 60000 ? `The Apps Script hasn't run since ${st.lastRun ? fmtDay(dkey(new Date(st.lastRun))) + " " + hhmm(st.lastRun) : "setup"}. Check its trigger.` : `Email connected · checked ${hhmm(st.lastRun)}`;
  }

  /* ---------- email inbox: habit completions and plans that arrived by email or the web form ---------- */
  function applyInbox(items) {
    const touched = new Set();
    for (const it of items) {
      const k = it.date;
      if (/^\d{4}-\d{2}-\d{2}$/.test(k || "")) {
        const d = day(k), at = it.submittedAt || Date.now(), late = dkey(new Date(at)) > k;
        if (it.type === "aff" && !d.aff.done) d.aff = { ...d.aff, done: true, at, late, via: it.source };
        if (it.type === "med" && it.mins > 0 && !d.med.some(x => x.id === it.id)) d.med.push({ id: it.id, mode: "email", mins: it.mins, secs: it.mins * 60, at, source: it.source, late, before: null, after: null, reflect: null });
        if (it.type === "mob" && it.mins > 0 && !d.mob.some(x => x.id === it.id)) d.mob.push({ id: it.id, routine: null, name: it.source === "web" ? "Logged on the web form" : "Logged by email", mins: it.mins, secs: it.mins * 60, at, source: it.source, late, note: "" });
        if (it.type === "promise" && it.text && !d.promises.some(x => x.id === it.id)) d.promises.push({ id: it.id, text: it.text, kind: "promise", status: "open", at, doneAt: null, via: it.source });
        if (it.type === "challenge" && it.text && !d.challenge) d.challenge = { text: it.text, status: "open", at, doneAt: null, grew: "" };
        touched.add(k);
      }
      const ref = P.refs.inbox.doc(it.id);
      setTimeout(() => ref.delete().catch(() => {}), 4000); // after the day record has been written
    }
    touched.forEach(k => saveDay(k));
    if (touched.size) { syncSlip(); draw(true); }
  }

  /* ---------- sound and speech ---------- */
  function bell() {
    try {
      const ctx = P.ac ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const t = ctx.currentTime;
      for (const [f, g] of [[432, 1], [864, .35], [1296, .15], [1728, .08]]) {
        const o = ctx.createOscillator(), v = ctx.createGain();
        o.type = "sine"; o.frequency.value = f;
        v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(.22 * g, t + .015); v.gain.exponentialRampToValueAtTime(.0001, t + 5);
        o.connect(v).connect(ctx.destination); o.start(t); o.stop(t + 5.1);
      }
    } catch (_) {}
  }
  const canSpeak = () => "speechSynthesis" in window;
  function speakAll() {
    if (!canSpeak()) { toast("Your browser can't read aloud"); return; }
    speechSynthesis.cancel();
    const list = activeAffirmations().map(a => a.useAlt && a.alt ? a.alt : a.text);
    const voice = speechSynthesis.getVoices().find(v => /en-GB/i.test(v.lang)) || speechSynthesis.getVoices().find(v => /^en/i.test(v.lang));
    P.speaking = true; draw();
    let i = 0;
    const next = () => {
      if (!P.speaking || i >= list.length) { P.speaking = false; draw(); return; }
      const u = new SpeechSynthesisUtterance(list[i++]);
      u.rate = P.settings.ttsRate; if (voice) u.voice = voice;
      u.onend = () => setTimeout(next, 1600); u.onerror = () => { P.speaking = false; draw(); };
      speechSynthesis.speak(u);
    };
    next();
  }
  function stopSpeaking() { P.speaking = false; if (canSpeak()) speechSynthesis.cancel(); draw(); }

  /* ---------- affirmations ---------- */
  const activeAffirmations = () => P.library.affirmations.filter(a => !a.hidden);
  function markAffirmations(on) {
    const d = day(todayK());
    d.aff.done = on; d.aff.at = on ? Date.now() : null; d.aff.late = false;
    changed(todayK());
    if (on) toast("Affirmations logged for today");
  }

  /* ---------- meditation timer ---------- */
  function timerElapsed() { const t = P.timer; return t ? t.acc + (t.running ? Date.now() - t.since : 0) : 0; }
  function startTimer(mins) {
    const s = P.settings;
    const mode = (P.medPick && P.medPick.mode) || s.medDefault.mode;
    P.timer = { mode, planned: mins * 60000, acc: 0, since: Date.now(), running: true, started: Date.now(), bells: s.medDefault.bells, before: P.medPick && P.medPick.before || null, ended: false };
    if (P.timer.bells) bell();
    try { navigator.wakeLock && navigator.wakeLock.request("screen").then(l => { P.timer && (P.timer.lock = l); }, () => {}); } catch (_) {}
    if (mode !== s.medDefault.mode) { s.medDefault.mode = mode; saveSettings(); }
    P.sub = "meditate"; startTick(); draw();
  }
  function pauseTimer() { const t = P.timer; if (!t) return; if (t.running) { t.acc += Date.now() - t.since; t.running = false; } else { t.since = Date.now(); t.running = true; } draw(); }
  function finishTimer(auto) {
    const t = P.timer; if (!t) return;
    const ms = timerElapsed();
    if (t.lock) { try { t.lock.release(); } catch (_) {} }
    P.timer = null; stopTickIfIdle();
    if (auto && t.bells) bell();
    if (ms < 30000) { toast("Under 30 seconds, so nothing was logged"); draw(); return; }
    const sess = { id: rid(), mode: t.mode, mins: Math.max(1, Math.round(ms / 60000)), secs: Math.round(ms / 1000), planned: Math.round(t.planned / 60000), at: t.started, end: Date.now(), source: "timer", late: false, before: t.before, after: null, reflect: null };
    day(todayK()).med.push(sess);
    changed(todayK());
    openSheet({ type: "medReflect", k: todayK(), id: sess.id });
  }
  function cancelTimer() { const t = P.timer; if (t && t.lock) { try { t.lock.release(); } catch (_) {} } P.timer = null; stopTickIfIdle(); draw(); toast("Session discarded"); }

  /* ---------- mobility routine player ---------- */
  const exById = id => P.library.exercises.find(e => e.id === id);
  const itemSecs = it => it.secs || (it.reps ? it.reps * 6 : 30);
  const routineSecs = r => r.items.reduce((a, it) => a + itemSecs(it), 0);
  function startRoutine(id) {
    const r = P.library.routines.find(x => x.id === id); if (!r || !r.items.length) return;
    P.routine = { id, name: r.name, items: r.items.map(x => ({ ...x })), i: 0, stepAcc: 0, stepSince: Date.now(), acc: 0, since: Date.now(), running: true, started: Date.now() };
    P.sub = "mobility"; startTick(); draw();
  }
  const rElapsed = () => { const r = P.routine; return r ? r.acc + (r.running ? Date.now() - r.since : 0) : 0; };
  const stepElapsed = () => { const r = P.routine; return r ? r.stepAcc + (r.running ? Date.now() - r.stepSince : 0) : 0; };
  function routineStep(dir) {
    const r = P.routine; if (!r) return;
    const n = r.i + dir;
    if (n >= r.items.length) { finishRoutine(); return; }
    r.i = Math.max(0, n); r.stepAcc = 0; r.stepSince = Date.now(); draw();
  }
  function pauseRoutine() {
    const r = P.routine; if (!r) return;
    if (r.running) { r.acc += Date.now() - r.since; r.stepAcc += Date.now() - r.stepSince; r.running = false; }
    else { r.since = r.stepSince = Date.now(); r.running = true; }
    draw();
  }
  function finishRoutine() {
    const r = P.routine; if (!r) return;
    const ms = rElapsed(); P.routine = null; stopTickIfIdle();
    if (ms < 30000) { toast("Under 30 seconds, so nothing was logged"); draw(); return; }
    const sess = { id: rid(), routine: r.id, name: r.name, mins: Math.max(1, Math.round(ms / 60000)), secs: Math.round(ms / 1000), at: r.started, source: "timer", late: false, note: "" };
    day(todayK()).mob.push(sess);
    changed(todayK());
    openSheet({ type: "mobNote", k: todayK(), id: sess.id });
  }

  function startTick() {
    if (P.tick) return;
    P.tick = setInterval(() => {
      if (P.timer) {
        const el = $("#pdTimerTime"), ms = timerElapsed(), t = P.timer;
        if (el) el.textContent = clock(ms);
        const ring = $("#pdTimerRing"); if (ring) ring.style.setProperty("--p", Math.min(1, ms / t.planned));
        const mini = $("#pdTimerMini"); if (mini) mini.textContent = clock(ms);
        if (t.running && ms >= t.planned && !t.ended) { t.ended = true; finishTimer(true); }
      }
      if (P.routine) {
        const r = P.routine, it = r.items[r.i], ms = stepElapsed();
        const el = $("#pdStepTime"); if (el) el.textContent = it.secs ? clock(Math.max(0, it.secs * 1000 - ms)) : clock(ms);
        const tot = $("#pdRoutineTotal"); if (tot) tot.textContent = clock(rElapsed());
        if (r.running && it.secs && ms >= it.secs * 1000) { if (P.settings.medDefault.bells) bell(); routineStep(1); }
      }
    }, 250);
  }
  function stopTickIfIdle() { if (!P.timer && !P.routine && P.tick) { clearInterval(P.tick); P.tick = null; } }

  /* ---------- sheets ---------- */
  let sheet = null;
  function sheetRoot() { let r = document.getElementById("pdSheet"); if (!r) { r = document.createElement("div"); r.id = "pdSheet"; document.body.appendChild(r); } return r; }
  function openSheet(s) { sheet = s; drawSheet(); }
  function closeSheet() { sheet = null; drawSheet(); draw(); }
  function moodRow(name, val) {
    return `<div class="pd-moods" role="group" aria-label="${esc(name)}">${MOODS.map((m, i) => `<button type="button" class="pd-mood" data-pd="mood" data-name="${name}" data-v="${i + 1}" aria-pressed="${val === i + 1}" title="${m}"><b>${i + 1}</b><small>${m}</small></button>`).join("")}</div>`;
  }
  function drawSheet() {
    const root = sheetRoot();
    if (!sheet) { root.innerHTML = ""; return; }
    let body = "";
    if (sheet.type === "medReflect") {
      const s = day(sheet.k).med.find(x => x.id === sheet.id); if (!s) { sheet = null; root.innerHTML = ""; return; }
      sheet.after ??= s.after;
      body = `<h2>${s.mins} minute${s.mins === 1 ? "" : "s"} logged</h2>
        <p class="sub">Optional. Answer what's useful and skip the rest.</p>
        <div class="pd-q"><label>How do I feel now?</label>${moodRow("after", sheet.after)}</div>
        ${[["now", "Anything to add about how I feel?"], ["mind", "What did I notice about my mind?"], ["recurring", "Was there a recurring thought?"], ["learned", "What did I learn about myself?"]].map(([k, q]) =>
          `<div class="pd-q"><label for="pdr-${k}">${q}</label><textarea id="pdr-${k}" rows="2" maxlength="1000">${esc((s.reflect || {})[k] || "")}</textarea></div>`).join("")}
        <div class="acts"><button class="btn ghost" data-pd="sheetClose">Skip</button><button class="btn accent" data-pd="medReflectSave">Save</button></div>`;
    }
    if (sheet.type === "mobNote") {
      const s = day(sheet.k).mob.find(x => x.id === sheet.id); if (!s) { sheet = null; root.innerHTML = ""; return; }
      body = `<h2>${s.mins} minute${s.mins === 1 ? "" : "s"} of mobility</h2>
        <p class="sub">Optional: anything about stiffness, discomfort or progress? Sharp pain is a signal to stop or modify, not to push through.</p>
        <div class="pd-q"><textarea id="pdMobNote" rows="3" maxlength="1000" placeholder="e.g. Right hip tight in 90/90, hamstrings easier than last week">${esc(s.note || "")}</textarea></div>
        <div class="acts"><button class="btn ghost" data-pd="sheetClose">Skip</button><button class="btn accent" data-pd="mobNoteSave">Save note</button></div>`;
    }
    if (sheet.type === "rest") {
      body = `<h2>Rest &amp; recovery</h2>
        <p class="sub">Recovery is part of a high standard. A rest day excuses today's mobility: it doesn't count as missed and can't lose your bet.</p>
        <div class="pd-chips">${REST_REASONS.map(r => `<button type="button" class="pd-chip" data-pd="restPick" data-r="${esc(r)}" aria-pressed="${sheet.reason === r}">${esc(r)}</button>`).join("")}</div>
        <div class="pd-q"><textarea id="pdRestNote" rows="2" maxlength="300" placeholder="Optional note">${esc(sheet.note || "")}</textarea></div>
        ${sheet.reason === "Pain or injury" ? `<p class="pd-warn">If pain is sharp, persistent or getting worse, rest and consider seeing a physio or doctor before stretching that area again.</p>` : ""}
        <div class="acts"><button class="btn ghost" data-pd="sheetClose">Cancel</button><button class="btn accent" data-pd="restSave" ${sheet.reason ? "" : "disabled"}>Take a rest day</button></div>`;
    }
    if (sheet.type === "ck") {
      const v = sheet.data, kind = sheet.kind, qs = kind === "morning" ? CORE.MORNING_QS : kind === "evening" ? CORE.EVENING_QS : [];
      const ta = (key, q, val, rows = 2) => `<div class="pd-q"><label for="pdck-${key}">${esc(q)}</label><textarea id="pdck-${key}" data-ck="${key}" rows="${rows}" maxlength="2000">${esc(val || "")}</textarea></div>`;
      const tm = v.thoughtMode || "recorded";
      body = `<h2>${kind === "morning" ? "Morning" : kind === "evening" ? "Evening reflection" : "Check-in"}${sheet.slot ? ` · ${esc(sheet.slot)}` : ""}</h2>
        <p class="sub">Short answers are fine. Only mood, emotions and a thought matter for a quick check-in; everything else is optional.</p>
        ${qs.map(q => ta(q[0], q[2], v[q[0]])).join("")}
        <div class="pd-q"><label>How am I feeling right now?</label>${moodRow("ckMood", v.mood)}</div>
        <div class="pd-q"><label>What emotions am I experiencing?</label><div class="pd-chips" style="margin:0">${CORE.EMOTIONS.map(e => `<button type="button" class="pd-chip" data-pd="ckEmo" data-v="${esc(e)}" aria-pressed="${(v.emotions || []).includes(e)}">${esc(e)}</button>`).join("")}</div>
          <input id="pdck-custom" data-ck="customEmotions" maxlength="200" placeholder="Other emotions, comma-separated" value="${esc((v.customEmotions || []).join(", "))}"></div>
        <div class="pd-q"><label for="pdck-thought">What thoughts are occupying my mind?</label><textarea id="pdck-thought" data-ck="thought" rows="2" maxlength="2000" ${tm === "recorded" ? "" : "disabled"}>${esc(v.thought || "")}</textarea>
          <div class="pd-chips" style="margin:6px 0 0">${[["recorded", "Record it"], ["none", "No notable thought"], ["declined", "Rather not say"]].map(([m, l]) => `<button type="button" class="pd-chip" data-pd="ckMode" data-v="${m}" aria-pressed="${tm === m}">${l}</button>`).join("")}</div></div>
        <details class="pd-more" ${v.reframePrompts && Object.keys(v.reframePrompts).length ? "open" : ""}><summary>This is a difficult thought: optional prompts</summary>
          <p class="muted pd-small">Only if it helps. Difficult emotions are valid, and nothing here needs a positive answer. Your original thought is kept alongside any reframe.</p>
          ${CORE.REFRAME_QS.map(q => ta("rf_" + q[0], q[1], (v.reframePrompts || {})[q[0]])).join("")}</details>
        ${kind === "morning" || kind === "evening" ? "" : `<details class="pd-more"><summary>More questions (optional)</summary>
          ${CORE.CHECKIN_QS.slice(3, 9).map(q => ta(q[0], q[2], v[q[0]])).join("")}
          <div class="pd-q"><label>How do I feel after completing this exercise?</label>${moodRow("ckAfter", v.after)}</div></details>`}
        <div class="acts"><button class="btn ghost" data-pd="sheetClose">Cancel</button><button class="btn accent" data-pd="ckSave">Save</button></div>`;
    }
    if (sheet.type === "excuse") {
      body = `<h2>Excuse ${esc(HABIT_NAME[sheet.h])} today</h2>
        <p class="sub">Use this for genuine limits like illness, travel or a technical problem. Excused days are left out of your consistency and can't lose your bet. They're listed in your history.</p>
        <div class="pd-q"><label for="pdExcuse">Reason</label><input id="pdExcuse" maxlength="160" placeholder="e.g. Fever, travelling all day"></div>
        <div class="acts"><button class="btn ghost" data-pd="sheetClose">Cancel</button><button class="btn accent" data-pd="excuseSave">Excuse today</button></div>`;
    }
    root.innerHTML = `<div class="scrim pd-scrim" data-pd="scrim"><div class="sheet" role="dialog" aria-modal="true">${body}</div></div>`;
    const f = root.querySelector("textarea, input, .pd-mood"); if (f && sheet.type !== "medReflect" && sheet.type !== "ck") f.focus();
  }

  /* ---------- rendering ---------- */
  const SUBS = [["today", "Today"], ["affirmations", "Affirmations"], ["meditate", "Meditate"], ["mobility", "Mobility"], ["principles", "Principles"], ["identity", "Identity"], ["settings", "Settings"]];
  const pill = st => `<span class="pill pd-st-${st}">${STATUS_LABEL[st]}</span>`;
  const bar = (v, max) => `<div class="pd-bar"><i style="width:${max ? Math.min(100, v / max * 100).toFixed(1) : 0}%"></i></div>`;
  function strip(h, n = 30) {
    const c = consistency(h, n);
    return `<div class="pd-strip" aria-label="Last ${n} days">${c.cells.map(x => `<i class="${x.st}" title="${fmtDay(x.k)} · ${STATUS_LABEL[x.st]}"></i>`).join("")}</div>
      <div class="pd-stripmeta mono">${c.rate == null ? "No days yet" : `${c.rate}% of ${c.denom} days`} · streak ${c.streak}${c.cells.some(x => x.st === "excused") ? ` · ${c.cells.filter(x => x.st === "excused").length} excused` : ""}</div>`;
  }

  // soft = a background refresh (another device, a snapshot): never pull the page out from under someone typing.
  function draw(soft) {
    if (S.tab !== "grow") return;
    const root = $("#view-grow"); if (!root) return;
    const a = document.activeElement;
    const typing = a && root.contains(a) && (a.tagName === "TEXTAREA" || a.tagName === "SELECT" || (a.tagName === "INPUT" && !["checkbox", "radio"].includes(a.type)));
    if (soft && typing) { P.deferRender = true; return; }
    P.deferRender = false;
    if (typing && a.id && !P.focus) P.focus = a.id;
    if (P.error) {
      root.innerHTML = `<div class="card"><h3>Grow couldn't load</h3><p class="muted">${P.error === "permission-denied"
        ? "The database doesn't allow the new personal development records yet. The Firestore rules in this repository need publishing (see README → Personal development)."
        : "Check your connection and reload the page."} Your bet slip is unaffected.</p></div>`;
      return;
    }
    if (!P.loaded) { root.innerHTML = `<div class="card"><p class="muted" style="margin:0">Loading…</p></div>`; return; }
    const y = window.scrollY;
    root.innerHTML = `
      <div class="pd-top"><div class="greet">Grow <span>· ${fmtDay(todayK(), { weekday: "long", day: "numeric", month: "short" })}</span></div></div>
      <div class="pd-nav filters" role="group" aria-label="Personal development sections">${SUBS.map(([k, l]) => `<button class="fchip" data-pd="sub" data-s="${k}" aria-pressed="${P.sub === k}">${l}</button>`).join("")}</div>
      ${pauseBanner()}${timerMini()}
      ${({ today: vToday, affirmations: vAff, meditate: vMed, mobility: vMob, principles: vPrin, identity: vId, settings: vSet }[P.sub] || vToday)()}`;
    window.scrollTo({ top: y });
    if (P.focus) { const el = document.getElementById(P.focus); P.focus = null; if (el) el.focus(); }
  }
  function pauseBanner() {
    const p = pausedOn(todayK()); if (!p) return "";
    return `<div class="pd-banner"><span><b>${esc(PAUSE_MODES.find(m => m[0] === p.mode)[1])}</b> until ${p.to ? fmtDay(p.to) : "you switch it off"}. Habits are excused and nothing is counted against you.</span><button class="btn small ghost" data-pd="sub" data-s="settings">Change</button></div>`;
  }
  function timerMini() {
    if (P.timer && P.sub !== "meditate") return `<div class="pd-banner calm"><span>Meditation ${P.timer.running ? "running" : "paused"} · <b class="mono" id="pdTimerMini">${clock(timerElapsed())}</b></span><button class="btn small ghost" data-pd="sub" data-s="meditate">Open timer</button></div>`;
    if (P.routine && P.sub !== "mobility") return `<div class="pd-banner calm"><span>Mobility routine in progress</span><button class="btn small ghost" data-pd="sub" data-s="mobility">Open routine</button></div>`;
    return "";
  }

  /* ----- Today ----- */
  function vToday() {
    const k = todayK(), d = peek(k) || normDay(k), s = P.settings;
    const pr = principleOf(k);
    const items = [
      ["affirmations", "Affirmations read aloud", statusOf("affirmations", k)],
      ["meditation", `Meditation · ${medMins(k)}/${s.med.min} min`, statusOf("meditation", k)],
      ["mobility", `Mobility · ${mobMins(k)}/${s.mob.min} min`, statusOf("mobility", k)]
    ].concat(s.email.enabled ? [["checkins", "Check-ins", statusOf("checkins", k)]] : []);
    const prom = d.promises.map(p => promiseState(p, k));
    const counted = items.filter(i => i[2] !== "excused");
    const doneN = counted.filter(i => i[2] === "done" || i[2] === "late").length + prom.filter(x => x === "kept").length + (d.challenge && d.challenge.status === "done" ? 1 : 0);
    const total = counted.length + prom.filter(x => x !== "excused").length + (d.challenge ? 1 : 0);
    const pct = total ? doneN / total : 0;
    const slip = S.days[k], lo = slip ? slip.tasks.filter(t => !t.excused) : [];
    const slipState = !lo.length ? "No bet on today's slip yet" : lo.some(t => t.missed) ? "Today's slip is lost" : lo.every(t => t.done) ? "Today's slip is complete" : `${lo.filter(t => t.done).length}/${lo.length} done on today's slip`;
    const focus = P.library.affirmations.find(a => a.id === d.aff.focus) || null;
    return `
    <div class="pd-grid">
      <div class="pd-main">
        <div class="card pd-principle">
          <div class="pd-kicker">Non-negotiable ${pr.n} of 7 · today's focus</div>
          <h2>${esc(pr.title)}</h2>
          <p class="pd-motto">${esc(pr.motto)}</p>
          <p class="pd-text">${esc(pr.text)}</p>
          <div class="pd-chal"><span class="pd-kicker">Today's challenge</span>${esc(challengeOf(k))}</div>
          <button class="linkbtn" data-pd="goPrinciple" data-n="${pr.n}">Reflect on this principle</button>
        </div>
        <div class="pd-cards">
          <div class="card pd-habit">
            <div class="hd"><h3>Affirmations</h3>${pill(statusOf("affirmations", k))}</div>
            <p class="muted pd-small">${focus ? `Today's focus: <b class="pd-ink">${esc(focus.useAlt && focus.alt ? focus.alt : focus.text)}</b>` : "Read all of them slowly and aloud. Pick one as today's focus."}</p>
            <div class="pd-acts"><button class="btn small accent" data-pd="sub" data-s="affirmations">Read them now</button>${d.aff.done ? `<button class="btn small ghost" data-pd="affUndo">Undo</button>` : `<button class="btn small ghost" data-pd="affDone">I read them aloud</button>`}</div>
            ${excuseCtl("affirmations", k)}
          </div>
          <div class="card pd-habit">
            <div class="hd"><h3>Meditation</h3>${pill(statusOf("meditation", k))}</div>
            <div class="pd-big mono">${medMins(k)}<small> / ${s.med.min} min</small></div>${bar(medMins(k), s.med.min)}
            <div class="pd-acts">${P.timer ? `<button class="btn small accent" data-pd="sub" data-s="meditate">Back to timer</button>` : `<button class="btn small accent" data-pd="medQuick" data-m="${s.med.std}">Start ${s.med.std} min</button>`}<button class="btn small ghost" data-pd="logOpen" data-h="meditation">Log minutes</button></div>
            ${P.logOpen === "meditation" ? logForm("meditation") : ""}
            ${excuseCtl("meditation", k)}
          </div>
          <div class="card pd-habit">
            <div class="hd"><h3>Mobility</h3>${pill(statusOf("mobility", k))}</div>
            <div class="pd-big mono">${mobMins(k)}<small> / ${s.mob.min} min</small></div>${bar(mobMins(k), s.mob.min)}
            ${d.rest ? `<p class="muted pd-small">Rest day: ${esc(d.rest.reason)}. <button class="linkbtn" data-pd="restUndo">Undo</button></p>` : ""}
            <div class="pd-acts"><button class="btn small accent" data-pd="startRoutine" data-id="r-min">Start 5-min routine</button><button class="btn small ghost" data-pd="logOpen" data-h="mobility">Log minutes</button>${d.rest ? "" : `<button class="btn small ghost" data-pd="restOpen">Rest day</button>`}</div>
            ${P.logOpen === "mobility" ? logForm("mobility") : ""}
          </div>
          <div class="card pd-habit">
            <div class="hd"><h3>Intentional challenge</h3>${d.challenge ? `<span class="pill ${d.challenge.status === "done" ? "won" : d.challenge.status === "skipped" ? "lost" : "live"}">${d.challenge.status === "done" ? "Done" : d.challenge.status === "skipped" ? "Not today" : "Chosen"}</span>` : ""}</div>
            ${challengeBlock(k, d)}
          </div>
        </div>
        ${promisesCard(k, d)}
      </div>
      <div class="side">
        <div class="card pd-progress">
          <div class="pd-ring" style="--p:${pct}"><b class="mono">${doneN}/${total || 0}</b></div>
          <div><h3>Today</h3><p class="muted pd-small" style="margin:4px 0 0">${total ? `${doneN} of ${total} practices and promises done.` : "Nothing scheduled yet."} Excused items aren't counted.</p></div>
        </div>
        <div class="card">
          <div class="hd"><h3>Your £10 bet</h3><button class="linkbtn" data-pd="goSlip">Open slip</button></div>
          <p class="pd-small" style="margin:0 0 10px">${esc(slipState)}</p>
          <ul class="pd-list">${BET_HABITS.filter(h => !EMAIL_HABITS.includes(h) || betRule(h).on || betRule(h).offFrom).map(h => `<li><span>${HABIT_NAME[h]}</span><span class="muted pd-small">${esc(betLine(h))}</span></li>`).join("")}</ul>
          <button class="linkbtn pd-small" data-pd="sub" data-s="settings">Choose what's on the line</button>
        </div>
        ${checkinCard(k)}
        <div class="card">
          <div class="hd"><h3>Self-trust · 30 days</h3></div>
          ${selfTrustBlock()}
        </div>
      </div>
    </div>`;
  }
  function ckRows(k) {
    const docs = ckOf(k), seen = new Set(), rows = [];
    const sched = P.settings.email.enabled && !pausedOn(k) ? CORE.schedule(P.settings, k) : [];
    for (const sl of sched) {
      const c = P.checkins[sl.id]; seen.add(sl.id);
      rows.push({ id: sl.id, slot: sl.slot, kind: sl.kind, c, at: c ? c.scheduledAt : parseKey(k).getTime() + sl.min * 60000 });
    }
    for (const c of docs) if (!seen.has(c.id)) rows.push({ id: c.id, slot: c.slot || (c.scheduledAt ? hhmm(c.scheduledAt) : ""), kind: c.kind, c, at: c.scheduledAt || c.submittedAt || 0 });
    return rows.sort((a, b) => a.at - b.at).map(r => {
      const st = r.c ? (r.c.kind === "manual" ? "done" : CORE.statusFor(r.c, Date.now(), P.settings.grace)) : (r.at > Date.now() ? "upcoming" : "pending");
      return { ...r, st };
    });
  }
  function checkinCard(k) {
    const rows = ckRows(k), latest = Object.values(P.checkins).filter(c => c.mood).sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0))[0];
    const emo = c => [...(c.emotions || []), ...(c.customEmotions || [])].slice(0, 3).join(", ");
    return `<div class="card">
      <div class="hd"><h3>Check-ins</h3><button class="btn small ghost" data-pd="ckNew">Check in now</button></div>
      <p class="muted pd-small" style="margin:0 0 6px">Next: <b class="mono pd-ink">${esc(nextCheckIn())}</b> · ${esc(emailLine())}</p>
      ${latest ? `<p class="pd-small" style="margin:0 0 6px">Latest: mood <b>${latest.mood}/5</b>${emo(latest) ? ` · ${esc(emo(latest))}` : ""} <span class="muted">(${latest.date === k ? hhmm(latest.submittedAt) : fmtDay(latest.date)})</span></p>` : ""}
      ${rows.length ? `<ul class="pd-list">${rows.map(r => `<li data-id="${r.id}"><span><span class="mono">${esc(r.slot)}</span> ${KIND_NAME[r.kind] || "Check-in"}${r.c && r.c.mood ? ` <span class="muted pd-small">mood ${r.c.mood}</span>` : ""}</span>
        <span class="pd-pacts">${pill(r.st)}${r.st === "upcoming" ? "" : `<button class="btn small ghost" data-pd="ckOpen" data-kind="${r.kind}" data-slot="${esc(r.slot)}" data-at="${r.at}">${r.c && CORE.isAnswered(r.c) ? "Edit" : "Answer"}</button>`}</span></li>`).join("")}</ul>`
        : `<p class="muted pd-small" style="margin:0">${P.settings.email.enabled ? "No check-ins planned today." : `Switch on email check-ins in <button class="linkbtn" data-pd="sub" data-s="settings">Settings</button>, or check in here any time.`}</p>`}
    </div>`;
  }
  function excuseCtl(h, k) {
    const d = peek(k);
    if (d && d.excused[h]) return `<p class="muted pd-small" style="margin:8px 0 0">Excused: ${esc(d.excused[h])}. <button class="linkbtn" data-pd="excuseUndo" data-h="${h}">Undo</button></p>`;
    return statusOf(h, k) === "pending" ? `<button class="linkbtn pd-small pd-exc" data-pd="excuseOpen" data-h="${h}">Excuse today</button>` : "";
  }
  function logForm(h) {
    const opts = Array.from({ length: 7 }, (_, i) => shift(todayK(), -i));
    return `<form class="pd-log" data-pdform="log" data-h="${h}">
      <input id="pdLogMins" type="number" min="1" max="600" inputmode="numeric" placeholder="Minutes" required aria-label="Minutes">
      ${h === "meditation" ? `<select id="pdLogMode" aria-label="Practice">${MED_MODES.map(([v, l]) => `<option value="${v}" ${P.settings.medDefault.mode === v ? "selected" : ""}>${l}</option>`).join("")}</select>` : ""}
      <select id="pdLogDay" aria-label="Day">${opts.map((k, i) => `<option value="${k}">${i === 0 ? "Today" : i === 1 ? "Yesterday (late)" : fmtDay(k) + " (late)"}</option>`).join("")}</select>
      <button class="btn small" type="submit">Log</button></form>`;
  }
  function challengeBlock(k, d) {
    if (!d.challenge) return `<form class="pd-add" data-pdform="challenge"><input id="pdChallenge" maxlength="200" placeholder="One difficult but meaningful thing I'll do today" aria-label="Today's intentional challenge"><button class="btn small" type="submit">Set</button></form>
      <p class="muted pd-small" style="margin:8px 0 0">Ideas: a difficult conversation, focused study, finishing postponed work, applying for something, facing a fear constructively.</p>`;
    const c = d.challenge;
    return `<p style="margin:0 0 10px;font-weight:600">${esc(c.text)}</p>
      ${c.status === "open" ? `<div class="pd-acts"><button class="btn small accent" data-pd="chDone">Done it</button><button class="btn small ghost" data-pd="chSkip">Not today</button><button class="btn small ghost" data-pd="chClear">Change</button></div>`
        : `<div class="pd-q"><label for="pdChGrew">Did this challenge help me grow?</label><textarea id="pdChGrew" rows="2" maxlength="600" data-pdf="chGrew">${esc(c.grew || "")}</textarea></div><button class="linkbtn pd-small" data-pd="chReopen">Reopen</button>`}`;
  }
  function promisesCard(k, d) {
    const rows = d.promises.map(p => {
      const st = promiseState(p, k);
      return `<li class="pd-prom ${st}" data-id="${p.id}">
        <button class="check" data-pd="promToggle" aria-label="${st === "kept" ? "Mark not kept" : "Mark kept"}: ${esc(p.text)}"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.5l3 3 7-7"/></svg></button>
        <span class="ttext">${esc(p.text)}${p.kind !== "promise" ? ` <span class="pd-tag">${p.kind === "house" ? "House in order" : "Other"}</span>` : ""}${p.slipTask ? ` <span class="pd-tag money">On slip</span>` : ""}${st === "broken" ? ` <span class="pd-tag bad">Not kept</span>` : st === "excused" ? ` <span class="pd-tag">Excused</span>` : ""}</span>
        <span class="pd-pacts">${st === "open" ? `<button class="btn small ghost" data-pd="promBroken">Not kept</button>${p.slipTask ? "" : `<button class="btn small ghost" data-pd="promSlip" title="Adds it to today's £10 slip as a normal task">Bet on it</button>`}` : ""}${st === "kept" || st === "broken" || st === "excused" ? `<button class="btn small ghost" data-pd="promReopen">Reopen</button>` : `<button class="btn small ghost" data-pd="promExcuse">Excuse</button>`}<button class="btn small ghost" data-pd="promDel" aria-label="Remove">×</button></span>
      </li>`;
    }).join("");
    const past = [];
    for (let i = 1; i <= 7; i++) { const pk = shift(k, -i), pd = peek(pk); if (pd) for (const p of pd.promises) if ((p.status || "open") === "open") past.push([pk, p]); }
    return `<div class="card">
      <div class="hd"><h3>Promises to myself</h3><span class="muted mono pd-small">${d.promises.length ? `${d.promises.filter(p => promiseState(p, k) === "kept").length}/${d.promises.length} kept` : "Keep them small and realistic"}</span></div>
      <form class="pd-add" data-pdform="promise">
        <input id="pdPromise" maxlength="200" placeholder="I will…" aria-label="New promise">
        <select id="pdPromiseKind" aria-label="Kind"><option value="promise">Promise</option><option value="house">House in order</option><option value="other">Other</option></select>
        <button class="btn small accent" type="submit">Add</button>
      </form>
      ${rows ? `<ul class="pd-proms">${rows}</ul>` : `<p class="muted pd-small" style="margin:10px 0 0">What is the most important promise you're making to yourself today?</p>`}
      ${past.length ? `<div class="pd-past"><div class="pd-kicker">Still open from earlier days</div><ul class="pd-list">${past.map(([pk, p]) => `<li data-k="${pk}" data-id="${p.id}"><span>${esc(p.text)} <span class="muted pd-small">${fmtDay(pk)}</span></span><span class="pd-pacts"><button class="btn small ghost" data-pd="pastKept">Kept (late)</button><button class="btn small ghost" data-pd="pastBroken">Not kept</button></span></li>`).join("")}</ul></div>` : ""}
    </div>`;
  }
  function selfTrustBlock() {
    const t = selfTrust(30);
    return `<div class="pd-big mono">${t.rate == null ? "–" : t.rate + "%"}</div>
      <p class="muted pd-small" style="margin:6px 0 0">${t.kept} kept of ${t.kept + t.broken} resolved promises and challenges${t.open ? `, ${t.open} still open` : ""}${t.excused ? `, ${t.excused} excused` : ""}. A behavioural proxy (kept ÷ kept + not kept), not a psychological measurement.</p>`;
  }

  /* ----- Affirmations ----- */
  function vAff() {
    const k = todayK(), d = peek(k) || normDay(k), list = activeAffirmations();
    const hidden = P.library.affirmations.filter(a => a.hidden);
    if (P.editAff) return `<div class="card">
      <div class="hd"><h3>Edit affirmations</h3><button class="btn small" data-pd="affEditDone">Done</button></div>
      <p class="muted pd-small">Your originals from 3 September 2023 are kept permanently. You can reword them, add a more believable alternative, or hide them, but not delete them.</p>
      <ol class="pd-edit">${P.library.affirmations.map((a, i) => a.hidden ? "" : `<li data-id="${a.id}">
        <textarea rows="2" maxlength="300" data-pdf="affText" aria-label="Affirmation ${i + 1}">${esc(a.text)}</textarea>
        <input maxlength="300" data-pdf="affAlt" placeholder="Alternative wording that feels more believable (optional)" value="${esc(a.alt)}" aria-label="Alternative wording">
        <div class="pd-acts"><label class="pd-check"><input type="checkbox" data-pdf="affUseAlt" ${a.useAlt ? "checked" : ""} ${a.alt ? "" : "disabled"}> Use the alternative</label>
          <button class="btn small ghost" data-pd="affUp" ${i === 0 ? "disabled" : ""} aria-label="Move up">↑</button><button class="btn small ghost" data-pd="affDown" aria-label="Move down">↓</button>
          ${a.original ? `<button class="btn small ghost" data-pd="affHide">Hide</button>` : `<button class="btn small ghost" data-pd="affDel">${P.armed === a.id ? "Confirm delete" : "Delete"}</button>`}</div>
      </li>`).join("")}</ol>
      <form class="pd-add" data-pdform="affAdd"><input id="pdAffNew" maxlength="300" placeholder="Add an affirmation" aria-label="New affirmation"><button class="btn small accent" type="submit">Add</button></form>
      ${hidden.length ? `<div class="pd-past"><div class="pd-kicker">Hidden</div><ul class="pd-list">${hidden.map(a => `<li data-id="${a.id}"><span>${esc(a.text)}</span><button class="btn small ghost" data-pd="affShow">Restore</button></li>`).join("")}</ul></div>` : ""}
    </div>`;
    return `<div class="pd-grid">
      <div class="pd-main"><div class="card pd-affs">
        <div class="hd"><h3>Read slowly, out loud</h3>${pill(statusOf("affirmations", k))}</div>
        <p class="muted pd-small">Say each one as if you mean it. Pause after each. Tap ☆ to make one today's focus.</p>
        <ol>${list.map(a => `<li data-id="${a.id}" class="${d.aff.focus === a.id ? "focus" : ""}"><span>${esc(a.useAlt && a.alt ? a.alt : a.text)}</span><button class="icon" data-pd="affFocus" aria-pressed="${d.aff.focus === a.id}" aria-label="Make this today's focus" title="Today's focus">${d.aff.focus === a.id ? "★" : "☆"}</button></li>`).join("")}</ol>
        <div class="pd-acts">
          ${d.aff.done ? `<span class="pill won">Read ${d.aff.at ? "at " + hhmm(d.aff.at) : ""}</span><button class="btn small ghost" data-pd="affUndo">Undo</button>` : `<button class="btn accent" data-pd="affDone">I've read them aloud</button>`}
          ${canSpeak() ? (P.speaking ? `<button class="btn ghost" data-pd="ttsStop">Stop reading</button>` : `<button class="btn ghost" data-pd="ttsPlay">Play aloud</button>`) : ""}
          <button class="btn ghost" data-pd="affEdit">Edit</button>
        </div>
      </div></div>
      <div class="side"><div class="card"><div class="hd"><h3>Consistency</h3><span class="muted mono pd-small">30 days</span></div>${strip("affirmations")}</div>
        <div class="card"><h3>Visualise</h3><p class="muted pd-small" style="margin:8px 0 0">After reading, close your eyes for a minute. See yourself later today acting as the person these sentences describe: calm, assertive, open. Picture one specific moment.</p></div></div>
    </div>`;
  }

  /* ----- Meditate ----- */
  function vMed() {
    const s = P.settings, t = P.timer, k = todayK();
    const pick = P.medPick ||= { mode: s.medDefault.mode, mins: s.med.std, before: null };
    const timerCard = t ? `<div class="card pd-timer">
        <div class="pd-kicker">${esc(MED_MODES.find(m => m[0] === t.mode)[1])}</div>
        <div class="pd-dial" id="pdTimerRing" style="--p:${Math.min(1, timerElapsed() / t.planned)}"><div><b class="mono" id="pdTimerTime">${clock(timerElapsed())}</b><small class="mono">of ${clock(t.planned)}</small></div></div>
        <p class="muted pd-small pd-center">${esc(MED_HINT[t.mode])}</p>
        <div class="pd-acts pd-center"><button class="btn" data-pd="timerPause">${t.running ? "Pause" : "Resume"}</button><button class="btn accent" data-pd="timerFinish">Finish &amp; log</button><button class="btn ghost" data-pd="timerCancel">${P.armed === "timer" ? "Confirm discard" : "Discard"}</button></div>
      </div>` : `<div class="card">
        <div class="hd"><h3>Meditate</h3>${pill(statusOf("meditation", k))}</div>
        <div class="pd-kicker">Practice</div>
        <div class="pd-chips">${MED_MODES.map(([v, l]) => `<button type="button" class="pd-chip" data-pd="medMode" data-v="${v}" aria-pressed="${pick.mode === v}">${l}</button>`).join("")}</div>
        <p class="muted pd-small">${esc(MED_HINT[pick.mode])}</p>
        <div class="pd-kicker">Length</div>
        <div class="pd-chips">${[["Minimum", s.med.min], ["Standard", s.med.std], ["Extended", s.med.ext]].map(([l, m]) => `<button type="button" class="pd-chip" data-pd="medMins" data-v="${m}" aria-pressed="${pick.mins === m}">${l} · ${m} min</button>`).join("")}
          <input id="pdMedCustom" class="pd-mini-in" type="number" min="1" max="180" inputmode="numeric" placeholder="Custom" aria-label="Custom minutes" data-pdf="medCustom" value="${[s.med.min, s.med.std, s.med.ext].includes(pick.mins) ? "" : pick.mins}"></div>
        <label class="pd-check"><input type="checkbox" data-pdf="bells" ${s.medDefault.bells ? "checked" : ""}> Bells at start and end</label>
        <div class="pd-q"><label>Mood before (optional)</label>${moodRow("before", pick.before)}</div>
        <button class="btn accent pd-wide" data-pd="timerStart">Start ${pick.mins} minutes</button>
      </div>`;
    const all = Object.values(P.days).flatMap(d => d.med.map(x => ({ ...x, k: d.date }))).sort((a, b) => (b.at || 0) - (a.at || 0));
    const ws = weekStart(k);
    const weekMins = Object.values(P.days).filter(d => d.date >= ws && d.date <= k).reduce((a, d) => a + d.med.reduce((x, y) => x + y.mins, 0), 0);
    const weekDays = Array.from({ length: 7 }, (_, i) => shift(ws, i)).filter(x => x <= k && doneOn("meditation", x)).length;
    const total = all.reduce((a, x) => a + x.mins, 0);
    return `<div class="pd-grid"><div class="pd-main">${timerCard}
      <div class="card"><div class="hd"><h3>Meditated somewhere else?</h3></div><p class="muted pd-small" style="margin:0 0 10px">Log it here. No timer needed.</p>${logForm("meditation")}</div>
      <div class="card"><div class="hd"><h3>Sessions</h3></div>${all.length ? `<ul class="pd-list">${all.slice(0, 20).map(x => `<li><span>${fmtDay(x.k)} · ${esc((MED_MODES.find(m => m[0] === x.mode) || [, "Practice"])[1])}${x.reflect && (x.reflect.mind || x.reflect.learned) ? ` <span class="muted pd-small">“${esc((x.reflect.learned || x.reflect.mind).slice(0, 80))}”</span>` : ""}</span><span class="mono pd-small">${x.mins} min${x.before || x.after ? ` · mood ${x.before || "–"}→${x.after || "–"}` : ""}${x.late ? " · late" : x.source === "manual" ? " · logged" : ""}</span></li>`).join("")}</ul>` : `<p class="muted pd-small" style="margin:0">No sessions yet. Two minutes counts.</p>`}</div>
    </div><div class="side">
      <div class="card"><div class="minis"><div class="mini"><div class="v">${medMins(k)}</div><div class="k">Today</div></div><div class="mini"><div class="v">${weekMins}</div><div class="k">This week</div></div><div class="mini"><div class="v">${total}</div><div class="k">All time</div></div></div>
        <p class="muted pd-small" style="margin:10px 0 0">${weekDays} of 7 days this week met the ${s.med.min}-minute minimum.</p></div>
      <div class="card"><div class="hd"><h3>Consistency</h3><span class="muted mono pd-small">30 days</span></div>${strip("meditation")}</div>
    </div></div>`;
  }

  /* ----- Mobility ----- */
  function vMob() {
    const s = P.settings, k = todayK(), d = peek(k) || normDay(k), r = P.routine;
    if (P.editRoutine) return routineEditor();
    if (P.editEx) return exerciseEditor();
    let player = "";
    if (r) {
      const it = r.items[r.i], e = exById(it.ex) || { name: "Exercise", how: "" };
      player = `<div class="card pd-timer">
        <div class="pd-kicker">${esc(r.name)} · ${r.i + 1} of ${r.items.length} · total <span class="mono" id="pdRoutineTotal">${clock(rElapsed())}</span></div>
        <h2 class="pd-exname">${esc(e.name)}</h2>
        <div class="pd-steptime mono" id="pdStepTime">${it.secs ? clock(Math.max(0, it.secs * 1000 - stepElapsed())) : clock(stepElapsed())}</div>
        ${it.reps ? `<p class="pd-center"><b>${it.reps} reps${/per side/.test(e.how) ? " per side" : ""}</b></p>` : ""}
        <p class="muted pd-center pd-small">${esc(e.how)}</p>
        ${e.video ? `<p class="pd-center"><a href="${esc(e.video)}" target="_blank" rel="noopener noreferrer">Reference video</a></p>` : ""}
        <p class="pd-warn pd-small">Move within a comfortable range. Stop or modify if anything feels sharp.</p>
        <div class="pd-acts pd-center"><button class="btn ghost" data-pd="rPrev" ${r.i === 0 ? "disabled" : ""}>Back</button><button class="btn" data-pd="rPause">${r.running ? "Pause" : "Resume"}</button><button class="btn accent" data-pd="rNext">${r.i === r.items.length - 1 ? "Finish" : it.reps ? "Done, next" : "Skip"}</button><button class="btn ghost" data-pd="rEnd">End &amp; log</button></div>
        <p class="muted pd-small pd-center">Up next: ${r.items[r.i + 1] ? esc((exById(r.items[r.i + 1].ex) || {}).name || "") : "that's the last one"}</p>
      </div>`;
    }
    const sessions = Object.values(P.days).flatMap(x => x.mob.map(m => ({ ...m, k: x.date }))).sort((a, b) => (b.at || 0) - (a.at || 0));
    const wk = isoWeek(k).key, w = P.weeks[wk] || {};
    return `<div class="pd-grid"><div class="pd-main">
      ${player}
      <div class="card">
        <div class="hd"><h3>Today</h3>${pill(statusOf("mobility", k))}</div>
        <div class="pd-big mono">${mobMins(k)}<small> / ${s.mob.min} min minimum · ${s.mob.std} standard · ${s.mob.ext} extended</small></div>${bar(mobMins(k), s.mob.min)}
        ${d.rest ? `<p class="pd-small">Rest day: ${esc(d.rest.reason)}${d.rest.note ? ` · ${esc(d.rest.note)}` : ""}. <button class="linkbtn" data-pd="restUndo">Undo</button></p>` : `<div class="pd-acts"><button class="btn small ghost" data-pd="restOpen">Rest &amp; recovery day</button></div>`}
        <div class="pd-q"><label for="pdStiff">Stiffness, discomfort or progress today (optional)</label><textarea id="pdStiff" rows="2" maxlength="600" data-pdf="stiff">${esc(d.stiff)}</textarea></div>
      </div>
      <div class="card"><div class="hd"><h3>Routines</h3><button class="btn small ghost" data-pd="rtNew">New routine</button></div>
        <ul class="pd-list">${P.library.routines.map(rt => `<li data-id="${rt.id}"><span><b>${esc(rt.name)}</b> <span class="muted pd-small">~${Math.round(routineSecs(rt) / 60)} min · ${rt.items.length} exercises</span></span><span class="pd-pacts"><button class="btn small accent" data-pd="startRoutine" data-id="${rt.id}" ${r ? "disabled" : ""}>Start</button><button class="btn small ghost" data-pd="rtEdit">Edit</button></span></li>`).join("")}</ul></div>
      <div class="card"><div class="hd"><h3>Did it without the timer?</h3></div>${logForm("mobility")}</div>
      <div class="card"><div class="hd"><h3>Exercise library</h3><button class="btn small ghost" data-pd="exNew">Add exercise</button></div>
        ${MOB_AREAS.map(([a, l]) => { const xs = P.library.exercises.filter(e => e.area === a); return xs.length ? `<div class="pd-kicker" style="margin-top:12px">${l}</div><ul class="pd-list">${xs.map(e => `<li data-id="${e.id}"><span>${esc(e.name)} <span class="muted pd-small">${e.secs ? e.secs + " s" : e.reps + " reps"}</span></span><button class="btn small ghost" data-pd="exEdit">Edit</button></li>`).join("")}</ul>` : ""; }).join("")}
      </div>
    </div><div class="side">
      <div class="card"><div class="hd"><h3>Consistency</h3><span class="muted mono pd-small">30 days</span></div>${strip("mobility")}</div>
      <div class="card"><div class="hd"><h3>Weekly check</h3><span class="muted mono pd-small">${wk}</span></div>
        ${[["stiff", "Where does my body feel stiff?"], ["rom", "Has my range of motion improved?"], ["easier", "Which movements feel easier?"], ["modify", "Is there anything I should modify?"]].map(([f, q]) => `<div class="pd-q"><label for="pdw-${f}">${q}</label><textarea id="pdw-${f}" rows="2" maxlength="600" data-pdf="week" data-f="${f}">${esc((w.mobility || {})[f] || "")}</textarea></div>`).join("")}
      </div>
      <div class="card"><div class="hd"><h3>Recent</h3></div>${sessions.length ? `<ul class="pd-list">${sessions.slice(0, 12).map(x => `<li><span>${fmtDay(x.k)} · ${esc(x.name || "Mobility")}${x.note ? ` <span class="muted pd-small">${esc(x.note.slice(0, 60))}</span>` : ""}</span><span class="mono pd-small">${x.mins} min${x.late ? " · late" : ""}</span></li>`).join("")}</ul>` : `<p class="muted pd-small" style="margin:0">No sessions yet.</p>`}</div>
    </div></div>`;
  }
  function routineEditor() {
    const r = P.editRoutine;
    return `<div class="card"><div class="hd"><h3>${r.isNew ? "New routine" : "Edit routine"}</h3><span class="muted mono pd-small">~${Math.round(routineSecs(r) / 60)} min</span></div>
      <div class="field"><label for="pdRtName">Name</label><input id="pdRtName" maxlength="60" value="${esc(r.name)}" data-pdf="rtName"></div>
      <ol class="pd-edit">${r.items.map((it, i) => `<li data-i="${i}"><div class="pd-row">
        <select data-pdf="rtEx" aria-label="Exercise">${P.library.exercises.map(e => `<option value="${e.id}" ${e.id === it.ex ? "selected" : ""}>${esc(e.name)}</option>`).join("")}</select>
        <input class="pd-mini-in" type="number" min="0" max="900" data-pdf="rtSecs" value="${it.secs || ""}" placeholder="sec" aria-label="Seconds">
        <input class="pd-mini-in" type="number" min="0" max="200" data-pdf="rtReps" value="${it.reps || ""}" placeholder="reps" aria-label="Reps">
        <button class="btn small ghost" data-pd="rtUp" ${i ? "" : "disabled"} aria-label="Move up">↑</button><button class="btn small ghost" data-pd="rtRm" aria-label="Remove">×</button></div></li>`).join("")}</ol>
      <div class="pd-acts"><button class="btn small ghost" data-pd="rtAdd">Add exercise</button></div>
      <div class="pd-acts" style="margin-top:14px"><button class="btn accent" data-pd="rtSave">Save routine</button><button class="btn ghost" data-pd="rtCancel">Cancel</button>${r.isNew ? "" : `<button class="btn ghost" data-pd="rtDel">${P.armed === "rt" ? "Confirm delete" : "Delete"}</button>`}</div>
    </div>`;
  }
  function exerciseEditor() {
    const e = P.editEx;
    return `<div class="card"><div class="hd"><h3>${e.isNew ? "Add exercise" : "Edit exercise"}</h3></div>
      <form class="form" data-pdform="ex">
        <div class="field"><label for="pdExName">Name</label><input id="pdExName" maxlength="80" required value="${esc(e.name)}"></div>
        <div class="field"><label for="pdExArea">Area</label><select id="pdExArea">${MOB_AREAS.map(([a, l]) => `<option value="${a}" ${e.area === a ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="row2"><div class="field"><label for="pdExSecs">Duration (seconds)</label><input id="pdExSecs" type="number" min="0" max="900" value="${e.secs || ""}"></div><div class="field"><label for="pdExReps">or repetitions</label><input id="pdExReps" type="number" min="0" max="200" value="${e.reps || ""}"></div></div>
        <div class="field"><label for="pdExHow">Instructions</label><textarea id="pdExHow" rows="3" maxlength="600">${esc(e.how)}</textarea></div>
        <div class="field"><label for="pdExVideo">Reference video (optional, https link)</label><input id="pdExVideo" type="url" maxlength="300" value="${esc(e.video)}"></div>
        <div class="pd-acts"><button class="btn accent" type="submit">Save</button><button class="btn ghost" type="button" data-pd="exCancel">Cancel</button></div>
      </form></div>`;
  }

  /* ----- Principles ----- */
  function vPrin() {
    const k = todayK(), d = peek(k) || normDay(k), todayN = principleNo(k), open = P.openPrinciple || todayN;
    const ws = weekStart(k);
    const covered = new Set();
    for (let i = 0; i < 7; i++) { const x = peek(shift(ws, i)); if (x) for (const n of Object.keys(x.reflect)) if (Object.values(x.reflect[n].answers || {}).some(v => v)) covered.add(+n); }
    return `<div class="card" style="margin-bottom:16px"><div class="hd"><h3>The seven non-negotiables</h3><span class="muted pd-small">${covered.size} of 7 reflected on this week</span></div>
      <p class="muted pd-small" style="margin:0">Standards to live by, not seven extra tasks. One is today's focus, so all seven come round each week.</p>
      <div class="pd-seven">${PRINCIPLES.map(p => `<button class="pd-seven-b ${covered.has(p.n) ? "done" : ""} ${p.n === todayN ? "pd-now" : ""}" data-pd="openPrinciple" data-n="${p.n}" aria-pressed="${open === p.n}"><b>${p.n}</b><span>${esc(p.title)}</span></button>`).join("")}</div></div>
      ${PRINCIPLES.filter(p => p.n === open).map(p => {
        const ans = (d.reflect[p.n] || {}).answers || {};
        return `<div class="pd-grid"><div class="pd-main"><div class="card pd-principle">
          <div class="pd-kicker">Principle ${p.n}${p.n === todayN ? " · today's focus" : ""}</div>
          <h2>${esc(p.title)}</h2><p class="pd-motto">${esc(p.motto)}</p><p class="pd-text">${esc(p.text)}</p>
          ${p.n === todayN ? `<div class="pd-chal"><span class="pd-kicker">Today's challenge</span>${esc(challengeOf(k))}</div>` : ""}
          ${p.qs.map((q, i) => `<div class="pd-q"><label for="pdq-${p.n}-${i}">${esc(q)}</label><textarea id="pdq-${p.n}-${i}" rows="2" maxlength="1000" data-pdf="reflect" data-n="${p.n}" data-q="${i}">${esc(ans[i] || "")}</textarea></div>`).join("")}
          <p class="muted pd-small" style="margin:6px 0 0">Saved to today. Short answers are fine.</p>
        </div></div><div class="side">${principleSide(p, k, d)}
          <div class="card"><h3>My note on this principle</h3><textarea class="pd-note" rows="4" maxlength="2000" data-pdf="pnote" data-n="${p.n}" placeholder="What this means to me, in my words">${esc(P.library.notes[p.n] || "")}</textarea></div>
        </div></div>`;
      }).join("")}`;
  }
  function principleSide(p, k, d) {
    if (p.n === 1) return `<div class="card"><div class="hd"><h3>Self-trust · 30 days</h3></div>${selfTrustBlock()}<button class="linkbtn pd-small" data-pd="sub" data-s="today">Today's promises</button></div>`;
    if (p.n === 2) return `<div class="card"><h3>Put one thing in order</h3><form class="pd-add" data-pdform="house" style="margin-top:10px"><input id="pdHouse" maxlength="200" placeholder="e.g. Pay the electricity bill" aria-label="House-in-order commitment"><button class="btn small" type="submit">Add</button></form><p class="muted pd-small" style="margin:8px 0 0">Home, admin, finances, friends and family. Added to today's promises.</p></div>`;
    if (p.n === 3) return `<div class="card"><h3>Patterns</h3><p class="muted pd-small" style="margin:8px 0 0">Your meditation reflections feed this. The two-hourly emotional journal arrives with email check-ins, and its triggers and recurring thoughts will appear here.</p>${recentNoticing()}</div>`;
    if (p.n === 4) return `<div class="card"><h3>Reluctance or a real limit?</h3><p class="muted pd-small" style="margin:8px 0 0">"I don't feel like it" is reluctance: start anyway. Pain, illness, exhaustion or a mental-health low are limits: rest, excuse the habit and recover. Choosing rest well is also a standard.</p></div>`;
    if (p.n === 5) return `<div class="card"><div class="hd"><h3>Today's challenge</h3></div>${challengeBlock(k, d)}</div>`;
    if (p.n === 6) return `<div class="card"><h3>Who I'm becoming</h3><p class="pd-small" style="margin:8px 0">${P.library.identity.become ? esc(P.library.identity.become) : `<span class="muted">Not written yet.</span>`}</p><button class="linkbtn pd-small" data-pd="sub" data-s="identity">Identity statements</button></div>`;
    if (p.n === 7) return `<div class="card"><h3>My purpose</h3><p class="pd-small" style="margin:8px 0">${P.library.identity.purpose ? esc(P.library.identity.purpose) : `<span class="muted">Not written yet.</span>`}</p><button class="linkbtn pd-small" data-pd="sub" data-s="identity">Purpose, mission and legacy</button></div>`;
    return "";
  }
  function recentNoticing() {
    const notes = Object.values(P.days).sort((a, b) => b.date < a.date ? -1 : 1).flatMap(d => d.med.filter(m => m.reflect && m.reflect.recurring).map(m => [d.date, m.reflect.recurring])).slice(0, 5);
    return notes.length ? `<div class="pd-kicker" style="margin-top:12px">Recurring thoughts you noted</div><ul class="pd-list">${notes.map(([k, t]) => `<li><span>${esc(t)}</span><span class="muted pd-small">${fmtDay(k)}</span></li>`).join("")}</ul>` : "";
  }

  /* ----- Identity ----- */
  function vId() {
    const id = P.library.identity;
    const field = (f, label, ph, rows = 3) => `<div class="pd-q"><label for="pdid-${f}">${label}</label><textarea id="pdid-${f}" rows="${rows}" maxlength="3000" data-pdf="identity" data-f="${f}" placeholder="${esc(ph)}">${esc(id[f])}</textarea></div>`;
    return `<div class="pd-grid"><div class="pd-main">
      <div class="card"><h3>Identity</h3>
        ${field("become", "The person I want to become", "Disciplined, capable, trustworthy, resilient…")}
        ${field("values", "My personal values", "One per line")}
        ${field("standards", "My standards", "One per line, e.g. I keep the promises I make to myself")}
      </div>
      <div class="card"><div class="hd"><h3>Identity statements</h3></div>
        <p class="muted pd-small" style="margin:0 0 10px">"I am someone who…", the behaviours that prove it, and which habits reinforce it.</p>
        ${P.library.statements.map(st => `<div class="pd-stmt" data-id="${st.id}">
          <input maxlength="200" data-pdf="stText" value="${esc(st.text)}" aria-label="Identity statement">
          <textarea rows="2" maxlength="1000" data-pdf="stBeh" placeholder="Behaviours that reinforce it, one per line" aria-label="Behaviours">${esc(st.behaviours || "")}</textarea>
          <div class="pd-acts">${[["affirmations", "Affirmations"], ["meditation", "Meditation"], ["mobility", "Mobility"], ["promises", "Promises"], ["challenge", "Hard things"]].map(([h, l]) => `<label class="pd-check"><input type="checkbox" data-pdf="stHabit" data-h="${h}" ${(st.habits || []).includes(h) ? "checked" : ""}> ${l}</label>`).join("")}
          <button class="btn small ghost" data-pd="stDel">${P.armed === st.id ? "Confirm remove" : "Remove"}</button></div></div>`).join("")}
        <form class="pd-add" data-pdform="stmt"><input id="pdStmt" maxlength="200" placeholder="I am someone who…" aria-label="New identity statement"><button class="btn small accent" type="submit">Add</button></form>
      </div>
    </div><div class="side">
      <div class="card"><h3>Something bigger than me</h3>
        ${field("purpose", "My long-term purpose", "What am I working towards beyond myself?", 3)}
        ${field("mission", "My personal mission", "How I'll pursue it", 3)}
        ${field("legacy", "My desired legacy", "What I want to leave better than I found it", 3)}
      </div>
    </div></div>`;
  }

  /* ----- Settings ----- */
  function vSet() {
    const s = P.settings;
    const tzs = ["Europe/Berlin", "Europe/London", "Europe/Paris", "Asia/Kolkata", "America/New_York", "America/Los_Angeles", "Asia/Singapore", "Australia/Sydney", "UTC"];
    if (!tzs.includes(s.tz)) tzs.unshift(s.tz);
    const tgt = (h, l) => `<div class="pd-kicker" style="margin-top:12px">${l} targets (minutes)</div><div class="pd-row">${["min", "std", "ext"].map(f => `<label class="pd-lab">${{ min: "Minimum", std: "Standard", ext: "Extended" }[f]}<input class="pd-mini-in" type="number" min="1" max="240" data-pdf="target" data-h="${h}" data-f="${f}" value="${s[h][f]}"></label>`).join("")}</div>`;
    return `<div class="pd-grid"><div class="pd-main">
      <div class="card"><div class="hd"><h3>On the line</h3></div>
        <p class="muted pd-small" style="margin:0 0 12px">Opt-in only. A chosen habit becomes a task on your existing £10 slip each day once it's met its minimum. No new or separate penalties. The first time you switch one on, you get ${CAL_DAYS} penalty-free calibration days. Switching off takes effect tomorrow, so today's bet stands. Mood, emotions and reflections never affect money.</p>
        <ul class="pd-list">${BET_HABITS.map(h => {
          const ready = !EMAIL_HABITS.includes(h) || betRule(h).on || emailReady();
          const what = { affirmations: "Read all affirmations aloud", meditation: `At least ${s.med.min} min`, mobility: `At least ${s.mob.min} min`,
            checkins: `${s.ckRate}% of the day's scheduled check-ins, each within ${s.grace} min`, morning: `Answer the morning email within ${s.grace} min`, evening: `Answer the evening email within ${s.grace} min` }[h];
          return `<li><span><b>${HABIT_NAME[h]}</b><br><span class="muted pd-small">${what} · ${ready ? esc(betLine(h)) : "Needs email check-ins connected first"}</span></span><label class="pd-switch"><input type="checkbox" data-pdf="bet" data-h="${h}" ${betRule(h).on ? "checked" : ""} ${ready ? "" : "disabled"}><span>${betRule(h).on ? "On" : "Off"}</span></label></li>`;
        }).join("")}
          <li><span><b>Personal promises</b><br><span class="muted pd-small">Use “Bet on it” on any single promise to add it to the slip.</span></span></li></ul>
        <div class="pd-row"><label class="pd-lab">Check-ins needed (%)<input class="pd-mini-in" type="number" min="25" max="100" data-pdf="ckRate" value="${s.ckRate}"></label><label class="pd-lab">Grace period (min)<input class="pd-mini-in" type="number" min="0" max="240" data-pdf="grace" value="${s.grace}"></label></div>
        <p class="muted pd-small" style="margin:8px 0 0">Emails that fail to send, and days when none were sent, are excused automatically. Late answers are still saved for reflection; they just don't count for the bet.</p>
      </div>
      <div class="card"><h3>Targets</h3>${tgt("med", "Meditation")}${tgt("mob", "Mobility")}</div>
      <div class="card"><h3>Pause</h3>
        <p class="muted pd-small">Vacation, illness or a temporary break. Every habit is excused for these days, so nothing counts as missed and nothing can lose a bet.</p>
        <div class="pd-row">
          <label class="pd-lab">Mode<select data-pdf="pause" data-f="mode">${PAUSE_MODES.map(([v, l]) => `<option value="${v}" ${s.pause.mode === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
          <label class="pd-lab">From<input type="date" data-pdf="pause" data-f="from" value="${esc(s.pause.from)}"></label>
          <label class="pd-lab">Until<input type="date" data-pdf="pause" data-f="to" value="${esc(s.pause.to)}"></label>
        </div>
        <input class="pd-full" maxlength="160" data-pdf="pause" data-f="reason" placeholder="Reason (optional)" value="${esc(s.pause.reason)}" aria-label="Pause reason">
      </div>
    </div><div class="side">
      <div class="card"><div class="hd"><h3>Email check-ins</h3></div>
        <label class="pd-check" style="margin-top:0"><input type="checkbox" data-pdf="email" data-f="enabled" ${s.email.enabled ? "checked" : ""}> Send the morning, two-hourly and evening emails</label>
        <label class="pd-check"><input type="checkbox" data-pdf="email" data-f="confirm" ${s.email.confirm ? "checked" : ""}> Short confirmation after each reply</label>
        <p class="pd-small" style="margin:12px 0 0">${esc(emailLine())}</p>
        <p class="muted pd-small">Free: runs on your own Google account with Apps Script, sending from your Gmail to yourself. <a href="${EMAIL_SETUP_URL}" target="_blank" rel="noopener">Setup guide</a>. Your user ID for setup:</p>
        <div class="pd-row" style="margin-top:0"><code class="pd-code">${esc(S.uid || "")}</code><button class="btn small ghost" data-pd="copyUid">Copy</button></div>
        <div class="pd-acts"><button class="btn small ghost" data-pd="revoke">Revoke all email links</button></div>
      </div>
      <div class="card"><h3>Schedule</h3><p class="muted pd-small">The morning email goes at wake time, check-ins every ${s.interval / 60} h, the evening email at bedtime. Nothing is sent while you sleep.</p>
        <div class="pd-row"><label class="pd-lab">Wake<input type="time" data-pdf="sched" data-f="wake" value="${esc(s.wake)}"></label><label class="pd-lab">Bed<input type="time" data-pdf="sched" data-f="bed" value="${esc(s.bed)}"></label></div>
        <div class="pd-row"><label class="pd-lab">Check-in every<select data-pdf="sched" data-f="interval">${[60, 90, 120, 180, 240].map(m => `<option value="${m}" ${s.interval === m ? "selected" : ""}>${m / 60} h</option>`).join("")}</select></label>
          <label class="pd-lab">Weekly report<select data-pdf="sched" data-f="weeklyDay">${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((n, i) => `<option value="${i}" ${s.weeklyDay === i ? "selected" : ""}>${n}</option>`).join("")}</select></label></div>
        <label class="pd-lab">Timezone<select data-pdf="sched" data-f="tz">${tzs.map(z => `<option ${s.tz === z ? "selected" : ""}>${esc(z)}</option>`).join("")}</select></label>
        <details class="pd-more" ${Object.keys(s.days).length ? "open" : ""}><summary>Different times on some days</summary>
          <ul class="pd-list">${[1, 2, 3, 4, 5, 6, 0].map(d => { const o = s.days[d] || {}; return `<li><span>${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]}</span><span class="pd-pacts">
            <input type="time" aria-label="Wake" data-pdf="dayT" data-d="${d}" data-f="wake" value="${esc(o.wake || "")}" ${o.off ? "disabled" : ""}><input type="time" aria-label="Bed" data-pdf="dayT" data-d="${d}" data-f="bed" value="${esc(o.bed || "")}" ${o.off ? "disabled" : ""}>
            <label class="pd-check" style="margin:0"><input type="checkbox" data-pdf="dayT" data-d="${d}" data-f="off" ${o.off ? "checked" : ""}> No emails</label></span></li>`; }).join("")}</ul>
          <p class="muted pd-small">Leave blank to use the times above.</p></details>
      </div>
      <div class="card"><h3>Privacy</h3>
        <label class="pd-check" style="margin-top:8px"><input type="checkbox" data-pdf="privacy" ${s.privacy ? "checked" : ""}> Privacy mode: emails will only be reminders, and answers go only through this site</label>
        <p class="muted pd-small">Replies sent by email leave copies with your email provider. Journal text is never logged or sent to analytics.</p>
        <div class="pd-acts"><button class="btn small ghost" data-pd="exportJson">Export JSON</button><button class="btn small ghost" data-pd="exportCsv">Export CSV</button></div>
        <div class="pd-acts" style="margin-top:10px"><button class="btn small ghost pd-danger" data-pd="wipe">${P.armed === "wipe" ? "Tap again to delete permanently" : "Delete all personal development data"}</button></div>
        <p class="muted pd-small" style="margin:6px 0 0">Deletes affirmations, sessions, reflections, promises and identity, and switches every habit off your slip. Your bet slips and ledger stay, and today's bet stands.</p>
      </div>
    </div></div>`;
  }

  /* ---------- export / delete ---------- */
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exportJson() {
    download(`grow-export-${todayK()}.json`, JSON.stringify({ exportedAt: new Date().toISOString(), settings: P.settings, library: P.library, days: P.days, weeks: P.weeks }, null, 2), "application/json");
  }
  function exportCsv() {
    const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["date", "affirmations", "meditation_min", "meditation_sessions", "mobility_min", "rest_day", "promises_made", "promises_kept", "challenge", "challenge_status", "excused"]];
    for (const k of Object.keys(P.days).sort()) {
      const d = P.days[k];
      rows.push([k, d.aff.done ? (d.aff.late ? "late" : "yes") : "", medMins(k), d.med.length, mobMins(k), d.rest ? d.rest.reason : "", d.promises.length, d.promises.filter(p => promiseState(p, k) === "kept").length, d.challenge ? d.challenge.text : "", d.challenge ? d.challenge.status : "", Object.entries(d.excused).map(([h, r]) => `${h}: ${r}`).join("; ")]);
    }
    download(`grow-days-${todayK()}.csv`, rows.map(r => r.map(q).join(",")).join("\n"), "text/csv");
  }
  async function wipe() {
    try {
      const [ds, ws] = await Promise.all([P.refs.days.get(), P.refs.weeks.get()]);
      await Promise.all([...ds.docs.map(x => P.refs.days.doc(x.id).delete()), ...ws.docs.map(x => P.refs.weeks.doc(x.id).delete()), P.refs.settings.delete(), P.refs.library.delete()]);
      // Today's slip is left as it is (today's bet stands); with settings reset, nothing goes on future slips.
      P.days = {}; P.weeks = {}; P.settings = normSettings(null); P.library = normLibrary(null);
      saveSettings(); saveLibrary();
      toast("Personal development data deleted. Defaults restored.");
    } catch (e) { toast("Couldn't delete everything. Check your connection and try again."); }
    P.armed = null; draw();
  }

  /* ---------- in-app check-in form ---------- */
  function captureCk() {
    if (!sheet || sheet.type !== "ck") return;
    for (const el of document.querySelectorAll("#pdSheet [data-ck]")) {
      const key = el.dataset.ck, v = el.value;
      if (key.startsWith("rf_")) (sheet.data.reframePrompts ||= {})[key.slice(3)] = v;
      else if (key === "customEmotions") sheet.data.customEmotions = v.split(",").map(x => x.trim()).filter(Boolean);
      else sheet.data[key] = v;
    }
  }
  function saveCk() {
    captureCk();
    const v = sheet.data, kind = sheet.kind === "manual" ? "checkin" : sheet.kind;
    const r = CORE.cleanForm(kind, { ...v, customEmotions: (v.customEmotions || []).join(","), reframePrompts: v.reframePrompts || {} });
    if (r.errors.length) { toast(r.errors[0]); return; }
    const f = r.fields, cur = P.checkins[sheet.id] || { id: sheet.id, date: sheet.date, slot: sheet.slot, kind: sheet.kind, scheduledAt: sheet.at, createdAt: Date.now() };
    const next = { ...cur, ...f };
    for (const key of Object.keys(v)) if (typeof v[key] === "string" && !v[key].trim() && key !== "thoughtMode") next[key] = ""; // cleared answers stay cleared
    if (v.mood == null) delete next.mood;
    if (v.after == null) delete next.after;
    next.emotions = f.emotions || []; next.customEmotions = f.customEmotions || []; next.reframePrompts = f.reframePrompts || {};
    if (!CORE.isAnswered(next) && sheet.kind !== "manual" && !Object.keys(f).length) { toast("Nothing to save yet"); return; }
    if (sheet.kind === "manual" && !next.mood) { toast("Add your mood to save a check-in"); return; }
    if (cur.thought && next.thought !== cur.thought) next.thoughtHistory = [...(cur.thoughtHistory || []), { text: cur.thought, at: cur.submittedAt || null }].slice(-10);
    if (!cur.submittedAt) { next.submittedAt = Date.now(); next.source = "app"; } else { next.editedAt = Date.now(); next.lastSource = "app"; }
    P.checkins[sheet.id] = next;
    api.queueWrite(P.refs.checkins.doc(sheet.id), next);
    // Same as answering by email: the morning promise and hard thing feed today, the evening commitment becomes tomorrow's promise.
    const plan = [];
    if (sheet.kind === "morning" && f.promise) plan.push({ id: sheet.id + "_promise", type: "promise", date: sheet.date, text: f.promise.slice(0, 200) });
    if (sheet.kind === "morning" && f.hard) plan.push({ id: sheet.id + "_challenge", type: "challenge", date: sheet.date, text: f.hard.slice(0, 200) });
    if (sheet.kind === "evening" && f.commitment) plan.push({ id: sheet.id + "_commit", type: "promise", date: shift(sheet.date, 1), text: f.commitment.slice(0, 200) });
    for (const it of plan) {
      const d = day(it.date);
      if (it.type === "promise" && !d.promises.some(x => x.id === it.id)) { d.promises.push({ id: it.id, text: it.text, kind: "promise", status: "open", at: Date.now(), doneAt: null, via: "app" }); saveDay(it.date); }
      if (it.type === "challenge" && !d.challenge) { d.challenge = { text: it.text, status: "open", at: Date.now(), doneAt: null, grew: "" }; saveDay(it.date); }
    }
    closeSheet(); syncSlip(); draw(); toast("Check-in saved");
  }

  /* ---------- events ---------- */
  const rowId = el => { const r = el.closest("[data-id]"); return r && r.dataset.id; };
  function findPromise(id, k = todayK()) { return (peek(k) || { promises: [] }).promises.find(p => p.id === id); }
  function setPromise(p, status, k = todayK()) {
    if (p.slipTask && k === todayK()) {
      const t = (S.days[k] && S.days[k].tasks || []).find(x => x.id === p.slipTask);
      if (t && !(S.days[k].settled)) { t.done = status === "kept"; if (status !== "broken") { t.missed = false; delete t.reason; delete t.reasonTag; } api.saveDay(k); }
      if (t && status === "broken") { api.openMissed(k, t.id); }
    }
    p.status = status; p.doneAt = status === "open" ? null : Date.now(); p.late = k < todayK() && status !== "open";
    changed(k);
  }

  document.addEventListener("click", e => {
    const el = e.target.closest("[data-pd]");
    if (!el || !(el.closest("#view-grow") || el.closest("#pdSheet"))) return;
    const act = el.dataset.pd, k = todayK();
    if (act !== "affDel" && act !== "timerCancel" && act !== "rtDel" && act !== "wipe" && act !== "stDel") P.armed = null;
    switch (act) {
      case "sub": P.sub = el.dataset.s; P.logOpen = null; P.editAff = false; try { localStorage.setItem("tpb-grow-sub", P.sub); } catch (_) {} draw(); window.scrollTo({ top: 0 }); break;
      case "goSlip": api.setTab("today"); break;
      case "goPrinciple": P.openPrinciple = +el.dataset.n; P.sub = "principles"; draw(); window.scrollTo({ top: 0 }); break;
      case "openPrinciple": P.openPrinciple = +el.dataset.n; draw(); break;
      case "affDone": markAffirmations(true); break;
      case "affUndo": markAffirmations(false); break;
      case "affFocus": { const d = day(k), id = rowId(el); d.aff.focus = d.aff.focus === id ? null : id; changed(k); break; }
      case "ttsPlay": speakAll(); break;
      case "ttsStop": stopSpeaking(); break;
      case "affEdit": P.editAff = true; draw(); break;
      case "affEditDone": P.editAff = false; draw(); break;
      case "affUp": case "affDown": {
        const L = P.library.affirmations, id = rowId(el), vis = L.filter(a => !a.hidden), vi = vis.findIndex(a => a.id === id), other = vis[vi + (act === "affUp" ? -1 : 1)];
        if (!other) break;
        const i = L.indexOf(vis[vi]), j = L.indexOf(other); [L[i], L[j]] = [L[j], L[i]]; saveLibrary(); draw(); break;
      }
      case "affHide": { const a = P.library.affirmations.find(x => x.id === rowId(el)); a.hidden = true; saveLibrary(); draw(); toast("Hidden. Restore it any time below."); break; }
      case "affShow": { const a = P.library.affirmations.find(x => x.id === rowId(el)); a.hidden = false; saveLibrary(); draw(); break; }
      case "affDel": { const id = rowId(el); if (P.armed !== id) { P.armed = id; draw(); break; } P.library.affirmations = P.library.affirmations.filter(a => a.id !== id); P.armed = null; saveLibrary(); draw(); break; }
      case "medQuick": P.medPick = { mode: P.settings.medDefault.mode, mins: +el.dataset.m, before: null }; startTimer(+el.dataset.m); break;
      case "medMode": P.medPick.mode = el.dataset.v; draw(); break;
      case "medMins": P.medPick.mins = +el.dataset.v; draw(); break;
      case "mood": {
        const v = +el.dataset.v, name = el.dataset.name;
        if (name === "ckMood" || name === "ckAfter") { captureCk(); const f = name === "ckMood" ? "mood" : "after"; sheet.data[f] = sheet.data[f] === v ? null : v; drawSheet(); }
        else if (name === "before") { P.medPick.before = P.medPick.before === v ? null : v; draw(); }
        else if (sheet) { sheet.after = sheet.after === v ? null : v; drawSheet(); }
        break;
      }
      case "timerStart": startTimer(P.medPick.mins); break;
      case "timerPause": pauseTimer(); break;
      case "timerFinish": finishTimer(false); break;
      case "timerCancel": if (P.armed !== "timer") { P.armed = "timer"; draw(); break; } P.armed = null; cancelTimer(); break;
      case "logOpen": P.logOpen = P.logOpen === el.dataset.h ? null : el.dataset.h; draw(); if (P.logOpen) { const i = $("#pdLogMins"); if (i) i.focus(); } break;
      case "startRoutine": startRoutine(el.dataset.id || rowId(el)); break;
      case "rPrev": routineStep(-1); break;
      case "rNext": routineStep(1); break;
      case "rPause": pauseRoutine(); break;
      case "rEnd": finishRoutine(); break;
      case "restOpen": openSheet({ type: "rest", reason: null, note: "" }); break;
      case "restPick": sheet.reason = el.dataset.r; sheet.note = ($("#pdRestNote") || {}).value || ""; drawSheet(); break;
      case "restSave": { const d = day(k); d.rest = { reason: sheet.reason, note: (($("#pdRestNote") || {}).value || "").trim().slice(0, 300) }; sheet = null; drawSheet(); changed(k); toast("Rest day logged. Recover well."); break; }
      case "restUndo": day(k).rest = null; changed(k); break;
      case "excuseOpen": openSheet({ type: "excuse", h: el.dataset.h }); break;
      case "excuseUndo": delete day(k).excused[el.dataset.h]; changed(k); break;
      case "excuseSave": { const r = (($("#pdExcuse") || {}).value || "").trim(); if (!r) { toast("Add a short reason"); break; } day(k).excused[sheet.h] = r.slice(0, 160); sheet = null; drawSheet(); changed(k); break; }
      case "medReflectSave": {
        const s = day(sheet.k).med.find(x => x.id === sheet.id);
        if (s) { s.after = sheet.after || null; const r = {}; for (const f of ["now", "mind", "recurring", "learned"]) { const v = ($("#pdr-" + f).value || "").trim(); if (v) r[f] = v.slice(0, 1000); } s.reflect = Object.keys(r).length ? r : null; saveDay(sheet.k); }
        closeSheet(); toast("Saved"); break;
      }
      case "mobNoteSave": { const s = day(sheet.k).mob.find(x => x.id === sheet.id); if (s) { s.note = ($("#pdMobNote").value || "").trim().slice(0, 1000); saveDay(sheet.k); } closeSheet(); toast("Saved"); break; }
      case "sheetClose": closeSheet(); break;
      case "scrim": if (e.target === el) closeSheet(); break;
      case "chDone": case "chSkip": { const c = day(k).challenge; c.status = act === "chDone" ? "done" : "skipped"; c.doneAt = Date.now(); changed(k); break; }
      case "chReopen": { const c = day(k).challenge; c.status = "open"; c.doneAt = null; changed(k); break; }
      case "chClear": day(k).challenge = null; changed(k); P.focus = "pdChallenge"; break;
      case "promToggle": { const p = findPromise(rowId(el)); if (p) setPromise(p, promiseState(p, k) === "kept" ? "open" : "kept"); break; }
      case "promBroken": { const p = findPromise(rowId(el)); if (p) setPromise(p, "broken"); break; }
      case "promExcuse": { const p = findPromise(rowId(el)); if (p) setPromise(p, "excused"); break; }
      case "promReopen": { const p = findPromise(rowId(el)); if (p) setPromise(p, "open"); break; }
      case "promDel": { const d = day(k), id = rowId(el), i = d.promises.findIndex(p => p.id === id); if (i < 0) break; const [p] = d.promises.splice(i, 1); changed(k); toast(`Removed “${p.text}”`, "Undo", () => { day(k).promises.splice(i, 0, p); changed(k); }); break; }
      case "promSlip": {
        const p = findPromise(rowId(el)); if (!p) break;
        const t = api.today(); if (t.settled) break;
        const id = rid(); t.tasks.push({ id, text: p.text, done: false }); p.slipTask = id; api.saveDay(k); changed(k);
        toast("Added to today's £10 slip"); break;
      }
      case "pastKept": case "pastBroken": { const li = el.closest("[data-k]"), p = findPromise(li.dataset.id, li.dataset.k); if (p) setPromise(p, act === "pastKept" ? "kept" : "broken", li.dataset.k); break; }
      case "rtNew": P.editRoutine = { id: "r-" + rid(), name: "My routine", items: [], isNew: true }; draw(); break;
      case "rtEdit": { const r = P.library.routines.find(x => x.id === rowId(el)); P.editRoutine = JSON.parse(JSON.stringify(r)); draw(); break; }
      case "rtAdd": P.editRoutine.items.push(exItem2(P.library.exercises[0])); draw(); break;
      case "rtRm": P.editRoutine.items.splice(+el.closest("[data-i]").dataset.i, 1); draw(); break;
      case "rtUp": { const i = +el.closest("[data-i]").dataset.i, it = P.editRoutine.items; [it[i - 1], it[i]] = [it[i], it[i - 1]]; draw(); break; }
      case "rtCancel": P.editRoutine = null; draw(); break;
      case "rtSave": {
        const r = P.editRoutine; if (!r.items.length) { toast("Add at least one exercise"); break; }
        const clean = { id: r.id, name: (r.name || "Routine").slice(0, 60), items: r.items };
        const i = P.library.routines.findIndex(x => x.id === r.id);
        if (i >= 0) P.library.routines[i] = clean; else P.library.routines.push(clean);
        P.editRoutine = null; saveLibrary(); draw(); toast("Routine saved"); break;
      }
      case "rtDel": { if (P.armed !== "rt") { P.armed = "rt"; draw(); break; } P.library.routines = P.library.routines.filter(x => x.id !== P.editRoutine.id); P.editRoutine = null; P.armed = null; saveLibrary(); draw(); break; }
      case "exNew": P.editEx = { id: "x-" + rid(), area: "full", name: "", secs: 30, reps: 0, how: "", video: "", isNew: true }; draw(); break;
      case "exEdit": P.editEx = { ...P.library.exercises.find(x => x.id === rowId(el)) }; draw(); break;
      case "exCancel": P.editEx = null; draw(); break;
      case "stDel": { const id = rowId(el); if (P.armed !== id) { P.armed = id; draw(); break; } P.library.statements = P.library.statements.filter(s => s.id !== id); P.armed = null; saveLibrary(); draw(); break; }
      case "ckNew": { const n = new Date(), slot = `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`; openSheet({ type: "ck", id: `${k}_m${slot.replace(":", "")}${rid().slice(0, 3)}`, kind: "manual", slot, date: k, at: Date.now(), data: {} }); break; }
      case "ckOpen": { const id = rowId(el), c = P.checkins[id]; openSheet({ type: "ck", id, kind: el.dataset.kind, slot: el.dataset.slot, date: k, at: +el.dataset.at, data: c ? JSON.parse(JSON.stringify(c)) : {} }); break; }
      case "ckEmo": { captureCk(); const e2 = el.dataset.v, l = sheet.data.emotions ||= []; const i = l.indexOf(e2); if (i >= 0) l.splice(i, 1); else l.push(e2); drawSheet(); break; }
      case "ckMode": captureCk(); sheet.data.thoughtMode = el.dataset.v; drawSheet(); break;
      case "ckSave": saveCk(); break;
      case "copyUid": (navigator.clipboard ? navigator.clipboard.writeText(S.uid) : Promise.reject()).then(() => toast("User ID copied"), () => toast("Select the ID and copy it")); break;
      case "revoke": P.settings.email.revokedBefore = Date.now(); saveSettings(); toast("All links in earlier emails are revoked"); break;
      case "exportJson": exportJson(); break;
      case "exportCsv": exportCsv(); break;
      case "wipe": if (P.armed !== "wipe") { P.armed = "wipe"; draw(); break; } wipe(); break;
    }
  });
  const exItem2 = e => ({ ex: e.id, secs: e.secs, reps: e.reps });

  document.addEventListener("submit", e => {
    const f = e.target.closest("[data-pdform]"); if (!f || !f.closest("#view-grow")) return;
    e.preventDefault();
    const k = todayK(), kind = f.dataset.pdform;
    if (kind === "log") {
      const mins = clampInt($("#pdLogMins", f).value, 1, 600, 0), dk = $("#pdLogDay", f).value, h = f.dataset.h;
      if (!mins) { toast("Enter the minutes"); return; }
      const late = dk < k, d = day(dk);
      if (h === "meditation") d.med.push({ id: rid(), mode: $("#pdLogMode", f).value, mins, secs: mins * 60, at: Date.now(), source: "manual", late, before: null, after: null, reflect: null });
      else d.mob.push({ id: rid(), routine: null, name: "Logged", mins, secs: mins * 60, at: Date.now(), source: "manual", late, note: "" });
      P.logOpen = null; changed(dk);
      toast(`${mins} min of ${h} logged${late ? ` for ${fmtDay(dk)} (late)` : ""}`);
    }
    if (kind === "promise" || kind === "house") {
      const inp = kind === "promise" ? $("#pdPromise") : $("#pdHouse"), text = inp.value.trim().slice(0, 200);
      if (!text) return;
      day(k).promises.push({ id: rid(), text, kind: kind === "house" ? "house" : $("#pdPromiseKind").value, status: "open", at: Date.now(), doneAt: null });
      inp.value = ""; P.focus = inp.id; changed(k);
      if (kind === "house") toast("Added to today's promises");
    }
    if (kind === "challenge") {
      const text = $("#pdChallenge").value.trim().slice(0, 200); if (!text) return;
      day(k).challenge = { text, status: "open", at: Date.now(), doneAt: null, grew: "" }; changed(k);
    }
    if (kind === "affAdd") {
      const text = $("#pdAffNew").value.trim().slice(0, 300); if (!text) return;
      P.library.affirmations.push({ id: "a-" + rid(), text, alt: "", useAlt: false, original: false, hidden: false, written: k });
      saveLibrary(); P.focus = "pdAffNew"; draw();
    }
    if (kind === "stmt") {
      const text = $("#pdStmt").value.trim().slice(0, 200); if (!text) return;
      P.library.statements.push({ id: "s-" + rid(), text, behaviours: "", habits: [] }); saveLibrary(); P.focus = "pdStmt"; draw();
    }
    if (kind === "ex") {
      const ex = P.editEx, name = $("#pdExName").value.trim().slice(0, 80);
      if (!name) return;
      const video = $("#pdExVideo").value.trim();
      Object.assign(ex, { name, area: $("#pdExArea").value, secs: clampInt($("#pdExSecs").value, 0, 900, 0), reps: clampInt($("#pdExReps").value, 0, 200, 0), how: $("#pdExHow").value.trim().slice(0, 600), video: /^https:\/\//i.test(video) ? video.slice(0, 300) : "" });
      if (!ex.secs && !ex.reps) ex.secs = 30;
      const clean = { id: ex.id, area: ex.area, name: ex.name, secs: ex.secs, reps: ex.reps, how: ex.how, video: ex.video };
      const i = P.library.exercises.findIndex(x => x.id === ex.id);
      if (i >= 0) P.library.exercises[i] = clean; else P.library.exercises.push(clean);
      P.editEx = null; saveLibrary(); draw(); toast("Exercise saved");
    }
  });

  document.addEventListener("change", e => {
    const el = e.target.closest("[data-pdf]"); if (!el || !el.closest("#view-grow")) return;
    const f = el.dataset.pdf, k = todayK(), s = P.settings, v = el.type === "checkbox" ? el.checked : el.value;
    switch (f) {
      case "affText": { const a = P.library.affirmations.find(x => x.id === rowId(el)), t = String(v).trim().slice(0, 300); if (t) { a.text = t; a.edited = Date.now(); saveLibrary(); } else el.value = a.text; break; }
      case "affAlt": { const a = P.library.affirmations.find(x => x.id === rowId(el)); a.alt = String(v).trim().slice(0, 300); if (!a.alt) a.useAlt = false; saveLibrary(); break; }
      case "affUseAlt": { const a = P.library.affirmations.find(x => x.id === rowId(el)); a.useAlt = !!v && !!a.alt; saveLibrary(); break; }
      case "medCustom": { const m = clampInt(v, 1, 180, 0); if (m) { P.medPick.mins = m; draw(); } break; }
      case "bells": s.medDefault.bells = !!v; saveSettings(); break;
      case "stiff": day(k).stiff = String(v).slice(0, 600); saveDay(k); break;
      case "chGrew": { const c = day(k).challenge; if (c) { c.grew = String(v).slice(0, 600); saveDay(k); } break; }
      case "week": { const wk = isoWeek(k).key, w = P.weeks[wk] ||= { week: wk, mobility: {} }; w.mobility ||= {}; w.mobility[el.dataset.f] = String(v).slice(0, 600); w.at = Date.now(); saveWeek(wk); break; }
      case "reflect": { const d = day(k), n = el.dataset.n, r = d.reflect[n] ||= { answers: {} }; r.answers[el.dataset.q] = String(v).slice(0, 1000); r.at = Date.now(); saveDay(k); P.deferRender = true; break; }
      case "pnote": P.library.notes[el.dataset.n] = String(v).slice(0, 2000); saveLibrary(); break;
      case "identity": P.library.identity[el.dataset.f] = String(v).slice(0, 3000); saveLibrary(); break;
      case "stText": { const st = P.library.statements.find(x => x.id === rowId(el)); st.text = String(v).trim().slice(0, 200) || st.text; saveLibrary(); break; }
      case "stBeh": { const st = P.library.statements.find(x => x.id === rowId(el)); st.behaviours = String(v).slice(0, 1000); saveLibrary(); break; }
      case "stHabit": { const st = P.library.statements.find(x => x.id === rowId(el)), h = el.dataset.h; st.habits = (st.habits || []).filter(x => x !== h); if (v) st.habits.push(h); saveLibrary(); break; }
      case "rtName": P.editRoutine.name = String(v).slice(0, 60); break;
      case "rtEx": case "rtSecs": case "rtReps": {
        const it = P.editRoutine.items[+el.closest("[data-i]").dataset.i];
        if (f === "rtEx") { const ex = exById(v); Object.assign(it, { ex: v, secs: ex.secs, reps: ex.reps }); }
        if (f === "rtSecs") it.secs = clampInt(v, 0, 900, 0);
        if (f === "rtReps") it.reps = clampInt(v, 0, 200, 0);
        draw(); break;
      }
      case "bet": setBet(el.dataset.h, !!v); return;
      case "target": { const t = s[el.dataset.h]; t[el.dataset.f] = clampInt(v, 1, 240, t[el.dataset.f]); saveSettings(); syncSlip(); break; }
      case "pause": {
        s.pause[el.dataset.f] = String(v).slice(0, 160);
        if (el.dataset.f === "mode" && v && !s.pause.from) s.pause.from = k;
        if (s.pause.to && s.pause.from && s.pause.to < s.pause.from) s.pause.to = s.pause.from;
        saveSettings(); syncSlip(); draw(); return;
      }
      case "sched": {
        const fld = el.dataset.f;
        if (fld === "interval" || fld === "weeklyDay") s[fld] = +v;
        else if (fld === "tz") s.tz = String(v);
        else if (/^\d{2}:\d{2}$/.test(v)) s[fld] = v;
        saveSettings(); break;
      }
      case "privacy": s.privacy = !!v; saveSettings(); break;
      case "email": s.email[el.dataset.f] = !!v; saveSettings(); syncSlip(); draw(); return;
      case "ckRate": s.ckRate = clampInt(v, 25, 100, s.ckRate); saveSettings(); syncSlip(); break;
      case "grace": s.grace = clampInt(v, 0, 240, s.grace); saveSettings(); syncSlip(); break;
      case "dayT": {
        const dd = el.dataset.d, o = { ...(s.days[dd] || {}) };
        if (el.dataset.f === "off") o.off = !!v; else if (/^\d{2}:\d{2}$/.test(v)) o[el.dataset.f] = v; else delete o[el.dataset.f];
        if (!o.off) delete o.off;
        if (Object.keys(o).length) s.days[dd] = o; else delete s.days[dd];
        saveSettings(); draw(); return;
      }
    }
  });
  document.addEventListener("focusout", e => {
    if (!P.deferRender || !e.target.closest || !e.target.closest("#view-grow")) return;
    setTimeout(() => draw(true), 0);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet) closeSheet(); });

  /* ---------- load + live sync ---------- */
  async function load(uid) {
    P.uid = uid;
    P.refs = {
      settings: api.docRef(`users/${uid}/pd/settings`), library: api.docRef(`users/${uid}/pd/library`),
      days: api.colRef(`users/${uid}/pdDays`), weeks: api.colRef(`users/${uid}/pdWeeks`),
      checkins: api.colRef(`users/${uid}/checkins`), inbox: api.colRef(`users/${uid}/pdInbox`), status: api.docRef(`users/${uid}/pd/emailStatus`)
    };
    try {
      const [s, l, ds, ws] = await Promise.all([P.refs.settings.get(), P.refs.library.get(), P.refs.days.orderBy("date", "desc").limit(400).get(), P.refs.weeks.orderBy("week", "desc").limit(60).get()]);
      P.settings = normSettings(s.exists ? s.data() : null);
      P.library = normLibrary(l.exists ? l.data() : null);
      for (const x of ds.docs) P.days[x.id] = normDay(x.id, x.data());
      for (const x of ws.docs) P.weeks[x.id] = x.data();
      if (!s.exists) saveSettings();
      if (!l.exists) saveLibrary();
    } catch (e) {
      P.error = (e && e.code) || "unavailable";
      return;
    }
    P.loaded = true;
    // Email data is separate so Grow still works if the newer rules haven't been published yet.
    try {
      const [cs, ib, es] = await Promise.all([P.refs.checkins.orderBy("date", "desc").limit(500).get(), P.refs.inbox.get(), P.refs.status.get()]);
      for (const x of cs.docs) P.checkins[x.id] = { id: x.id, ...x.data() };
      P.emailStatus = es.exists ? es.data() : null;
      applyInbox(ib.docs.map(x => ({ id: x.id, ...x.data() })));
      P.refs.checkins.orderBy("date", "desc").limit(500).onSnapshot(snap => {
        let dirty = false;
        for (const c of snap.docChanges()) {
          if (api.busy(P.refs.checkins.doc(c.doc.id).path)) continue;
          if (c.type === "removed") delete P.checkins[c.doc.id]; else P.checkins[c.doc.id] = { id: c.doc.id, ...c.doc.data() };
          dirty = true;
        }
        if (dirty) { syncSlip(); if (!sheet) draw(true); }
      }, () => {});
      P.refs.inbox.onSnapshot(snap => {
        const items = snap.docChanges().filter(c => c.type !== "removed").map(c => ({ id: c.doc.id, ...c.doc.data() }));
        if (items.length) applyInbox(items);
      }, () => {});
      P.refs.status.onSnapshot(snap => { if (snap.exists) { P.emailStatus = snap.data(); if (!sheet) draw(true); } }, () => {});
    } catch (e) { P.emailError = (e && e.code) || "unavailable"; }
    onSettled();
    const live = (ref, apply) => ref.onSnapshot(snap => {
      if (api.busy(ref.path) || !snap.exists) return;
      const before = JSON.stringify(ref === P.refs.settings ? P.settings : P.library);
      apply(snap.data());
      if (JSON.stringify(ref === P.refs.settings ? P.settings : P.library) === before) return;
      syncSlip(); if (!sheet) draw(true);
    }, () => {});
    live(P.refs.settings, d => { P.settings = normSettings(d); });
    live(P.refs.library, d => { P.library = normLibrary(d); });
    P.refs.days.orderBy("date", "desc").limit(400).onSnapshot(snap => {
      let dirty = false;
      for (const c of snap.docChanges()) {
        const id = c.doc.id;
        if (api.busy(P.refs.days.doc(id).path)) continue;
        if (c.type === "removed") { delete P.days[id]; dirty = true; continue; }
        const nd = normDay(id, c.doc.data());
        if (P.days[id] && JSON.stringify(P.days[id]) === JSON.stringify(nd)) continue;
        P.days[id] = nd; dirty = true;
      }
      if (dirty) { syncSlip(); if (!sheet) draw(true); }
    }, () => {});
  }

  // A managed habit task on the slip was tapped: open the matching place in Grow.
  function openFromSlip(h) { P.sub = h === "affirmations" ? "affirmations" : h === "meditation" ? "meditate" : "mobility"; api.setTab("grow"); }
  function excuse(h) { P.sub = "today"; api.setTab("grow"); openSheet({ type: "excuse", h }); }

  return { load, render: draw, syncSlip, onSettled, holdSettle, openFromSlip, excuse, get loaded() { return P.loaded; } };
}
