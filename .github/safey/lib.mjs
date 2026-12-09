// 공통: GitHub · Telegram · Supabase · Anthropic 호출
const E = process.env;
export const REPO = E.GITHUB_REPOSITORY;
export async function gh(path, opt = {}) {
  const r = await fetch("https://api.github.com/repos/" + REPO + path, {
    ...opt,
    headers: { Authorization: "Bearer " + E.GH_TOKEN, Accept: "application/vnd.github+json", "Content-Type": "application/json", ...(opt.headers || {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error("GitHub " + r.status + " " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
export async function tg(text) {
  if (!E.TELEGRAM_BOT_TOKEN || !E.TELEGRAM_CHAT_ID) return;
  try {
    await fetch("https://api.telegram.org/bot" + E.TELEGRAM_BOT_TOKEN + "/sendMessage", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: E.TELEGRAM_CHAT_ID, text: text.slice(0, 3900), disable_web_page_preview: true }),
    });
  } catch (e) { console.log("telegram", e.message); }
}
export async function sb(path, opt = {}) {
  // 주소는 공개값이라 기본으로 넣어 둠 - 비밀키(SUPABASE_SERVICE_ROLE_KEY) 하나만 넣으면 바로 작동
  const url = E.SUPABASE_URL || "https://vxccyrwnrewsnbmgqiqd.supabase.co";
  if (!E.SUPABASE_SERVICE_ROLE_KEY) return null;
  const r = await fetch(url.replace(/\/$/, "") + "/rest/v1/" + path, {
    ...opt,
    headers: { apikey: E.SUPABASE_SERVICE_ROLE_KEY, Authorization: "Bearer " + E.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json", Prefer: "return=representation", ...(opt.headers || {}) },
  });
  const t = await r.text();
  if (!r.ok) throw new Error("Supabase " + r.status + " " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}
export async function ask(system, user, max = 900) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": E.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: E.SAFEY_TRIAGE_MODEL || "claude-haiku-4-5", max_tokens: max, system, messages: [{ role: "user", content: user }] }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error("Anthropic " + r.status + " " + JSON.stringify(j).slice(0, 200));
  return (j.content || []).map((c) => c.text || "").join("");
}
