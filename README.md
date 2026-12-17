# AI 스터디 2기 만족도 조사

안양대학교 전산정보원 AI 스터디 2기 멤버 대상 익명 만족도 조사 페이지.

- 화면: `src/index.html`
- 서버(저장 API): `src/worker.js` — `POST /api/submit` 응답을 검증해 D1에 저장
- DB: Cloudflare D1 `ai-study-survey-db` (`schema.sql`)
- 배포: Cloudflare Workers (`wrangler.toml`)

## 익명성

이름·소속을 묻지 않으며, IP·브라우저 정보·정확한 제출 시각을 저장하지 않는다. 제출 월(YYYY-MM)만 기록한다.
같은 기기에서 제출하면 완료 화면이 유지되며(localStorage), 완료 화면의 "새 응답 작성" 버튼으로 다음 응답자가 이어서 응답할 수 있다. 중복 제출을 막는 장치는 아니다.

## 배포

```bash
npx wrangler deploy
```

## 결과 조회

```bash
npx wrangler d1 execute ai-study-survey-db --remote --command "SELECT COUNT(*) FROM responses"
```
