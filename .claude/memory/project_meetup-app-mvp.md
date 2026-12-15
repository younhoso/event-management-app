---
name: project-meetup-app-mvp
description: 모임 관리 앱("모여요") MVP의 확정 결정, 구현 현황(목 데이터 UI 완료, 백엔드 미착수), 사용자 답변을 기다리는 미결 사항
metadata:
  type: project
---

이 저장소는 스타터 키트 위에 **모임 이벤트 관리 앱 "모여요"** MVP를 만드는 중이다. 기획서는 `.claude/plans/dreamy-seeking-bumblebee.md`(승인됨).

**확정된 결정 (2026-12-15 기준)**
- 핵심 가치는 RSVP(참석 응답). 정기 모임과 일회성 모임 모두 지원.
- 인증은 카카오 로그인(주최자·참여자 모두), 백엔드는 Supabase.
- MVP 기능: RSVP, 공지+댓글, 출석 체크/이력, 정산(N빵). 카풀과 알림은 2차로 미룸.
- 정기 모임은 반복 규칙 없이 "복제"로 다음 회차 생성. 알림 없이 공유 링크만 사용.

**현재 구현 상태**
- 모바일 퍼스트 UI 전부 **목 데이터**(`src/lib/mock-data.ts`)로 완성: 홈 피드, 모임 상세(개요/공지·댓글/출석/정산), 모임 만들기·복제, 내 모임, 정산, 내 정보.
- Supabase 연동, 카카오 로그인(M0–M1)은 **아직 시작 안 함**. 로드맵은 `docs/ROADMAP.md`의 M0–M7.
- 검색·알림·지역 변경 버튼은 동작 없는 자리표시.

**문서 (2026-12-15 작성)**: `docs/PRD.md`(주 명세, 기획서보다 우선)와 `docs/ROADMAP.md`(M0–M7 체크리스트, 합계 22~44시간 추정). `prd-writer` 에이전트로 만들었고 `prd-validator` 검증은 아직 안 했다. PRD는 기획서와 달리 공지를 `events.notice` 컬럼으로 저장하고 `announcements` 테이블, `rsvp_deadline`, `settlements.amount_due`를 뺐다.

**미결 사항 (사용자 답변 대기, 로드맵의 "착수 전 결정")**
- A. 정산을 순잔액(받을 돈/보낼 돈)으로 바꿀지 — PRD 추천은 변경. 현재 `src/lib/settlement.ts`는 결제자 0원 단순화라 결제자가 여럿이면 모호. M6을 막고, 늦어도 M3 종료 전 결정.
- B. 지금 M0–M1(Supabase + 카카오 로그인)로 진행할지 — PRD 추천은 진행. 가장 먼저 필요한 답. Supabase 프로젝트 생성과 카카오 앱 등록은 사용자가 직접 해야 한다.
- C. 홈 제목 "발견"을 "내 모임"으로 바꾸고 내 모임 기준 피드로 할지 — 추천은 예.
- D. `originalFee`(취소선 정가, 표시용 임의 값) 제거 여부 — 추천은 제거. 단 사용자의 "취소선 박스를 회색으로"가 이 가격이었는지 확인 전이다([[feedback-ui-direction]]).

**Why:** 사용자가 단계별 진행을 원했고, 두 결정이 다음 작업의 방향을 가른다.
**How to apply:** 다음 세션에서 이어서 작업할 때 A–D, 특히 B를 먼저 다시 확인한다. Supabase 작업은 `nextjs-supabase-dev` 에이전트를 쓴다. 서브에이전트로 `prd-writer`, `prd-validator`, `nextjs-project-init`, `ui-markup-specialist`도 `.claude/agents/`에 만들어 두었다.
