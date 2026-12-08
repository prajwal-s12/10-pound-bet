// Google Apps Script side of Grow's email check-ins. Runs on your own Google account, for free:
// - sends the morning / two-hourly / evening emails from your Gmail to yourself,
// - reads your replies in those threads and saves them to Firestore,
// - serves the secure one-tap form (Deploy → Web app).
// Logic lives in core.js. This file only talks to Gmail, Firestore and Apps Script services.
// Never log journal content: the logs only contain ids, counts and statuses.

var VERSION = "1";
var TOKEN_HOURS = 36;

function cfg_() {
  var p = PropertiesService.getScriptProperties().getProperties();
  return {
    uid: p.UID || "", email: (p.EMAIL || Session.getEffectiveUser().getEmail() || "").toLowerCase(),
    project: p.PROJECT_ID || "pound-bet", site: p.SITE_URL || "https://prajwal-s12.github.io/10-pound-bet/",
    secret: p.TOKEN_SECRET || "", sa: p.SERVICE_ACCOUNT || "", web: p.WEBAPP_URL || ""
  };
}

/* ---------------- setup (run once from the editor) ---------------- */
function setup() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("TOKEN_SECRET")) props.setProperty("TOKEN_SECRET", Utilities.getUuid() + Utilities.getUuid());
  var c = cfg_();
  if (!c.uid) throw new Error("Set the UID script property first: Grow → Settings → Email shows your user ID.");
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "tick") ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("tick").timeBased().everyMinutes(10).create();
  var s = fsGet_("users/" + c.uid + "/pd/settings");
  if (!s) throw new Error("Connected, but no Grow settings exist for that UID. Open the Grow tab once, then run setup again.");
  status_(c, { ok: true, setupAt: Date.now(), email: c.email });
  console.log("Ready. Trigger runs every 10 minutes. Email check-ins are " + ((s.email || {}).enabled ? "ON" : "OFF: switch them on in Grow → Settings → Email") + ".");
}
function sendTestEmail() {
  var c = cfg_(), s = fsGet_("users/" + c.uid + "/pd/settings") || {};
  var mail = CORE.checkinEmail({ slot: "test", privacy: !!s.privacy, appLink: c.site + "#grow", link: "" });
  mail.subject = "Test · " + mail.subject;
  sendMail_(c, mail, null);
  console.log("Test email sent to " + c.email);
}

/* ---------------- the 10-minute trigger ---------------- */
function tick() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(2000)) return; // a previous run is still going
  var c = cfg_();
  try {
    if (!c.uid || !c.secret) { console.warn("Not set up: run setup()"); return; }
    var settings = fsGet_("users/" + c.uid + "/pd/settings");
    if (!settings) return;
    var em = settings.email || {}, now = localNow_(settings.tz || "Europe/Berlin"), sent = 0;
    if (em.enabled) CORE.dueSlots(settings, now.key, now.min, 60).forEach(function (s) { if (sendSlot_(c, settings, s, now)) sent++; });
    var replies = processReplies_(c, settings, now);
    status_(c, { ok: true, lastRun: Date.now(), sent: sent, replies: replies, version: VERSION, error: "" });
  } catch (e) {
    console.error("tick failed: " + (e && e.message));
    try { status_(c, { ok: false, lastRun: Date.now(), error: String(e && e.message || e).slice(0, 200) }); } catch (_) {}
  } finally { lock.releaseLock(); }
}

function localNow_(tz) {
  var d = new Date(), s = Utilities.formatDate(d, tz, "yyyy-MM-dd HH:mm");
  return { key: s.slice(0, 10), min: +s.slice(11, 13) * 60 + +s.slice(14, 16), ms: d.getTime() };
}
function status_(c, o) { fsPatch_("users/" + c.uid + "/pd/emailStatus", o); }

/* ---------------- sending ---------------- */
// Returns true if this run sent the email. The delivery document is created first with a create-only precondition,
// so overlapping runs, retries and restarts can never send the same slot twice.
function sendSlot_(c, settings, s, now) {
  var base = "users/" + c.uid, id = s.id;
  var scheduledAt = now.ms - ((s.date === now.key ? now.min : now.min + 1440) - s.min) * 60000;
  if (!fsCreate_(base + "/emailDeliveries/" + id, { id: id, date: s.date, slot: s.slot, kind: s.kind, scheduledAt: scheduledAt, status: "sending", createdAt: Date.now() })) return false;
  fsCreate_(base + "/checkins/" + id, { id: id, date: s.date, slot: s.slot, kind: s.kind, scheduledAt: scheduledAt, createdAt: Date.now() });
  try {
    var token = c.web || webUrl_() ? issueToken_(c, { checkinId: id, kind: s.kind, date: s.date, slot: s.slot }) : "";
    var ctx = buildCtx_(c, settings, s, token, now);
    var mail = s.kind === "morning" ? CORE.morningEmail(ctx) : s.kind === "evening" ? CORE.eveningEmail(ctx) : CORE.checkinEmail(ctx);
    var m = sendMail_(c, mail, null);
    fsPatch_(base + "/emailDeliveries/" + id, { status: "sent", sentAt: Date.now(), threadId: m.getThread().getId(), sentIds: [m.getId()], seen: [] });
    return true;
  } catch (e) {
    // A technical failure must never count against you: the check-in is excused.
    fsPatch_(base + "/emailDeliveries/" + id, { status: "failed", failedAt: Date.now(), error: String(e && e.message || e).slice(0, 200) });
    fsPatch_(base + "/checkins/" + id, { status: "excused", excuse: "Email failed to send" });
    console.error("send failed for " + id);
    return false;
  }
}

function sendMail_(c, mail, replyTo) {
  var opts = { htmlBody: mail.html, name: "10 Pound Bet · Grow" };
  var draft = replyTo ? replyTo.createDraftReply(mail.text, opts) : GmailApp.createDraft(c.email, mail.subject, mail.text, opts);
  var m = draft.send();
  var label = GmailApp.getUserLabelByName("10 Pound Bet") || GmailApp.createLabel("10 Pound Bet");
  var th = m.getThread();
  th.addLabel(label); th.moveToInbox(); m.markUnread(); // mail to yourself can otherwise arrive already read
  return m;
}

function buildCtx_(c, settings, s, token, now) {
  var base = "users/" + c.uid;
  var day = fsGet_(base + "/pdDays/" + s.date) || {};
  var url = c.web || webUrl_();
  var ctx = {
    date: s.date, slot: s.slot, kind: s.kind, privacy: !!settings.privacy,
    link: !settings.privacy && url && token ? url + "?t=" + token : "", appLink: c.site + "#grow",
    med: settings.med || { min: 2, std: 10 }, mob: settings.mob || { min: 5, std: 15 }, principle: CORE.principleFor(s.date)
  };
  if (s.kind === "morning") {
    var lib = fsGet_(base + "/pd/library") || {};
    ctx.affirmations = (lib.affirmations || []).filter(function (a) { return !a.hidden; })
      .map(function (a) { return { text: a.useAlt && a.alt ? a.alt : a.text, focus: (day.aff || {}).focus === a.id }; });
    var slip = fsGet_(base + "/days/" + s.date) || {};
    ctx.commitments = (slip.tasks || []).map(function (t) { return t.text; })
      .concat((day.promises || []).filter(function (p) { return !p.slipTask; }).map(function (p) { return p.text; }));
  }
  var todays = fsQuery_(base, "checkins", "date", "EQUAL", s.date);
  if (s.kind !== "morning" && !settings.privacy && url) {
    ctx.openEarlier = todays.filter(function (x) { return x.id !== s.id && x.data.scheduledAt < now.ms && x.data.status !== "excused" && !CORE.isAnswered(x.data); })
      .slice(-3).map(function (x) { return { slot: x.data.slot, link: url + "?t=" + issueToken_(c, { checkinId: x.id, kind: x.data.kind, date: x.data.date, slot: x.data.slot }) }; });
  }
  if (s.kind === "evening") {
    var inbox = fsQuery_(base, "pdInbox", "date", "EQUAL", s.date).map(function (x) { return x.data; });
    var sum = function (arr) { return (arr || []).reduce(function (a, x) { return a + (x.mins || 0); }, 0); };
    var promises = day.promises || [];
    var answered = todays.filter(function (x) { return x.data.kind !== "manual" && x.data.status !== "excused" && CORE.isAnswered(x.data); });
    ctx.summary = {
      aff: !!(day.aff && day.aff.done) || inbox.some(function (x) { return x.type === "aff"; }),
      med: sum(day.med) + sum(inbox.filter(function (x) { return x.type === "med"; })),
      mob: sum(day.mob) + sum(inbox.filter(function (x) { return x.type === "mob"; })), rest: !!day.rest,
      promises: promises.length, promisesKept: promises.filter(function (p) { return p.status === "kept"; }).length,
      challenge: day.challenge && day.challenge.text, challengeDone: day.challenge && day.challenge.status === "done",
      checkinsSent: todays.filter(function (x) { return x.data.kind !== "manual" && x.data.status !== "excused" && x.id !== s.id; }).length,
      checkinsDone: answered.filter(function (x) { return x.id !== s.id; }).length,
      moods: todays.filter(function (x) { return x.data.mood; }).map(function (x) { return x.data.mood; })
    };
  }
  return ctx;
}

/* ---------------- replies ---------------- */
function processReplies_(c, settings, now) {
  var base = "users/" + c.uid, count = 0;
  var dels = fsQuery_(base, "emailDeliveries", "date", "GREATER_THAN_OR_EQUAL", CORE.shiftKey(now.key, -2)).filter(function (d) { return d.data.threadId; });
  dels.forEach(function (d) {
    var thread = null;
    try { thread = GmailApp.getThreadById(d.data.threadId); } catch (e) { return; }
    if (!thread) return;
    var mine = d.data.sentIds || [], seen = d.data.seen || [], newSeen = [], newSent = [];
    thread.getMessages().forEach(function (m) {
      var id = m.getId();
      if (mine.indexOf(id) >= 0 || seen.indexOf(id) >= 0 || m.isDraft() || m.isInTrash()) return;
      newSeen.push(id);
      if (!sameAddress_(m.getFrom(), c.email)) return; // only your own replies count
      if (settings.privacy) return;                      // privacy mode: answers only through the signed-in app
      var parsed = CORE.parseReply(m.getPlainBody(), d.data.kind);
      if (parsed.empty && !parsed.errors.length) return;
      applySubmission_(c, settings, d.data, parsed, "email", m.getDate().getTime(), "m" + id);
      count++;
      var url = c.web || webUrl_();
      if (parsed.errors.length) {
        var link = url ? url + "?t=" + issueToken_(c, { checkinId: d.id, kind: d.data.kind, date: d.data.date, slot: d.data.slot }) : "";
        newSent.push(sendMail_(c, CORE.fixEmail({ errors: parsed.errors, link: link, appLink: c.site + "#grow" }), m).getId());
      } else if ((settings.email || {}).confirm) {
        newSent.push(sendMail_(c, CORE.confirmEmail(parsed), m).getId());
      }
      m.markRead();
    });
    if (newSeen.length || newSent.length) fsPatch_(base + "/emailDeliveries/" + d.id, { seen: seen.concat(newSeen).slice(-300), sentIds: mine.concat(newSent) });
  });
  return count;
}
function sameAddress_(from, mine) {
  var m = String(from || "").toLowerCase().match(/[^\s<>"]+@[^\s<>"]+/);
  var norm = function (a) { var p = a.split("@"); if (/^(gmail|googlemail)\.com$/.test(p[1])) p[0] = p[0].split("+")[0].replace(/\./g, ""), p[1] = "gmail.com"; return p.join("@"); };
  return !!m && norm(m[0]) === norm(mine);
}

// Merge a reply or form submission into the check-in (only the answered fields, so later partial replies never wipe
// earlier ones), and queue habit completions in pdInbox for the app to apply. Re-running with the same ref is harmless.
function applySubmission_(c, settings, ck, parsed, source, at, ref) {
  var base = "users/" + c.uid, path = base + "/checkins/" + ck.id;
  var cur = fsGet_(path) || {}, f = parsed.fields, patch = {};
  Object.keys(f).forEach(function (k) { patch[k] = k === "reframePrompts" ? Object.assign({}, cur.reframePrompts || {}, f.reframePrompts) : f[k]; });
  if (Object.keys(patch).length) {
    if (f.thought && cur.thought && cur.thought !== f.thought) patch.thoughtHistory = (cur.thoughtHistory || []).concat([{ text: cur.thought, at: cur.submittedAt || null }]).slice(-10);
    if (!cur.submittedAt) { patch.submittedAt = at; patch.source = source; } else { patch.editedAt = at; patch.lastSource = source; }
    if (!cur.kind) { patch.id = ck.id; patch.kind = ck.kind; patch.date = ck.date; patch.slot = ck.slot || ""; }
    fsPatch_(path, patch);
  }
  var med = settings.med || { min: 2 }, mob = settings.mob || { min: 5 };
  Object.keys(parsed.habits).forEach(function (h) {
    var v = parsed.habits[h], item = { type: h, date: ck.date, submittedAt: at, source: source, ref: ck.id };
    if (h !== "aff") item.mins = v === "done" ? (h === "med" ? med.min : mob.min) : v;
    fsCreate_(base + "/pdInbox/" + ref + "_" + h, item);
  });
  // Morning answers feed today's plan; the evening's commitment becomes tomorrow's promise. First answer wins.
  if (ck.kind === "morning" && f.promise) fsCreate_(base + "/pdInbox/" + ck.id + "_promise", { type: "promise", date: ck.date, text: f.promise.slice(0, 200), submittedAt: at, source: source });
  if (ck.kind === "morning" && f.hard) fsCreate_(base + "/pdInbox/" + ck.id + "_challenge", { type: "challenge", date: ck.date, text: f.hard.slice(0, 200), submittedAt: at, source: source });
  if (ck.kind === "evening" && f.commitment) fsCreate_(base + "/pdInbox/" + ck.id + "_commit", { type: "promise", date: CORE.shiftKey(ck.date, 1), text: f.commitment.slice(0, 200), submittedAt: at, source: source });
}

/* ---------------- secure web form ---------------- */
function webUrl_() { try { return ScriptApp.getService().getUrl() || ""; } catch (e) { return ""; } }
function hmacHex_(secret, s) { return Utilities.computeHmacSha256Signature(s, secret).map(function (b) { return ("0" + (b & 255).toString(16)).slice(-2); }).join(""); }
function issueToken_(c, scope) {
  var token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  fsCreate_("users/" + c.uid + "/emailTokens/" + hmacHex_(c.secret, token), {
    checkinId: scope.checkinId, kind: scope.kind, date: scope.date, slot: scope.slot || "", iat: Date.now(), exp: Date.now() + TOKEN_HOURS * 3600000, uses: 0
  });
  return token;
}
function verifyToken_(c, token) {
  if (!/^[a-f0-9]{64}$/.test(String(token || ""))) return { ok: false, error: "This link isn't valid." };
  if (!rateOk_("t" + token.slice(0, 16), 40) || !rateOk_("all", 400)) return { ok: false, error: "Too many requests. Try again in a few minutes." };
  var hash = hmacHex_(c.secret, token), tok = fsGet_("users/" + c.uid + "/emailTokens/" + hash);
  if (!tok) return { ok: false, error: "This link isn't valid." };
  if (Date.now() > tok.exp) return { ok: false, error: "This link has expired. Use the newest email, or answer in the app." };
  var s = fsGet_("users/" + c.uid + "/pd/settings") || {};
  if (tok.revoked || ((s.email || {}).revokedBefore || 0) > tok.iat) return { ok: false, error: "This link was revoked. Use the newest email, or answer in the app." };
  if (s.privacy) return { ok: false, error: "Privacy mode is on, so answers go through the app only." };
  return { ok: true, tok: tok, hash: hash, settings: s };
}
function rateOk_(key, max) { // per 10 minutes
  var cache = CacheService.getScriptCache(), k = "rl_" + key, n = +(cache.get(k) || 0);
  if (n >= max) return false; cache.put(k, String(n + 1), 600); return true;
}
function doGet(e) {
  var c = cfg_(), t = (e && e.parameter && e.parameter.t) || "";
  var v = verifyToken_(c, t);
  var html = v.ok ? CORE.formPage(v.tok.kind, fsGet_("users/" + c.uid + "/checkins/" + v.tok.checkinId) || {}, { token: t, date: v.tok.date, slot: v.tok.slot })
    : CORE.messagePage("Link not usable", v.error);
  return HtmlService.createHtmlOutput(html).addMetaTag("viewport", "width=device-width, initial-scale=1").setTitle("Grow check-in")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}
function submitForm(token, data) {
  var c = cfg_(), v = verifyToken_(c, token);
  if (!v.ok) return { ok: false, error: v.error };
  var clean = CORE.cleanForm(v.tok.kind, data);
  if (clean.errors.length) return { ok: false, error: clean.errors.join(" ") };
  var ck = { id: v.tok.checkinId, kind: v.tok.kind, date: v.tok.date, slot: v.tok.slot };
  applySubmission_(c, v.settings, ck, clean, "web", Date.now(), "w" + v.hash.slice(0, 10) + Date.now().toString(36));
  fsPatch_("users/" + c.uid + "/emailTokens/" + v.hash, { uses: (v.tok.uses || 0) + 1, lastUsedAt: Date.now() });
  return { ok: true };
}

/* ---------------- Firestore REST ---------------- */
function fsAuth_() {
  var c = cfg_();
  if (!c.sa) return ScriptApp.getOAuthToken(); // your own Google account: fine when it owns the Firebase project
  var cache = CacheService.getScriptCache(), cached = cache.get("fs_token");
  if (cached) return cached;
  var sa = JSON.parse(c.sa), now = Math.floor(Date.now() / 1000);
  var b64 = function (o) { return Utilities.base64EncodeWebSafe(JSON.stringify(o)).replace(/=+$/, ""); };
  var unsigned = b64({ alg: "RS256", typ: "JWT" }) + "." + b64({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  var sig = Utilities.base64EncodeWebSafe(Utilities.computeRsaSha256Signature(unsigned, sa.private_key)).replace(/=+$/, "");
  var r = UrlFetchApp.fetch("https://oauth2.googleapis.com/token", { method: "post", payload: { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: unsigned + "." + sig } });
  var tok = JSON.parse(r.getContentText()).access_token;
  cache.put("fs_token", tok, 3000);
  return tok;
}
function fsRoot_() { return "projects/" + cfg_().project + "/databases/(default)/documents"; }
function fsReq_(method, url, body) {
  var c = cfg_();
  var headers = { Authorization: "Bearer " + fsAuth_() };
  if (!c.sa) headers["x-goog-user-project"] = c.project; // bill/quota the call to your Firebase project, not Apps Script's hidden one
  var r = UrlFetchApp.fetch(url, { method: method, contentType: "application/json", payload: body ? JSON.stringify(body) : undefined, headers: headers, muteHttpExceptions: true });
  var text = r.getContentText();
  return { code: r.getResponseCode(), json: text ? JSON.parse(text) : {} };
}
function fsErr_(what, r) { return new Error("Firestore " + what + " failed (" + r.code + " " + ((r.json.error || {}).status || "") + ")"); }
function fsGet_(path) {
  var r = fsReq_("get", "https://firestore.googleapis.com/v1/" + fsRoot_() + "/" + path);
  if (r.code === 404) return null;
  if (r.code !== 200) throw fsErr_("read", r);
  return CORE.fromFields(r.json.fields || {});
}
function fsCreate_(path, obj) { // true if created, false if it already existed
  var r = fsReq_("post", "https://firestore.googleapis.com/v1/" + fsRoot_() + ":commit",
    { writes: [{ update: { name: fsRoot_() + "/" + path, fields: CORE.toFields(obj) }, currentDocument: { exists: false } }] });
  if (r.code === 200) return true;
  var st = (r.json.error || {}).status || "";
  if (r.code === 409 || st === "ALREADY_EXISTS" || st === "FAILED_PRECONDITION") return false;
  throw fsErr_("create", r);
}
function fsPatch_(path, obj) { // merges the given top-level fields, creating the document if needed
  var mask = Object.keys(obj).map(function (k) { return "updateMask.fieldPaths=" + encodeURIComponent(k); }).join("&");
  var r = fsReq_("patch", "https://firestore.googleapis.com/v1/" + fsRoot_() + "/" + path + "?" + mask, { fields: CORE.toFields(obj) });
  if (r.code !== 200) throw fsErr_("update", r);
}
function fsQuery_(parent, collectionId, field, op, value) {
  var r = fsReq_("post", "https://firestore.googleapis.com/v1/" + fsRoot_() + "/" + parent + ":runQuery", {
    structuredQuery: { from: [{ collectionId: collectionId }], where: { fieldFilter: { field: { fieldPath: field }, op: op, value: CORE.toValue(value) } }, limit: 300 }
  });
  if (r.code !== 200) throw fsErr_("query", r);
  return (r.json || []).filter(function (x) { return x.document; }).map(function (x) {
    return { id: x.document.name.split("/").pop(), data: CORE.fromFields(x.document.fields || {}) };
  });
}
