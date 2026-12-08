// Email-first check-ins for 10 Pound Bet: pure logic shared by Google Apps Script (gas.js) and the Node tests.
// No Apps Script or browser APIs in here.
var CORE = (function () {
  "use strict";

  var EMOTIONS = ["Happiness", "Gratitude", "Love", "Peace", "Excitement", "Confidence", "Hope", "Contentment", "Curiosity",
    "Sadness", "Anger", "Fear", "Anxiety", "Frustration", "Jealousy", "Loneliness", "Disappointment", "Stress", "Boredom",
    "Tiredness", "Neutrality", "Mixed emotions", "Not sure"];
  var EMOTION_WORDS = {
    happy: "Happiness", joy: "Happiness", joyful: "Happiness", grateful: "Gratitude", thankful: "Gratitude", loving: "Love", loved: "Love",
    calm: "Peace", peaceful: "Peace", relaxed: "Peace", excited: "Excitement", confident: "Confidence", hopeful: "Hope", optimistic: "Hope",
    content: "Contentment", satisfied: "Contentment", curious: "Curiosity", interested: "Curiosity", sad: "Sadness", down: "Sadness", low: "Sadness",
    angry: "Anger", irritated: "Anger", annoyed: "Anger", afraid: "Fear", scared: "Fear", anxious: "Anxiety", worried: "Anxiety", nervous: "Anxiety",
    frustrated: "Frustration", jealous: "Jealousy", envious: "Jealousy", lonely: "Loneliness", alone: "Loneliness", disappointed: "Disappointment",
    stressed: "Stress", overwhelmed: "Stress", bored: "Boredom", tired: "Tiredness", exhausted: "Tiredness", sleepy: "Tiredness",
    neutral: "Neutrality", ok: "Neutrality", okay: "Neutrality", fine: "Neutrality", mixed: "Mixed emotions", unsure: "Not sure", "not sure": "Not sure"
  };

  var CHECKIN_QS = [
    ["mood", "Mood", "How am I feeling right now? (1–5)"],
    ["emotions", "Emotions", "What emotions am I experiencing?"],
    ["thought", "Thoughts", "What thoughts are occupying my mind?"],
    ["doing", "Doing", "What am I currently doing?"],
    ["trigger", "Trigger", "What triggered these thoughts or emotions?"],
    ["helping", "Helping", "Is my current thinking helping me?"],
    ["reframe", "Reframe", "What is a more constructive or empowering perspective?"],
    ["appreciate", "Appreciate", "What can I appreciate about this moment?"],
    ["action", "Positive action", "What small positive action can I take?"],
    ["after", "Mood afterwards", "How do I feel after completing this exercise? (1–5)"]
  ];
  var MORNING_QS = [
    ["feel", "Feel", "How do I want to feel today?"],
    ["grateful", "Grateful", "What am I grateful for this morning?"],
    ["forward", "Looking forward", "What am I looking forward to?"],
    ["promise", "Promise", "What is the most important promise I am making to myself today?"],
    ["hard", "Hard thing", "What difficult but meaningful thing will I do today?"],
    ["become", "Become", "What would the person I want to become do today?"]
  ];
  var EVENING_QS = [
    ["grateful3", "Grateful", "What three things am I grateful for today?"],
    ["well", "Went well", "What went well today?"],
    ["learned", "Learned", "What did I learn about myself?"],
    ["negative", "Recurring thought", "What negative thought kept recurring?"],
    ["difficult", "Difficult emotions", "How did I respond to difficult emotions?"],
    ["kept", "Promises kept", "Did I keep the promises I made to myself?"],
    ["hard", "Hard thing", "What hard thing did I intentionally do?"],
    ["identity", "Became", "Did my actions reflect the person I want to become?"],
    ["contributed", "Contributed", "How did I contribute to something bigger than myself?"],
    ["forward", "Tomorrow", "What am I looking forward to tomorrow?"],
    ["commitment", "Commitment", "What is my most important commitment for tomorrow?"]
  ];
  var REFRAME_QS = [
    ["fact", "Is this thought a fact or an interpretation?"],
    ["other", "Is there another way of looking at this situation?"],
    ["control", "What is within my control?"],
    ["friend", "What would I tell a friend experiencing the same thing?"],
    ["helpful", "What thought would help me respond more constructively?"]
  ];
  // Kept in step with PRINCIPLES in pd.js (titles, mottos, challenges).
  var PRINCIPLES = [
    ["Keep promises to yourself", "Confidence comes from keeping my word.", ["Make one small, specific promise to yourself before 10:00, and keep it.", "Cut today's list to what you can realistically finish, then finish all of it.", "Write tomorrow's single most important commitment tonight, and make it realistic."]],
    ["Get my house in order", "Stability close to home before bigger problems.", ["Spend 10 minutes putting one area of your space in order.", "Handle one piece of admin you've been postponing: a bill, a form, an email.", "Message one person who matters to you and ask how they're really doing."]],
    ["Be a student of yourself", "Make the unconscious conscious.", ["Notice one strong reaction today and write down what triggered it.", "Name one thing you've been avoiding, and the honest reason why.", "Write down what actually moved you to act today, not what should have."]],
    ["Standards over feelings", "STANDARDS OVER FEELINGS.", ["Do one planned task at the planned time, however you feel about it.", "When you hear 'I don't feel like it', start for five minutes, then decide.", "Pick one standard for one habit and hold it today, without negotiating."]],
    ["Do hard things intentionally", "Hard things reveal who I am.", ["Choose one hard but meaningful thing and do it before lunch.", "Have the conversation you've been postponing, calmly and constructively.", "Spend 45 focused minutes on the task you've been putting off, phone in another room."]],
    ["Build identity over achievement", "Achievements are outcomes, not my worth.", ["Pick one identity statement and do one action today that proves it.", "Notice one outcome you're tying your worth to; write who you are regardless.", "Before each decision today, ask what the person you're becoming would do."]],
    ["Have something bigger than yourself", "Leave things better than I found them.", ["Do one genuinely helpful thing for someone without being asked.", "Spend 20 minutes on something that serves your long-term purpose.", "Leave one shared place better than you found it."]]
  ];
  var VISUALISATIONS = [
    "Close your eyes for one minute. Picture the hardest moment of today going well: you stay calm, speak clearly and follow through.",
    "Picture yourself this evening, looking back on a day where you kept your word to yourself. Notice how that feels in your body.",
    "See yourself walking into today's most important task: relaxed shoulders, steady breath, fully present.",
    "Imagine meeting the person you want to become. Notice how they carry themselves today, and borrow one thing from them.",
    "Picture one conversation today going well: you listen, you're honest, and you're kind.",
    "Picture your body moving freely after today's mobility work, loose and strong.",
    "Imagine a small act of yours making someone's day better. See their face."
  ];

  /* ---------- dates & time ---------- */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toMin(hhmm) { var p = String(hhmm || "").split(":"); var h = +p[0], m = +(p[1] || 0); return isFinite(h) && isFinite(m) ? h * 60 + m : NaN; }
  function fmtMin(m) { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); }
  function parseKey(k) { var p = k.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
  function shiftKey(k, n) { var d = new Date(parseKey(k) + n * 864e5); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function weekday(k) { return new Date(parseKey(k)).getUTCDay(); } // 0 = Sunday
  function principleNo(k) { return (weekday(k) + 6) % 7 + 1; }
  function isoWeekNo(k) {
    var t = new Date(parseKey(k)), day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    var y = t.getUTCFullYear(); return Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  }
  function principleFor(k) {
    var n = principleNo(k), p = PRINCIPLES[n - 1];
    return { n: n, title: p[0], motto: p[1], challenge: p[2][isoWeekNo(k) % p[2].length] };
  }
  function dateLabel(k) {
    var d = new Date(parseKey(k));
    return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d.getUTCDay()] + " " + d.getUTCDate() + " " +
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getUTCMonth()];
  }

  /* ---------- schedule ---------- */
  // Wake/bed for a date, honouring per-weekday overrides: settings.days = { "0": {wake, bed, off}, … } (0 = Sunday).
  function dayPlan(settings, k) {
    var o = (settings.days || {})[String(weekday(k))] || {};
    var wake = toMin(o.wake || settings.wake || "07:00"), bed = toMin(o.bed || settings.bed || "23:00");
    if (bed <= wake) bed += 1440; // bedtime after midnight belongs to the same logical day
    return { wake: wake, bed: bed, off: !!o.off };
  }
  // Slots for one logical day, minutes from that day's local midnight (may exceed 1440 for late bedtimes).
  // The morning email is the first check-in and the evening email is the last, so no separate emails for those.
  function schedule(settings, k) {
    var p = dayPlan(settings, k);
    if (p.off) return [];
    var step = Math.max(60, Math.min(360, +settings.interval || 120)), out = [];
    out.push({ min: p.wake, slot: fmtMin(p.wake), kind: "morning" });
    for (var m = p.wake + step; m <= p.bed - 30; m += step) out.push({ min: m, slot: fmtMin(m), kind: "checkin" });
    out.push({ min: p.bed, slot: fmtMin(p.bed), kind: "evening" });
    return out.map(function (s) { s.id = k + "_" + s.slot.replace(":", ""); s.date = k; return s; });
  }
  function pausedOn(settings, k) {
    var p = settings.pause || {};
    return !!(p.mode && p.from && k >= p.from && (!p.to || k <= p.to));
  }
  // Slots that should be sent now: due within the last `windowMin` minutes (missed ones after an outage are skipped, not sent late).
  function dueSlots(settings, todayKey, nowMin, windowMin) {
    windowMin = windowMin || 60;
    var out = [];
    [[shiftKey(todayKey, -1), nowMin + 1440], [todayKey, nowMin]].forEach(function (pair) {
      var k = pair[0], rel = pair[1];
      if (pausedOn(settings, k)) return;
      schedule(settings, k).forEach(function (s) { if (s.min <= rel && rel < s.min + windowMin) out.push(s); });
    });
    return out;
  }
  function nextSlot(settings, todayKey, nowMin) {
    for (var i = 0; i < 3; i++) {
      var k = shiftKey(todayKey, i), rel = nowMin - i * 1440;
      if (pausedOn(settings, k)) continue;
      var s = schedule(settings, k).filter(function (x) { return x.min > rel; })[0];
      if (s) return s;
    }
    return null;
  }

  /* ---------- reply parsing ---------- */
  // Remove quoted history, forwarded headers and signatures so only what was just typed is parsed.
  function stripQuoted(text) {
    var t = String(text || "").replace(/\r\n?/g, "\n");
    var cuts = [
      /\n[^\n]*\bOn\b[^\n]*(\n[^\n]*)?\bwrote:\s*\n/i,                 // Gmail / Apple Mail, English
      /\n[^\n]*\bAm\b[^\n]*(\n[^\n]*)?\bschrieb[^\n]*:\s*\n/i,          // German
      /\n-{2,}\s*(Original Message|Ursprüngliche Nachricht)\s*-{2,}/i,
      /\n_{5,}\s*\n/,                                                   // Outlook separator
      /\n(From|Von):\s[^\n]+\n(Sent|Gesendet|Date|Datum):/i,
      /\n-- ?\n/,                                                        // signature delimiter
      /\n(Sent from my|Von meinem) [^\n]+/i
    ];
    t = "\n" + t;
    cuts.forEach(function (re) { var m = t.match(re); if (m) t = t.slice(0, m.index); });
    return t.split("\n").filter(function (l) { return !/^\s*>/.test(l); }).join("\n").trim();
  }

  var HABIT_KEYS = { affirmations: "aff", affirmation: "aff", meditation: "med", meditated: "med", meditate: "med", mobility: "mob", stretching: "mob", stretch: "mob", flexibility: "mob" };
  var ALIASES = {
    mood: "mood", "mood now": "mood", feeling: "mood",
    emotions: "emotions", emotion: "emotions", feelings: "emotions",
    thoughts: "thought", thought: "thought",
    doing: "doing", activity: "doing", "currently doing": "doing",
    trigger: "trigger", triggers: "trigger", triggered: "trigger",
    helping: "helping", helpful: "helping", "is it helping": "helping",
    reframe: "reframe", perspective: "reframe", reframed: "reframe",
    appreciate: "appreciate", appreciation: "appreciate",
    "positive action": "action", action: "action", "small action": "action",
    "mood afterwards": "after", "mood after": "after", after: "after", afterwards: "after"
  };
  function labelMap(kind) {
    var map = {}, own = kind === "morning" ? MORNING_QS : kind === "evening" ? EVENING_QS : [];
    Object.keys(ALIASES).forEach(function (a) { map[a] = ALIASES[a]; });
    own.forEach(function (q) { map[q[1].toLowerCase()] = q[0]; map[q[0].toLowerCase()] = q[0]; });
    if (kind === "morning") { map["looking forward to"] = "forward"; map["difficult thing"] = "hard"; map["intention"] = "feel"; }
    if (kind === "evening") { map["grateful for"] = "grateful3"; map["tomorrow's commitment"] = "commitment"; map["went well today"] = "well"; }
    REFRAME_QS.forEach(function (q) { map["reframe " + q[0]] = "rf_" + q[0]; });
    return map;
  }
  function numberedKeys(kind) { return (kind === "morning" ? MORNING_QS : kind === "evening" ? EVENING_QS : CHECKIN_QS).map(function (q) { return q[0]; }); }

  function parseMood(v) { var m = String(v).match(/^\s*([1-5])(\s*\/\s*5)?\b/); return m ? +m[1] : null; }
  function parseMinutes(v) {
    var s = String(v).toLowerCase().trim();
    var h = s.match(/(\d+(?:[.,]\d+)?)\s*(h|hr|hrs|hour|hours|std|stunde|stunden)\b/), m = s.match(/(\d+)\s*(m|min|mins|minute|minutes|minuten)?\b/);
    if (h) return Math.round(parseFloat(h[1].replace(",", ".")) * 60);
    if (m) return +m[1];
    if (/^(done|yes|y|ja|erledigt|✓|✔|x)$/.test(s)) return "done";
    if (/^(no|nein|skip|skipped|not today|-)$/.test(s)) return 0;
    return null;
  }
  function isYes(v) { return /^(done|yes|y|ja|erledigt|read|✓|✔|x|true|aloud)\b/i.test(String(v).trim()); }
  function parseEmotions(v) {
    var parts = String(v).split(/\s*(?:,|;|\/|\band\b|\bund\b|&|\+)\s*/i).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = [], custom = [];
    parts.forEach(function (p) {
      var low = p.toLowerCase().replace(/[.!]+$/, "");
      var canon = EMOTIONS.filter(function (e) { return e.toLowerCase() === low; })[0] || EMOTION_WORDS[low];
      if (canon) { if (out.indexOf(canon) < 0) out.push(canon); }
      else if (low.length <= 40) custom.push(p.charAt(0).toUpperCase() + p.slice(1).replace(/[.!]+$/, ""));
    });
    return { emotions: out, custom: custom };
  }

  // Parse a reply body into { fields, habits, errors, unknown }. Fields only contain what the reply actually answered,
  // so later partial replies never wipe earlier answers.
  function parseReply(body, kind) {
    var text = stripQuoted(body), map = labelMap(kind), order = numberedKeys(kind);
    var raw = {}, unknown = [], current = null;
    text.split("\n").forEach(function (line) {
      var m = line.match(/^\s*([A-Za-zÄÖÜäöüß' ]{2,32}?)\s*[:：=]\s*(.*)$/), n = line.match(/^\s*(\d{1,2})\s*[.):]\s*(.*)$/);
      var label = m && m[1].trim().toLowerCase();
      if (m && (map[label] || HABIT_KEYS[label])) { current = map[label] || "habit:" + HABIT_KEYS[label]; raw[current] = m[2].trim(); return; }
      if (n && order[+n[1] - 1] && !(m && map[label])) { current = order[+n[1] - 1]; raw[current] = n[2].trim(); return; }
      if (m && m[2].trim()) { unknown.push(m[1].trim()); current = null; return; }
      if (current && line.trim()) raw[current] = (raw[current] ? raw[current] + "\n" : "") + line.trim();
    });
    var fields = {}, habits = {}, errors = [];
    Object.keys(raw).forEach(function (k) {
      var v = raw[k].trim(); if (!v) return;
      if (k.indexOf("habit:") === 0) {
        var h = k.slice(6);
        if (h === "aff") { if (isYes(v)) habits.aff = true; else errors.push("Affirmations: reply “done” once you've read them."); }
        else { var mins = parseMinutes(v); if (mins === null || (mins !== "done" && (mins < 0 || mins > 600))) errors.push((h === "med" ? "Meditation" : "Mobility") + ": couldn't read “" + v.slice(0, 40) + "”. Use minutes, e.g. 10."); else if (mins) habits[h] = mins; }
        return;
      }
      if (k === "mood" || k === "after") { var mood = parseMood(v); if (mood) fields[k] = mood; else errors.push((k === "mood" ? "Mood" : "Mood afterwards") + " must be a number from 1 to 5."); return; }
      if (k === "emotions") { var e = parseEmotions(v); fields.emotions = e.emotions; if (e.custom.length) fields.customEmotions = e.custom; return; }
      if (k === "thought") {
        if (/^(none|nothing|-|n\/a|no notable thought|nichts)$/i.test(v)) { fields.thoughtMode = "none"; fields.thought = ""; }
        else if (/^(skip|private|prefer not( to say)?|decline|pass)$/i.test(v)) { fields.thoughtMode = "declined"; fields.thought = ""; }
        else { fields.thoughtMode = "recorded"; fields.thought = v.slice(0, 2000); }
        return;
      }
      if (k.indexOf("rf_") === 0) { (fields.reframePrompts = fields.reframePrompts || {})[k.slice(3)] = v.slice(0, 1000); return; }
      fields[k] = v.slice(0, 2000);
    });
    return { fields: fields, habits: habits, errors: errors, unknown: unknown, empty: !Object.keys(fields).length && !Object.keys(habits).length };
  }

  /* ---------- form validation (web fallback and in-app) ---------- */
  function cleanForm(kind, data) {
    data = data || {};
    var out = {}, errors = [], keys = numberedKeys(kind).concat(kind === "checkin" ? [] : ["mood", "emotions", "thought", "after"]);
    keys.concat(["doing", "trigger", "helping", "reframe", "appreciate", "action"]).forEach(function (k) {
      if (data[k] == null || data[k] === "") return;
      if (k === "mood" || k === "after") { var n = +data[k]; if (n >= 1 && n <= 5 && Math.round(n) === n) out[k] = n; else errors.push("Mood must be 1–5."); return; }
      if (k === "emotions") { out.emotions = (Array.isArray(data.emotions) ? data.emotions : [data.emotions]).filter(function (e) { return EMOTIONS.indexOf(e) >= 0; }); return; }
      out[k] = String(data[k]).slice(0, 2000);
    });
    if (data.customEmotions) out.customEmotions = String(data.customEmotions).split(",").map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, 10);
    if (data.thoughtMode && ["recorded", "none", "declined"].indexOf(data.thoughtMode) >= 0) { out.thoughtMode = data.thoughtMode; if (data.thoughtMode !== "recorded") out.thought = ""; }
    else if (out.thought) out.thoughtMode = "recorded";
    if (data.reframePrompts && typeof data.reframePrompts === "object") {
      var rp = {}; REFRAME_QS.forEach(function (q) { if (data.reframePrompts[q[0]]) rp[q[0]] = String(data.reframePrompts[q[0]]).slice(0, 1000); });
      if (Object.keys(rp).length) out.reframePrompts = rp;
    }
    var habits = {};
    if (data.aff === true || data.aff === "on") habits.aff = true;
    ["med", "mob"].forEach(function (h) { var m = +data[h]; if (m > 0 && m <= 600) habits[h] = Math.round(m); });
    return { fields: out, habits: habits, errors: errors };
  }
  // Has the scheduled check-in been answered (quick mode needs mood, emotions and a thought decision)?
  function isAnswered(c) {
    if (!c) return false;
    if (c.kind === "morning") return !!(c.mood || c.feel || c.promise || c.grateful);
    if (c.kind === "evening") return !!(c.mood || c.grateful3 || c.well || c.commitment || c.kept);
    return !!c.mood;
  }
  function statusFor(c, nowMs, graceMin) {
    if (c.status === "excused") return "excused";
    if (isAnswered(c)) return c.submittedAt && c.scheduledAt && c.submittedAt > c.scheduledAt + graceMin * 60000 ? "late" : "done";
    if (nowMs < c.scheduledAt) return "upcoming";
    return nowMs <= c.scheduledAt + graceMin * 60000 ? "pending" : "missed";
  }

  /* ---------- emails ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var ST = {
    wrap: "font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;color:#141C27;font-size:15px;line-height:1.5",
    h: "font-size:20px;margin:22px 0 8px", k: "font:600 11px/1.4 Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:#5E6878;margin:20px 0 6px",
    box: "background:#EEF0F2;border-radius:10px;padding:12px 14px;margin:8px 0", btn: "display:inline-block;background:#D45F27;color:#fff;text-decoration:none;font-weight:600;padding:11px 18px;border-radius:10px",
    pre: "font:13px/1.6 Menlo,Consolas,monospace;background:#EEF0F2;border-radius:10px;padding:12px 14px;white-space:pre-wrap", muted: "color:#5E6878;font-size:13px"
  };
  function replyBlock(qs) { return qs.map(function (q) { return q[1] + ": "; }).join("\n"); }
  function linkPart(ctx, label) {
    if (!ctx.link) return { text: "", html: "" };
    return { text: "\n" + label + ": " + ctx.link + "\n", html: '<p style="margin:18px 0"><a style="' + ST.btn + '" href="' + esc(ctx.link) + '">' + esc(label) + "</a></p>" };
  }
  function footer(ctx) {
    var open = (ctx.openEarlier || []).filter(function (o) { return o.link; });
    var t = open.length ? "\nStill open today: " + open.map(function (o) { return o.slot + " " + o.link; }).join("  ") + "\n" : "";
    var h = open.length ? '<p style="' + ST.muted + '">Still open today: ' + open.map(function (o) { return '<a href="' + esc(o.link) + '">' + esc(o.slot) + "</a>"; }).join(" · ") + "</p>" : "";
    var note = "Replies stay in your Gmail as well as the app. Turn on privacy mode in Grow → Settings to get reminders only.";
    return { text: t + "\n— 10 Pound Bet · Grow\n" + note + "\n", html: h + '<p style="' + ST.muted + ';margin-top:24px">— 10 Pound Bet · Grow<br>' + esc(note) + "</p>" };
  }
  function privacyEmail(ctx, subject, intro) {
    var url = ctx.appLink || "";
    return { subject: subject, text: intro + "\n\nAnswer in the app: " + url + "\n", html: '<div style="' + ST.wrap + '"><p>' + esc(intro) + '</p><p><a style="' + ST.btn + '" href="' + esc(url) + '">Open Grow</a></p></div>' };
  }

  function morningEmail(ctx) {
    var subject = "Good morning — Build the person you want to become.";
    if (ctx.privacy) return privacyEmail(ctx, subject, "Your morning routine is ready: affirmations, today's principle and your first check-in.");
    var p = ctx.principle, aff = ctx.affirmations || [], vis = VISUALISATIONS[parseKey(ctx.date) / 864e5 % VISUALISATIONS.length];
    var quick = CHECKIN_QS.slice(0, 3);
    var commit = (ctx.commitments || []);
    var lp = linkPart(ctx, "Answer in one tap"), f = footer(ctx);
    var text = [
      dateLabel(ctx.date), "",
      "AFFIRMATIONS: read them slowly, out loud.",
      aff.map(function (a, i) { return (i + 1) + ". " + a.text + (a.focus ? "   ← today's focus" : ""); }).join("\n"), "",
      "TODAY'S NON-NEGOTIABLE (" + p.n + " of 7): " + p.title.toUpperCase(),
      p.motto, "Challenge: " + p.challenge, "",
      "MEDITATION: " + ctx.med.min + " min minimum (" + ctx.med.std + " standard)",
      "MOBILITY: " + ctx.mob.min + " min minimum (" + ctx.mob.std + " standard)", "",
      commit.length ? "TODAY'S COMMITMENTS\n" + commit.map(function (c) { return "- " + c; }).join("\n") + "\n" : "",
      "VISUALISE (1 minute): " + vis, "",
      "REPLY to this email. Short answers are fine; skip anything.",
      replyBlock(MORNING_QS), replyBlock(quick), "Affirmations: done", "Meditation: ", "Mobility: ", "",
      "Questions: " + MORNING_QS.map(function (q) { return q[1] + " = " + q[2]; }).join(" | "),
      lp.text, f.text
    ].join("\n");
    var html = '<div style="' + ST.wrap + '"><p style="' + ST.muted + '">' + esc(dateLabel(ctx.date)) + "</p>" +
      '<div style="' + ST.k + '">Affirmations · read slowly, out loud</div><ol style="padding-left:22px;margin:0">' +
      aff.map(function (a) { return '<li style="margin:5px 0;font-size:16px' + (a.focus ? ";font-weight:700;color:#2F6B8C" : "") + '">' + esc(a.text) + "</li>"; }).join("") + "</ol>" +
      '<div style="' + ST.k + '">Non-negotiable ' + p.n + ' of 7</div><h2 style="' + ST.h + ';margin-top:0">' + esc(p.title) + '</h2><p style="margin:0 0 6px;font-weight:600;color:#2F6B8C">' + esc(p.motto) + '</p><div style="' + ST.box + '"><b>Today\'s challenge:</b> ' + esc(p.challenge) + "</div>" +
      '<div style="' + ST.k + '">Today\'s targets</div><p style="margin:0">Meditation <b>' + ctx.med.min + " min</b> minimum · " + ctx.med.std + " standard<br>Mobility <b>" + ctx.mob.min + " min</b> minimum · " + ctx.mob.std + " standard</p>" +
      (commit.length ? '<div style="' + ST.k + '">Today\'s commitments</div><ul style="padding-left:20px;margin:0">' + commit.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
      '<div style="' + ST.k + '">Visualise · 1 minute</div><p style="margin:0">' + esc(vis) + "</p>" +
      '<div style="' + ST.k + '">Morning questions</div><ol style="padding-left:22px;margin:0">' + MORNING_QS.map(function (q) { return "<li>" + esc(q[2]) + ' <span style="' + ST.muted + '">(' + esc(q[1]) + ")</span></li>"; }).join("") + "</ol>" +
      '<div style="' + ST.k + '">First check-in</div><p style="margin:0">' + quick.map(function (q) { return esc(q[2]); }).join("<br>") + "</p>" +
      lp.html + '<p style="' + ST.muted + '">Or reply to this email with any of these lines:</p><div style="' + ST.pre + '">' + esc(replyBlock(MORNING_QS) + "\n" + replyBlock(quick) + "\nAffirmations: done\nMeditation: \nMobility: ") + "</div>" + f.html + "</div>";
    return { subject: subject, text: text, html: html };
  }

  function checkinEmail(ctx) {
    var subject = "Check-in · " + ctx.slot + " · How are you, really?";
    if (ctx.privacy) return privacyEmail(ctx, subject, "Time for your " + ctx.slot + " check-in.");
    var lp = linkPart(ctx, "Check in (30 seconds)"), f = footer(ctx);
    var text = [
      "Quick check-in: three lines is enough. Skip anything you don't want to answer.", "",
      replyBlock(CHECKIN_QS.slice(0, 3)), "",
      "Optional, if it helps:", replyBlock(CHECKIN_QS.slice(3)), "",
      "Mood is 1–5. Emotions: any words (calm, anxious, tired…). For Thoughts you can write “none” or “skip”.",
      "Also fine: “Meditation: 10”, “Mobility: 15”, “Affirmations: done”.",
      lp.text, f.text
    ].join("\n");
    var html = '<div style="' + ST.wrap + '"><p>Quick check-in: three lines is enough.</p>' + lp.html +
      '<p style="' + ST.muted + '">Or reply with:</p><div style="' + ST.pre + '">' + esc(replyBlock(CHECKIN_QS.slice(0, 3))) + "</div>" +
      '<details style="margin:10px 0"><summary style="cursor:pointer;color:#5E6878">Optional questions</summary><ol style="padding-left:22px" start="4">' + CHECKIN_QS.slice(3).map(function (q) { return "<li>" + esc(q[2]) + ' <span style="' + ST.muted + '">(' + esc(q[1]) + ")</span></li>"; }).join("") + "</ol></details>" +
      '<p style="' + ST.muted + '">Mood is 1–5. For Thoughts you can write “none” or “skip”. Habits work too: “Meditation: 10”.</p>' + f.html + "</div>";
    return { subject: subject, text: text, html: html };
  }

  function eveningEmail(ctx) {
    var subject = "Evening reflection · " + dateLabel(ctx.date);
    if (ctx.privacy) return privacyEmail(ctx, subject, "Time for your evening reflection and final check-in.");
    var s = ctx.summary || {}, lp = linkPart(ctx, "Reflect in the app form"), f = footer(ctx);
    var lines = [
      "Affirmations: " + (s.aff ? "read" : "not logged"),
      "Meditation: " + (s.med || 0) + " min (minimum " + ctx.med.min + ")",
      "Mobility: " + (s.mob || 0) + " min" + (s.rest ? " (rest day)" : " (minimum " + ctx.mob.min + ")"),
      "Promises: " + (s.promisesKept || 0) + " of " + (s.promises || 0) + " kept",
      s.challenge ? "Challenge: " + s.challenge + (s.challengeDone ? " ✓" : "") : "Challenge: none set",
      "Check-ins: " + (s.checkinsDone || 0) + " of " + (s.checkinsSent || 0) + " answered" + (s.moods && s.moods.length ? " · moods " + s.moods.join(", ") : "")
    ];
    var text = [
      "TODAY", lines.join("\n"), "",
      "Short answers are fine; skip any question. Reply with:",
      replyBlock(EVENING_QS), "", "Final check-in:", replyBlock(CHECKIN_QS.slice(0, 3)), "",
      "Forgot something today? “Meditation: 10”, “Mobility: 15” and “Affirmations: done” still work.",
      lp.text, f.text
    ].join("\n");
    var html = '<div style="' + ST.wrap + '"><div style="' + ST.k + '">Today</div><div style="' + ST.box + '">' + lines.map(esc).join("<br>") + "</div>" +
      '<div style="' + ST.k + '">Reflect · short answers are fine</div><ol style="padding-left:22px;margin:0">' + EVENING_QS.map(function (q) { return "<li>" + esc(q[2]) + ' <span style="' + ST.muted + '">(' + esc(q[1]) + ")</span></li>"; }).join("") + "</ol>" +
      '<div style="' + ST.k + '">Final check-in</div><p style="margin:0">' + CHECKIN_QS.slice(0, 3).map(function (q) { return esc(q[2]); }).join("<br>") + "</p>" +
      lp.html + '<p style="' + ST.muted + '">Or reply with:</p><div style="' + ST.pre + '">' + esc(replyBlock(EVENING_QS) + "\n" + replyBlock(CHECKIN_QS.slice(0, 3))) + "</div>" + f.html + "</div>";
    return { subject: subject, text: text, html: html };
  }

  function fixEmail(ctx) {
    var subject = "Re: couldn't read part of your reply";
    var text = "Most of your reply was saved. These parts weren't:\n\n" + ctx.errors.map(function (e) { return "- " + e; }).join("\n") +
      "\n\nReply again with just the corrected lines, or fix it here: " + (ctx.link || ctx.appLink) + "\n";
    var html = '<div style="' + ST.wrap + '"><p>Most of your reply was saved. These parts weren\'t:</p><ul>' + ctx.errors.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") +
      '</ul><p>Reply again with just the corrected lines, or:</p><p><a style="' + ST.btn + '" href="' + esc(ctx.link || ctx.appLink) + '">Fix it here</a></p></div>';
    return { subject: subject, text: text, html: html };
  }
  function confirmEmail(ctx) {
    var bits = [];
    if (ctx.fields.mood) bits.push("mood " + ctx.fields.mood);
    if (ctx.fields.emotions && ctx.fields.emotions.length) bits.push(ctx.fields.emotions.join(", ").toLowerCase());
    Object.keys(ctx.habits).forEach(function (h) { bits.push(h === "aff" ? "affirmations ✓" : (h === "med" ? "meditation " : "mobility ") + ctx.habits[h] + (ctx.habits[h] === "done" ? "" : " min")); });
    var t = "Saved" + (bits.length ? ": " + bits.join(" · ") : "") + ".";
    return { subject: "Re: saved", text: t + "\n", html: '<div style="' + ST.wrap + '"><p>' + esc(t) + "</p></div>" };
  }

  /* ---------- web form (Apps Script web app) ---------- */
  function formPage(kind, existing, opts) {
    existing = existing || {}; opts = opts || {};
    var title = kind === "morning" ? "Morning" : kind === "evening" ? "Evening reflection" : "Check-in · " + (opts.slot || "");
    var mood = function (name, label) {
      return '<fieldset><legend>' + esc(label) + '</legend><div class="moods">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<label><input type="radio" name="' + name + '" value="' + n + '"' + (existing[name] === n ? " checked" : "") + "><span>" + n + "</span></label>";
      }).join("") + '</div><small class="muted">1 very low · 3 okay · 5 great</small></fieldset>';
    };
    var ta = function (k, q, rows) { return '<label class="q">' + esc(q) + '<textarea name="' + k + '" rows="' + (rows || 2) + '" maxlength="2000">' + esc(existing[k] || "") + "</textarea></label>"; };
    var emo = '<fieldset><legend>What emotions am I experiencing?</legend><div class="chips">' + EMOTIONS.map(function (e) {
      return '<label><input type="checkbox" name="emotions" value="' + esc(e) + '"' + ((existing.emotions || []).indexOf(e) >= 0 ? " checked" : "") + "><span>" + esc(e) + "</span></label>";
    }).join("") + '</div><input name="customEmotions" placeholder="Other emotions, comma-separated" value="' + esc((existing.customEmotions || []).join(", ")) + '"></fieldset>';
    var tm = existing.thoughtMode || "recorded";
    var thought = '<fieldset><legend>What thoughts are occupying my mind?</legend><textarea name="thought" rows="3" maxlength="2000">' + esc(existing.thought || "") + '</textarea>' +
      '<div class="row"><label><input type="radio" name="thoughtMode" value="recorded"' + (tm === "recorded" ? " checked" : "") + '> Record it</label><label><input type="radio" name="thoughtMode" value="none"' + (tm === "none" ? " checked" : "") + '> No notable thought</label><label><input type="radio" name="thoughtMode" value="declined"' + (tm === "declined" ? " checked" : "") + "> I'd rather not say</label></div>" +
      '<details><summary>This is a difficult thought: optional prompts</summary><p class="muted">These are only here if they help. Difficult emotions are valid; nothing here needs a positive answer.</p>' +
      REFRAME_QS.map(function (q) { return '<label class="q">' + esc(q[1]) + '<textarea name="rf_' + q[0] + '" rows="2" maxlength="1000">' + esc(((existing.reframePrompts || {})[q[0]]) || "") + "</textarea></label>"; }).join("") + "</details></fieldset>";
    var more = '<details><summary>More questions (optional)</summary>' + CHECKIN_QS.slice(3, 9).map(function (q) { return ta(q[0], q[2]); }).join("") + mood("after", CHECKIN_QS[9][2]) + "</details>";
    var habits = '<details><summary>Log habits</summary><label class="row"><input type="checkbox" name="aff"> I read my affirmations aloud</label>' +
      '<label class="q">Meditation minutes<input name="med" type="number" min="1" max="600" inputmode="numeric"></label><label class="q">Mobility minutes<input name="mob" type="number" min="1" max="600" inputmode="numeric"></label></details>';
    var body = kind === "morning" ? MORNING_QS.map(function (q) { return ta(q[0], q[2]); }).join("") + "<h2>First check-in</h2>" + mood("mood", CHECKIN_QS[0][2]) + emo + thought + habits
      : kind === "evening" ? EVENING_QS.map(function (q) { return ta(q[0], q[2]); }).join("") + "<h2>Final check-in</h2>" + mood("mood", CHECKIN_QS[0][2]) + emo + thought + habits
      : mood("mood", CHECKIN_QS[0][2]) + emo + thought + more + habits;
    var css = "body{font:16px/1.5 -apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;margin:0;background:#EEF0F2;color:#141C27}main{max-width:560px;margin:0 auto;padding:18px 16px 60px}" +
      "h1{font-size:24px;margin:8px 0 4px}h2{font-size:18px;margin:26px 0 6px}.muted{color:#5E6878;font-size:13px}fieldset{border:0;padding:0;margin:16px 0}legend,.q{font-weight:600;display:block;margin-bottom:6px}" +
      "textarea,input[type=number],input[name=customEmotions]{width:100%;box-sizing:border-box;border:1.5px solid #D8DDE4;border-radius:10px;padding:10px;font:inherit;background:#fff;margin-top:4px}" +
      ".moods{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.moods input,.chips input{position:absolute;opacity:0}.moods span{display:block;text-align:center;padding:12px 0;border:1.5px solid #D8DDE4;border-radius:10px;background:#fff;font-weight:700}" +
      ".moods input:checked+span,.chips input:checked+span{background:#2F6B8C;color:#fff;border-color:#2F6B8C}.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}.chips span{display:inline-block;padding:6px 11px;border:1.5px solid #D8DDE4;border-radius:999px;background:#fff;font-size:14px}" +
      ".moods label,.chips label{position:relative;cursor:pointer}.row{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;margin:8px 0}details{margin:14px 0}summary{cursor:pointer;color:#2F6B8C;font-weight:600}" +
      "button{width:100%;margin-top:20px;border:0;border-radius:12px;padding:14px;font:600 16px inherit;background:#D45F27;color:#fff}#msg{margin-top:12px;font-weight:600}.err{color:#C2342D}";
    var script = "function val(f){var d={emotions:[],reframePrompts:{}};new FormData(f).forEach(function(v,k){if(k==='emotions')d.emotions.push(v);else if(k.indexOf('rf_')===0){if(v)d.reframePrompts[k.slice(3)]=v}else if(k==='aff')d.aff=true;else d[k]=v});return d}" +
      "document.getElementById('f').addEventListener('submit',function(e){e.preventDefault();var b=document.getElementById('b');b.disabled=true;b.textContent='Saving…';" +
      "google.script.run.withSuccessHandler(function(r){var m=document.getElementById('msg');if(r&&r.ok){m.className='';m.textContent='Saved. You can close this page.';b.textContent='Saved';}else{m.className='err';m.textContent=(r&&r.error)||'Could not save.';b.disabled=false;b.textContent='Save';}})" +
      ".withFailureHandler(function(){var m=document.getElementById('msg');m.className='err';m.textContent='Could not save. Check your connection and try again.';b.disabled=false;b.textContent='Save';}).submitForm(" + JSON.stringify(opts.token || "") + ",val(e.target));});";
    return "<!doctype html><html><head><meta charset=\"utf-8\"><title>" + esc(title) + "</title><style>" + css + "</style></head><body><main><p class=\"muted\">10 Pound Bet · Grow · " + esc(dateLabel(opts.date || "2000-01-01")) + "</p><h1>" + esc(title) +
      '</h1><p class="muted">Short answers are fine. Skip anything. Opening this page doesn\'t mark anything as done; only Save does.</p><form id="f">' + body +
      '<button id="b" type="submit">Save</button><p id="msg" role="status"></p></form></main><script>' + script + "</script></body></html>";
  }
  function messagePage(title, text) {
    return '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title></head><body style="font:16px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;background:#EEF0F2;color:#141C27"><main style="max-width:520px;margin:0 auto;padding:30px 16px"><h1 style="font-size:22px">' + esc(title) + "</h1><p>" + esc(text) + "</p></main></body></html>";
  }

  /* ---------- Firestore REST values ---------- */
  function toValue(v) {
    if (v === null || v === undefined) return { nullValue: null };
    if (typeof v === "boolean") return { booleanValue: v };
    if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
    if (typeof v === "string") return { stringValue: v };
    if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } };
    if (typeof v === "object") return { mapValue: { fields: toFields(v) } };
    return { stringValue: String(v) };
  }
  function toFields(o) { var f = {}; Object.keys(o).forEach(function (k) { if (o[k] !== undefined) f[k] = toValue(o[k]); }); return f; }
  function fromValue(v) {
    if (!v) return null;
    if ("nullValue" in v) return null;
    if ("booleanValue" in v) return v.booleanValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("stringValue" in v) return v.stringValue;
    if ("timestampValue" in v) return Date.parse(v.timestampValue);
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(fromValue);
    if ("mapValue" in v) return fromFields(v.mapValue.fields || {});
    return null;
  }
  function fromFields(f) { var o = {}; Object.keys(f || {}).forEach(function (k) { o[k] = fromValue(f[k]); }); return o; }

  return {
    EMOTIONS: EMOTIONS, CHECKIN_QS: CHECKIN_QS, MORNING_QS: MORNING_QS, EVENING_QS: EVENING_QS, REFRAME_QS: REFRAME_QS,
    toMin: toMin, fmtMin: fmtMin, shiftKey: shiftKey, weekday: weekday, principleFor: principleFor, dateLabel: dateLabel,
    schedule: schedule, dueSlots: dueSlots, nextSlot: nextSlot, pausedOn: pausedOn,
    stripQuoted: stripQuoted, parseReply: parseReply, parseEmotions: parseEmotions, parseMinutes: parseMinutes, cleanForm: cleanForm,
    isAnswered: isAnswered, statusFor: statusFor,
    morningEmail: morningEmail, checkinEmail: checkinEmail, eveningEmail: eveningEmail, fixEmail: fixEmail, confirmEmail: confirmEmail,
    formPage: formPage, messagePage: messagePage, esc: esc,
    toValue: toValue, toFields: toFields, fromValue: fromValue, fromFields: fromFields
  };
})();
if (typeof module !== "undefined") module.exports = CORE;
