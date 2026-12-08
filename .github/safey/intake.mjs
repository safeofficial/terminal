// 세이피 접수: 학회원 요청함(dev_inbox) · 새 GitHub 이슈를 읽고 → 필요성 · 영향 판단 → 이슈 · 라벨 · 텔레그램
import { gh, tg, sb, ask } from "./lib.mjs";

const SYS = `너는 SAFE Terminal(대학 금융 학회 터미널) 유지보수 담당 세이피다. 학회원 신고 하나를 읽고 JSON 하나만 답한다.
{"kind":"bug|data|display|feature|design|structure|question|duplicate|invalid",
 "severity":"P0|P1|P2|P3", "auto":true|false, "dup_of":이슈번호|null,
 "title":"짧은 제목 (40자 이내, 한국어)", "summary":"무엇이 문제인지 2문장", "impact":"누가 · 얼마나 영향받는지 1문장",
 "reason":"이렇게 판단한 이유 1문장"}
기준:
- P0 = 터미널이 안 열림 · 로그인 불가 · 모두가 쓰는 화면이 멈춤 / P1 = 주요 화면 일부 고장 · 숫자 틀림 / P2 = 일부 기능 · 표시 오류 / P3 = 사소함 · 개선 요청
- auto=true 는 버그 · 데이터 끊김 · 글자/표시 오류처럼 작고 분명한 수정일 때만.
- 기능 추가 · 디자인 변경 · 배치 변경 · 데이터 구조 변경 · 범위가 큰 수정은 auto=false (학회장 승인 필요).
- 모의투자 팀 대회 데이터(거래 · 팀 · 순위)를 바꾸거나 지우는 일이 조금이라도 걸리면 auto=false.
- 이미 열린 이슈와 같은 내용이면 kind=duplicate, dup_of 에 번호.
- 질문이나 사용법 문의면 kind=question, 내용이 없거나 장난이면 invalid.`;

const parse = (t) => { try { return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); } catch { return null; } };
const LBL = (t) => ["safey", "safey:" + (t.auto ? "auto" : "needs-approval"), "safey:" + t.severity, "safey:" + t.kind];
const KO = { auto: "자동 수정", "needs-approval": "학회장 승인 필요" };

const runs = []; // 접수 뒤 바로 돌릴 일 (자동 수정 / 수정 계획)
const open = await gh("/issues?state=open&labels=safey&per_page=50");
const openList = open.map((i) => "#" + i.number + " " + i.title).join("\n") || "(없음)";

async function triage(title, body, ctx) {
  const t = parse(await ask(SYS, `열린 이슈:\n${openList}\n\n신고 제목: ${title}\n신고 내용: ${body}\n화면 정보: ${JSON.stringify(ctx || {})}`));
  if (!t || !t.kind) throw new Error("판단 실패");
  return t;
}
function issueBody(t, src, body, ctx) {
  return `> 세이피 접수 · ${src}\n\n**판단** ${t.severity} · ${KO[t.auto ? "auto" : "needs-approval"]}\n- 문제: ${t.summary}\n- 영향: ${t.impact}\n- 이유: ${t.reason}\n\n**원문**\n\n${body}\n\n**화면 정보**\n\`\`\`json\n${JSON.stringify(ctx || {}, null, 1).slice(0, 1500)}\n\`\`\`\n\n` +
    (t.auto ? "자동 수정 대상 - 검사를 통과하면 바로 배포됩니다." : "학회장(또는 임원진)이 이 이슈에 `/승인` 이라고 댓글을 달면 고칩니다. 그 전에 Claude 가 수정 계획을 댓글로 남깁니다.");
}

// 1) 학회원 요청함
// 증명서 요청은 임원진이 설정에서 직접 처리하므로 빼고 읽음
let rows = [];
try { rows = (await sb("dev_inbox?status=eq.new&title=not.like." + encodeURIComponent("[증명서 요청]*") + "&order=created_at.asc&limit=10")) || []; } catch (e) { console.log(e.message); }
for (const x of rows) {
  try {
    const t = await triage(x.title || "", x.body || "", x.ctx);
    if (t.kind === "duplicate" && t.dup_of) {
      await gh(`/issues/${t.dup_of}/comments`, { method: "POST", body: JSON.stringify({ body: `같은 신고 1건 더 (${x.author_name || "학회원"}): ${x.body}` }) });
      await sb(`dev_inbox?id=eq.${x.id}`, { method: "PATCH", body: JSON.stringify({ status: "sent", note: "같은 내용 #" + t.dup_of, issue_url: `https://github.com/${process.env.GITHUB_REPOSITORY}/issues/${t.dup_of}` }) });
      continue;
    }
    if (t.kind === "question" || t.kind === "invalid") {
      await sb(`dev_inbox?id=eq.${x.id}`, { method: "PATCH", body: JSON.stringify({ status: "dropped", note: "세이피 판단: " + (t.kind === "question" ? "질문 - 세이피에게 물어보면 답합니다" : "내용 부족") }) });
      continue;
    }
    const is = await gh("/issues", { method: "POST", body: JSON.stringify({ title: t.title, body: issueBody(t, "학회원 요청함 #" + x.id + " · " + (x.author_name || ""), x.body || "", x.ctx), labels: LBL(t) }) });
    await sb(`dev_inbox?id=eq.${x.id}`, { method: "PATCH", body: JSON.stringify({ status: "sent", issue_url: is.html_url, note: `${t.severity} · ${KO[t.auto ? "auto" : "needs-approval"]} · ${t.summary}` }) });
    await tg(`[세이피 접수] #${is.number} ${t.title}\n${t.severity} · ${KO[t.auto ? "auto" : "needs-approval"]}\n영향: ${t.impact}\n${is.html_url}`);
    runs.push({ issue: is.number, job: t.auto ? "fix" : "plan" });
  } catch (e) { console.log("inbox", x.id, e.message); }
}

// 2) 임원진 · 설립자가 세이피로 바로 연 이슈 (safey 라벨이 아직 없는 것)
const fresh = await gh("/issues?state=open&per_page=30&sort=created&direction=desc");
for (const i of fresh) {
  // 이미 판단한 이슈(safey · safey:*)는 건너뜀. 자동화 시작 전에 열린 옛 요청은 손대지 않음
  if (i.pull_request || (i.labels || []).some((l) => l.name === "safey" || /^safey:/.test(l.name))) continue;
  if (Date.parse(i.created_at) < Date.parse("2026-12-08T03:00:00Z") || Date.now() - Date.parse(i.created_at) > 7 * 864e5) continue;
  try {
    const t = await triage(i.title, i.body || "", {});
    if (t.kind === "question" || t.kind === "invalid") { await gh(`/issues/${i.number}/labels`, { method: "POST", body: JSON.stringify({ labels: ["safey", "safey:" + t.kind] }) }); continue; }
    await gh(`/issues/${i.number}/comments`, { method: "POST", body: JSON.stringify({ body: `> 세이피 판단: ${t.severity} · ${KO[t.auto ? "auto" : "needs-approval"]}\n- 영향: ${t.impact}\n- 이유: ${t.reason}` + (t.auto ? "" : "\n\n학회장이 `/승인` 댓글을 달면 고칩니다.") }) });
    await gh(`/issues/${i.number}/labels`, { method: "POST", body: JSON.stringify({ labels: LBL(t) }) });
    await tg(`[세이피 접수] #${i.number} ${i.title}\n${t.severity} · ${KO[t.auto ? "auto" : "needs-approval"]}\n${i.html_url}`);
    runs.push({ issue: i.number, job: t.auto ? "fix" : "plan" });
  } catch (e) { console.log("issue", i.number, e.message); }
}
// 3) 접수한 것마다 작업 실행 (GITHUB_TOKEN 으로 만든 이슈는 이벤트가 안 생겨서 직접 실행)
for (const r of runs.slice(0, 5)) {
  try { await gh("/actions/workflows/safey.yml/dispatches", { method: "POST", body: JSON.stringify({ ref: "main", inputs: { job: r.job, issue: String(r.issue) } }) }); } catch (e) { console.log("dispatch", r.issue, e.message); }
}
console.log("intake done", rows.length, runs.length);
