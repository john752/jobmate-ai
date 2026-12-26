// CATES AI add-on: email codes, password reset, Tavily search, upgrade prompt, new look.
// Your original Worker must sit beside this file as app.js.
import app from "./app.js";

// Send the app's existing search call to Tavily (quotas and rate limits stay as they are).
const realFetch = globalThis.fetch.bind(globalThis);
globalThis.fetch = async (input, init) => {
  if (!String(input).startsWith("https://api.search.brave.com/")) return realFetch(input, init);
  const r = await realFetch("https://api.tavily.com/search", {
    method: "POST", signal: init.signal,
    headers: { Authorization: "Bearer " + init.headers["X-Subscription-Token"], "Content-Type": "application/json" },
    body: JSON.stringify({ query: new URL(input).searchParams.get("q"), max_results: 8 })
  });
  if (!r.ok) return r;
  const d = await r.json();
  return Response.json({ web: { results: (d.results || []).map(x => ({ title: x.title, url: x.url, description: x.content })) } });
};

const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sha = async s => [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)))].map(b => b.toString(16).padStart(2, "0")).join("");
const mailReady = env => Boolean(env.BREVO_API_KEY && env.EMAIL_FROM && env.DB);
const findAccount = (env, email) => env.DB.prepare("SELECT id, email FROM cates_auth_v2_accounts WHERE email = ? COLLATE NOCASE")
  .bind(String(email || "").trim().toLowerCase()).first();
const table = env => env.DB.prepare(`CREATE TABLE IF NOT EXISTS cates_auth_v2_codes (account_id TEXT, purpose TEXT,
  code_hash TEXT, expires_at INTEGER, attempts INTEGER, PRIMARY KEY (account_id, purpose))`).run();

async function sendCode(env, account, purpose) {
  await table(env);
  // At most 10 emails per account per day, which also limits code guessing.
  const allowed = await env.DB.prepare(`INSERT INTO cates_usage_daily (owner_id, usage_date, feature, usage_count)
    VALUES (?, ?, 'email', 1) ON CONFLICT(owner_id, usage_date, feature) DO UPDATE SET usage_count = usage_count + 1
    WHERE usage_count < 10 RETURNING usage_count`).bind("mail:" + account.id, new Date().toISOString().slice(0, 10)).first();
  if (!allowed) return false;
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
  await env.DB.prepare("INSERT OR REPLACE INTO cates_auth_v2_codes VALUES (?, ?, ?, ?, 0)")
    .bind(account.id, purpose, await sha(account.id + code), Date.now() + 600000).run();
  const r = await realFetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ sender: { email: env.EMAIL_FROM, name: "CATES AI" }, to: [{ email: account.email }],
      subject: purpose === "reset" ? "Reset your CATES AI password" : "Your CATES AI sign-in code",
      textContent: `Your code is ${code}. It expires in 10 minutes. If you did not request it, ignore this email.` })
  });
  if (!r.ok) console.error("EMAIL ERROR", r.status, await r.text());
  return r.ok;
}

async function checkCode(env, account, purpose, code) {
  await table(env);
  const row = await env.DB.prepare(`UPDATE cates_auth_v2_codes SET attempts = attempts + 1
    WHERE account_id = ? AND purpose = ? AND attempts < 5 AND expires_at > ? RETURNING code_hash`)
    .bind(account.id, purpose, Date.now()).first();
  if (!row || row.code_hash !== await sha(account.id + String(code).trim())) return false;
  await env.DB.prepare("DELETE FROM cates_auth_v2_codes WHERE account_id = ? AND purpose = ?").bind(account.id, purpose).run();
  return true;
}

async function authRoute(request, env, ctx, path) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ error: "JSON required." }, 415);
  if (path === "/api/auth/login" || path === "/api/auth/register") {
    const copy = request.clone();
    const res = await app.fetch(request, env, ctx); // checks the password or creates the account
    if (!res.ok) return res;
    const { email } = await copy.json();
    const token = (res.headers.get("Set-Cookie") || "").match(/cates_session=([^;]+)/)?.[1];
    if (token) await env.DB.prepare("DELETE FROM cates_auth_v2_sessions WHERE token_hash = ?").bind(await sha(token)).run();
    const sent = await sendCode(env, await findAccount(env, email), "login");
    return sent ? json({ needsCode: true, email, error: "Enter the code we emailed you." }, 403)
      : json({ error: "We could not send your code. Try again later." }, 502);
  }
  const body = await request.json().catch(() => ({}));
  const account = await findAccount(env, body.email);
  if (path === "/api/auth/forgot") {
    if (account) await sendCode(env, account, "reset");
    return json({ message: "If that account exists, a code is on its way. Check spam too." });
  }
  const reset = path === "/api/auth/reset";
  const password = String(body.password || "");
  if (reset && (password.length < 10 || password.length > 128)) return json({ error: "Use 10 to 128 characters." }, 400);
  if (!account || !await checkCode(env, account, reset ? "reset" : "login", body.code))
    return json({ error: "Wrong or expired code." }, 400);
  await env.DB.prepare("UPDATE cates_auth_v2_accounts SET email_verified = 1 WHERE id = ?").bind(account.id).run();
  if (reset) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
    const hash = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
    await env.DB.batch([
      env.DB.prepare("UPDATE cates_auth_v2_accounts SET password_hash = ?, password_salt = ? WHERE id = ?").bind(b64(hash), b64(salt), account.id),
      env.DB.prepare("DELETE FROM cates_auth_v2_sessions WHERE account_id = ?").bind(account.id)
    ]);
    return json({ message: "Password changed. Sign in with your new password." });
  }
  const token = b64(crypto.getRandomValues(new Uint8Array(32)));
  await env.DB.prepare("INSERT INTO cates_auth_v2_sessions (id, account_id, token_hash, expires_at) VALUES (?, ?, ?, ?)")
    .bind(crypto.randomUUID(), account.id, await sha(token), new Date(Date.now() + 30 * 86400000).toISOString()).run();
  return json({ success: true }, 200, { "Set-Cookie": `cates_session=${token}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax` });
}

function client() {
  const el = id => document.getElementById(id);
  const make = (id, title, inner) => {
    document.body.insertAdjacentHTML("beforeend", `<div class="overlay" id="${id}"><section class="modal" style="max-width:420px"><header class="modal-header"><h2>${title}</h2><button class="icon-button">×</button></header><div class="modal-content">${inner}</div></section></div>`);
    el(id).querySelector("header button").onclick = () => closeModal(id);
  };
  make("codeModal", "Check your email", '<input class="field" id="cEmail" type="email" placeholder="Email"><button class="secondary-button" id="cSend">Email me a code</button><input class="field" id="cCode" inputmode="numeric" maxlength="6" placeholder="6-digit code"><input class="field" id="cPass" type="password" autocomplete="new-password" placeholder="New password (10+ characters)"><button class="primary-button" id="cOk">Confirm</button><p id="cMsg" role="status"></p>');
  make("upModal", "Upgrade to Premium", '<p id="upMsg"></p><p>Premium gives 300 chats and 25 images a day.</p>');
  el("upModal").querySelector(".modal-content").append(el("upgradeBox"));
  const upgrade = async () => {
    await refreshUsage();
    el("upMsg").textContent = !el("upgradeBox").classList.contains("hidden") ? "" :
      currentAccount && currentAccount.accountType === "premium" ? "You are on Premium. Your limits reset at 00:00 UTC." : "Premium payments are not open yet.";
    openModal("upModal");
  };
  let reset = false;
  const open = (isReset, email, message) => {
    reset = isReset;
    closeModal("accountModal");
    el("cEmail").value = email || "";
    el("cCode").value = el("cPass").value = "";
    el("cSend").hidden = el("cPass").hidden = !isReset;
    el("cMsg").textContent = message || "";
    openModal("codeModal");
  };
  const native = window.fetch.bind(window);
  const post = async (path, body) => {
    const r = await native(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    el("cMsg").textContent = d.error || d.message || "";
    return r.ok;
  };
  window.fetch = async (...args) => {
    const r = await native(...args);
    if (r.status === 403 || r.status === 429) {
      const d = await r.clone().json().catch(() => ({}));
      if (d.needsCode) open(false, d.email, d.error);
      if (d.code === "USAGE_LIMIT_REACHED") upgrade();
    }
    return r;
  };
  el("cSend").onclick = () => post("/api/auth/forgot", { email: el("cEmail").value });
  el("cOk").onclick = async () => {
    const ok = await post(reset ? "/api/auth/reset" : "/api/auth/verify", { email: el("cEmail").value, code: el("cCode").value, password: el("cPass").value });
    if (!ok) return;
    closeModal("codeModal");
    await refreshAccount();
    await loadHistory();
    if (reset) { openModal("accountModal"); setStatus("Password changed. Please sign in."); }
    else if (currentAccount && currentAccount.accountType !== "premium") upgrade();
  };
  const link = (parent, text, action) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "secondary-button"; b.textContent = text; b.onclick = action;
    el(parent).append(b);
  };
  link("authFormFields", "Forgot password?", () => open(true, el("authEmail").value));
  link("authSignedInPanel", "Change password", () => open(true, currentAccount.email));
  link("sidebar", "Upgrade to Premium", upgrade);
}

const CSS = `:root{--bg:#fff;--panel:#fff;--panel2:#f4f4f4;--sidebar:#f9f9f9;--text:#0d0d0d;--muted:#6b6b6b;--border:#e3e3e3;--navy:#0d0d0d}
[data-theme="dark"]{--bg:#212121;--panel:#2f2f2f;--panel2:#3a3a3a;--sidebar:#171717;--text:#ececec;--muted:#a5a5a5;--border:#424242;--navy:#0d9488}
body,button,input,textarea,select{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.topbar{background:var(--bg);border-bottom:0}.top-subtitle,.assistant-status,.footer{display:none}
.welcome h1{font-weight:600}.gradient{color:inherit;background:none}
.suggestion{border-radius:16px}.composer{border-radius:28px;padding:12px 14px}.composer textarea{font-size:16px}
.send-button{border-radius:999px}.bubble,.composer textarea{font-size:15px}
.bot-row .bubble{background:none;border:0;padding-left:0}.message-avatar{border-radius:50%}
.user-row .bubble,[data-theme="dark"] .user-row .bubble{background:var(--panel2);color:var(--text);border-radius:22px}
.modal .field{margin:5px 0}.modal .secondary-button,.modal .primary-button{margin:4px 4px 4px 0}`;

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const key = env.TAVILY_API_KEY || env.TELIV_API_KEY || env.TAVILY || env.TELIV;
    env = { ...env, BRAVE_SEARCH_API_KEY: key };
    try {
      if (request.method === "POST" && mailReady(env) && /^\/api\/auth\/(login|register|verify|forgot|reset)$/.test(pathname))
        return await authRoute(request, env, ctx, pathname);
      if (/^\/api\/auth\/(forgot|reset)$/.test(pathname)) return json({ error: "Password email is not set up yet." }, 503);
      const res = await app.fetch(request, env, ctx);
      if (pathname !== "/" || request.method !== "GET" || !res.ok) return res;
      const html = (await res.text()).replace("</head>", () => `<style>${CSS}</style></head>`)
        .replace(/<\/body>(?![\s\S]*<\/body>)/, () => `<script>(${client})()</script></body>`);
      return new Response(html, res);
    } catch (error) {
      console.error("ADD-ON ERROR", error);
      return json({ error: "Server error. Please try again." }, 500);
    }
  }
};
