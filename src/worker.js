import html from "./index.html";

// 척도(정수) 문항: [필드명, 최소, 최대]
const NUM = [
  ["overall", 1, 5], ["recommend", 0, 10], ["topicFit", 1, 5], ["practice", 1, 5],
  ["skillBefore", 1, 5], ["skillAfter", 1, 5], ["useNow", 1, 5],
  ["schedule", 1, 5], ["inPerson", 1, 5], ["support", 1, 5], ["peers", 1, 5],
];
// 선택형 문항: [필드명, 허용값]
const CHOICE = [
  ["level", ["너무 쉬웠다", "조금 쉬웠다", "적절했다", "조금 어려웠다", "너무 어려웠다"]],
  ["timeSaved", ["아직 없음", "주 1시간 미만", "주 1~3시간", "주 3~5시간", "주 5시간 이상"]],
  ["duration", ["짧았다", "적절했다", "길었다"]],
  ["next", ["참여하고 싶다", "멘토·도우미로 돕고 싶다", "아직 모르겠다", "참여하지 않겠다"]],
];
// 서술형 문항 (선택, 최대 2000자)
const TEXT = ["bestPart", "cases", "nextTopics", "improve"];

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

async function submit(request, env) {
  const len = Number(request.headers.get("Content-Length") || 0);
  if (len > 20000) return json({ ok: false, error: "too_large" }, 413);

  let body;
  try { body = await request.json(); } catch { return json({ ok: false, error: "bad_json" }, 400); }
  if (!body || typeof body !== "object") return json({ ok: false, error: "bad_body" }, 400);

  const row = {};
  for (const [k, min, max] of NUM) {
    const v = body[k];
    if (!Number.isInteger(v) || v < min || v > max) return json({ ok: false, error: "invalid_" + k }, 400);
    row[k] = v;
  }
  for (const [k, allowed] of CHOICE) {
    if (!allowed.includes(body[k])) return json({ ok: false, error: "invalid_" + k }, 400);
    row[k] = body[k];
  }
  for (const k of TEXT) {
    const v = body[k] == null ? "" : String(body[k]).trim();
    if (v.length > 2000) return json({ ok: false, error: "too_long_" + k }, 400);
    row[k] = v;
  }

  // 익명성: IP·브라우저 정보·정확한 제출 시각은 저장하지 않고 제출 월만 기록
  const now = new Date(Date.now() + 9 * 3600 * 1000); // KST
  const month = now.toISOString().slice(0, 7);

  await env.DB.prepare(
    "INSERT INTO responses (id, created_month, overall, recommend, topic_fit, level, practice, " +
      "skill_before, skill_after, use_now, time_saved, schedule, in_person, duration, support, peers, next, " +
      "best_part, cases, next_topics, improve) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)"
  ).bind(
    crypto.randomUUID(), month, row.overall, row.recommend, row.topicFit, row.level, row.practice,
    row.skillBefore, row.skillAfter, row.useNow, row.timeSaved, row.schedule, row.inPerson, row.duration,
    row.support, row.peers, row.next, row.bestPart, row.cases, row.nextTopics, row.improve
  ).run();

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/submit") {
      if (request.method !== "POST") return json({ ok: false, error: "method" }, 405);
      try { return await submit(request, env); }
      catch { return json({ ok: false, error: "server" }, 500); }
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return new Response(html, {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};
