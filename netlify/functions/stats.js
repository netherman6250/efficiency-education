// stats.js  —  Netlify serverless function
// -----------------------------------------------------------------------------
// Anonymous daily usage counts, so the admin can see how many people actually
// use the site (guests included), not just who signs in. Nothing personal is
// stored: no email, name, IP address or device identifier. Each event is one
// tiny record; counting records (instead of adding to a running total) means no
// count is lost when two visits arrive at the same moment.
//
//   POST { action:"hit",  event }            event is one of EVENTS below
//        -> { ok:true }
//   POST { action:"list", password, days? }  (admin only, same password as admin-auth)
//        -> { ok:true, days:[ { day:"2026-11-29", visit:3, start:5, ... }, ... ] }
//        -> { ok:false, error:"bad_password" | "admin_not_set" }
// -----------------------------------------------------------------------------

const { getStore, connectLambda } = require("@netlify/blobs");
const crypto = require("crypto");

const store = () => getStore("efficiency-education");
const ADMIN_KEY = "admin_cred";   // same key admin-auth.js writes
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");

// visit   = a browser opened the site (sent at most once per browser per day)
// start   = a study session or Daily 10 began     finish = one was completed
// test    = a practice paper began                 signin = someone signed in
// prompt_signin = signed in from the "save your progress" prompt after a session
const EVENTS = ["visit", "start", "finish", "test", "signin", "prompt_signin"];

// days are Sydney days, to match when the admin is looking at them
const dayOf = (ts) => new Date(ts).toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });

async function getJSON(s, key) {
  try { return await s.get(key, { type: "json" }); } catch (e) { return null; }
}
async function verifyAdmin(s, password) {
  const cred = await getJSON(s, ADMIN_KEY);
  if (!cred || !cred.hash) return "admin_not_set";
  const a = Buffer.from(sha(String(password || "")));
  const b = Buffer.from(cred.hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return "bad_password";
  return "ok";
}
const ok = (headers, obj) => ({ statusCode: 200, headers, body: JSON.stringify(obj) });

exports.handler = async (event) => {
  connectLambda(event);
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store" };
  if (event.httpMethod !== "POST")
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Use POST" }) };

  let body = {};
  try { body = JSON.parse(event.body || "{}"); } catch (e) {}
  const action = String(body.action || "");
  const s = store();

  try {
    if (action === "hit") {
      const ev = String(body.event || "");
      if (!EVENTS.includes(ev)) return ok(headers, { ok: false, error: "unknown_event" });
      const key = `stat/${dayOf(Date.now())}/${ev}/${Date.now().toString(36)}${crypto.randomBytes(4).toString("hex")}`;
      await s.set(key, "1");
      return ok(headers, { ok: true });
    }

    if (action === "list") {
      const v = await verifyAdmin(s, body.password);
      if (v !== "ok") return ok(headers, { ok: false, error: v });
      const n = Math.max(1, Math.min(60, parseInt(body.days, 10) || 14));
      const days = [];
      for (let i = 0; i < n; i++) {
        const day = dayOf(Date.now() - i * 86400000);
        const row = { day };
        EVENTS.forEach((e) => (row[e] = 0));
        const listing = await s.list({ prefix: `stat/${day}/` });
        for (const bl of (listing && listing.blobs) || []) {
          const ev = bl.key.split("/")[2];
          if (row[ev] != null) row[ev]++;
        }
        days.push(row);
      }
      return ok(headers, { ok: true, days });
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: "unknown_action" }) };
  } catch (err) {
    return { statusCode: 502, headers, body: JSON.stringify({ error: "server_error" }) };
  }
};
