// 세이피 자동 수정 검사: 바꾼 파일 · 줄 수 · 금지 패턴 · 문법
import { execSync } from "node:child_process";
const mode = process.argv[2] || "auto"; // auto | approved
const sh = (c) => execSync(c, { encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const files = sh("git status --porcelain").split("\n").filter(Boolean).map((l) => l.slice(3).trim());
const fail = (m) => { console.log("FAIL: " + m); process.exit(1); };
if (!files.length) fail("바뀐 파일이 없음");
for (const f of files) {
  if (/^\.github\/|^CLAUDE\.md$|^config\.js$|^supabase\//.test(f)) fail("수정 금지 파일: " + f);
  if (!/\.(js|html|css|json|md)$/.test(f)) fail("허용하지 않는 파일: " + f);
}
const diff = sh("git diff --unified=0");
const added = diff.split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++"));
const removed = diff.split("\n").filter((l) => l.startsWith("-") && !l.startsWith("---"));
const limit = mode === "approved" ? 1500 : 400; // 바뀐 줄 수 (긴 한 줄 파일은 글자 수도 봄)
const chars = added.join("").length;
if (added.length + removed.length > limit) fail("바뀐 줄이 너무 많음 " + (added.length + removed.length));
if (chars > (mode === "approved" ? 60000 : 20000)) fail("추가 글자가 너무 많음 " + chars);
const PROT = /(trades|teams|team_members|contest|strategies|strategy_runs|auto_runs)/;
for (const l of added) {
  if (/\.delete\(|DROP\s|TRUNCATE|ALTER\s+TABLE/i.test(l)) fail("삭제 · 구조 변경 코드");
  if (PROT.test(l) && /\.(insert|update|upsert|rpc)\(/.test(l)) fail("팀 대회 데이터를 건드리는 코드");
  if (/sk-ant-|service_role|SUPABASE_SERVICE/i.test(l)) fail("비밀키 문자열");
}
for (const f of files.filter((f) => f.endsWith(".js"))) {
  try { sh(`node --check "${f}"`); } catch (e) { fail("문법 오류: " + f); }
}
console.log("OK " + files.join(",") + " +" + added.length + " -" + removed.length);
