-- AI 스터디 2기 만족도 조사 응답 테이블 (Cloudflare D1)
-- 익명 조사: 이름·소속·IP·정확한 제출 시각은 저장하지 않음
CREATE TABLE IF NOT EXISTS responses (
  id TEXT PRIMARY KEY,
  created_month TEXT NOT NULL,
  overall INTEGER, recommend INTEGER, topic_fit INTEGER, level TEXT, practice INTEGER,
  skill_before INTEGER, skill_after INTEGER, use_now INTEGER, time_saved TEXT,
  schedule INTEGER, in_person INTEGER, duration TEXT, support INTEGER, peers INTEGER, next TEXT,
  best_part TEXT, cases TEXT, next_topics TEXT, improve TEXT
);
