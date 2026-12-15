# 모여요 MVP PRD

> 기준: 승인된 기획서 `.claude/plans/dreamy-seeking-bumblebee.md`, 2026-12-15 시점 코드.
> 이 문서의 중심은 "이미 만든 목 데이터 UI를 Supabase 실데이터로 연결"하는 것이다. 새 화면 설계가 아니다.

## 1. 한 줄 요약

수영·헬스·친구 모임 주최자가 링크 하나로 참석 응답을 모으고, 같은 모임 안에서 공지·출석·N빵 정산까지 끝내는 모바일 웹앱(카카오 로그인, Supabase).

## 2. 문제와 목표

- 문제: 참석 여부는 카톡방에서 세고, 공지는 채팅에 묻히고, 정산은 수작업이다. 도구가 3~4개로 흩어진다.
- 목표: 주최자가 "모임 생성 → 링크 공유 → 응답 수집 → 출석 → 정산"을 앱 하나에서 끝낸다.
- 성공 기준 (소규모 실사용 테스트: 주최자 1명 + 참여자 3명 이상)
  - 링크 클릭부터 카카오 로그인, 참석 응답까지 3탭 이내로 끝나고, 로그인 후 원래 모임으로 돌아온다.
  - 정원 10명 모임에 동시에 12명이 참석을 눌러도 참석 10명 + 대기 2명으로 끝난다 (초과 0건).
  - 주최자가 비용을 입력하면 참여자별 보낼 돈/받을 돈이 즉시 나오고, 합계가 총 비용과 일치한다.

## 3. 범위

**포함 (MVP)**
- 카카오 로그인/로그아웃, 프로필 자동 생성(닉네임·프로필 이미지만)
- 모임 생성·수정·삭제, 공유 링크(`/e/[shareCode]`), 공유 문구 복사
- RSVP(참석/미정/불참), 정원 초과 시 대기, 자리가 나면 대기 1순위 자동 승격
- 공지(주최자 1개) + 댓글(작성자·주최자 삭제)
- 출석 체크 + 출석률, 모임별 출석 이력
- 정산: 비용 입력, 출석자 기준 N빵, 송금 완료 체크
- 모임 복제(다음 회차 생성), 내 모임 목록, 홈 피드

**제외 (나중에)**

| 항목 | 이유 |
|------|------|
| 카풀, 알림(알림톡/이메일), 반복 규칙 자동 생성 | 확정 결정. 2차 |
| 홈의 검색, 알림 벨, "연남동 근처 +3km" 지역 변경 | 목 UI의 동작 없는 자리표시. MVP는 위치 기반 탐색이 없다. 6장에서 처리 방침 명시 |
| 거리(`distanceKm`) 표시와 거리순 정렬 | 위치 데이터를 저장하지 않는다. 카드에서 거리 표시를 제거한다 |
| 취소선 정가(`originalFee`) | 아래 "가정"과 12장 참고. 실기능이 아니다 |
| 결제·송금 연동, 비회원 참여 | 계산과 체크 기록만. 로그인 필수 |
| 공동 주최자, 모임 공개 탐색, 참여율 통계, 캘린더 연동 | 2차 |

**가정 (질문 없이 정한 기본값)**
- 모임은 링크를 아는 로그인 사용자만 열 수 있다 (비공개 기본). 홈 피드는 "내가 만들었거나 응답한 모임"만 보여준다.
- RSVP 마감일(`rsvp_deadline`)은 MVP에서 뺀다. 모임 시작 시각이 지나면 응답을 잠근다. 폼에 마감 입력이 이미 없다.
- 모임은 하루 안에 끝난다(종료 > 시작). 자정을 넘기는 모임은 제외.
- 시간대는 `Asia/Seoul` 고정.
- `originalFee`(취소선 정가)는 목 데이터용 표시 값이다. 처리 방침은 12장에서 제안한다.
- 카드의 커버(이모지+그라데이션)는 DB에 저장하지 않고 `kind`와 `shareCode` 해시로 클라이언트에서 정한다. 이미지 업로드는 MVP 제외.

## 4. 사용자 스토리

| 우선순위 | 스토리 |
|----------|--------|
| P0 | 주최자로서 카카오로 로그인하고 싶다. 그래서 내 모임을 안전하게 관리한다. |
| P0 | 주최자로서 모임을 만들고 링크를 받고 싶다. 그래서 카톡방에 바로 공유한다. |
| P0 | 참여자로서 링크를 열고 로그인 후 바로 참석/미정/불참을 누르고 싶다. 그래서 빠르게 응답한다. |
| P0 | 주최자로서 정원을 정하고 싶다. 그래서 초과 인원은 자동으로 대기가 된다. |
| P1 | 주최자로서 공지를 쓰고 싶다. 그래서 변경 사항을 모두가 본다. |
| P1 | 참여자로서 댓글로 물어보고 싶다. 그래서 카톡방을 안 거쳐도 된다. |
| P1 | 주최자로서 출석을 체크하고 싶다. 그래서 실제 참석자 기준으로 정산한다. |
| P1 | 주최자로서 비용을 입력하고 싶다. 그래서 N빵 금액을 자동으로 받는다. |
| P1 | 참여자로서 내가 보낼/받을 돈을 보고 싶다. 그래서 헷갈리지 않는다. |
| P1 | 주최자로서 지난 모임을 복제하고 싶다. 그래서 정기 모임을 날짜만 바꿔 만든다. |

## 5. 기능 명세

### 5-1. 카카오 로그인 (P0, M1)
- 동작: "카카오로 시작하기" → Supabase OAuth(kakao) → `/auth/callback` → `next` 경로로 이동.
- 규칙
  - 비로그인으로 보호 경로 접근 시 `/login?next=<원래경로>`로 보낸다. 로그인 후 `next`로 복귀한다. `next`는 `/`로 시작하는 내부 경로만 허용한다 (open redirect 방지).
  - 첫 로그인 시 `profiles` 행을 DB 트리거로 만든다. 닉네임·프로필 이미지가 없으면 닉네임 "모여요 회원", 이미지는 이니셜 아바타.
  - 이메일 동의항목은 요구하지 않는다.
  - 로그아웃은 `/me`에서 한다.
- 수용 기준
  - [ ] 비로그인으로 `/e/abc123`을 열면 로그인 후 같은 모임 화면으로 돌아온다.
  - [ ] `?next=https://evil.com`은 무시하고 `/`로 보낸다.
  - [ ] 로그인 직후 `profiles`에 본인 행이 정확히 1개 있다.
  - [ ] 카카오 동의 화면에서 취소하면 `/login`에 "로그인을 취소했어요" 안내가 보인다.

### 5-2. 모임 생성·수정·삭제 (P0, M2)
- 동작: `EventForm` 제출 → `events` insert(+`share_code` 서버 발급) → `/e/[shareCode]`로 이동, 링크 복사 토스트.
- 규칙
  - 입력: 이름(2~40자), 유형(정기/번개), 날짜, 시작/종료, 장소(≤60자), 정원(2~200), 참가비(0 이상 정수), 소개(≤500자, 선택). 기존 `eventSchema` 재사용.
  - 추가 검증: 종료 > 시작, 과거 날짜 생성 불가(수정은 허용).
  - `share_code`: 8자 랜덤 영숫자, UNIQUE. 충돌 시 재시도. 목 데이터의 `swim-tue` 같은 슬러그는 시드용일 뿐이다.
  - 수정: 주최자만, `/e/[shareCode]/edit`에서 `EventForm` 재사용. 정원을 현재 참석자 수보다 낮춰도 기존 참석자는 유지하고 신규 참석만 대기가 된다.
  - 삭제: 주최자만, 확인 다이얼로그 후 하위 데이터(rsvps 등) cascade 삭제.
- 수용 기준
  - [ ] 제출 성공 시 `/e/[shareCode]`로 이동하고 주최자 본인이 `isHost`로 보인다.
  - [ ] 종료가 시작보다 빠르면 필드 오류가 나고 insert하지 않는다.
  - [ ] 제출 버튼 중복 탭 시 모임이 1개만 생긴다 (`isSubmitting` 동안 비활성).
  - [ ] 주최자가 아닌 사용자가 edit 경로로 접근하면 모임 상세로 돌려보낸다.
  - [ ] 존재하지 않는 `shareCode`는 404(`notFound`)다.

### 5-3. RSVP와 대기 (P0, M3) — 핵심 가치
- 동작: 하단 3버튼(참석/미정/불참) → RPC `respond_rsvp(event_id, status)` → 최종 상태 반환 → 화면 갱신.
- 규칙
  - 서버(RPC)가 정원을 판단한다. 클라이언트의 `isFull` 계산은 표시용일 뿐 신뢰하지 않는다.
  - 참석 요청 시 `going` 수가 정원 이상이면 `waitlist`로 저장한다. 이미 `going`인 사람이 다시 참석을 눌러도 상태 유지(중복 요청 안전).
  - `going` 사용자가 미정/불참으로 바꾸면 가장 먼저 대기한 `waitlist` 1명을 `going`으로 승격한다. 같은 트랜잭션에서 처리한다.
  - `waitlist` 사용자가 미정/불참으로 바꾸면 대기에서 빠진다.
  - 정원 계산에 이벤트 행 잠금(`SELECT ... FOR UPDATE`)을 쓴다.
  - 모임 시작 시각 이후에는 응답을 막는다.
- 빈/에러 상태: 응답 0건이면 "아직 응답이 없어요. 첫 번째로 참석해 보세요". 네트워크 실패 시 이전 상태로 되돌리고 토스트 "응답을 저장하지 못했어요".
- 수용 기준
  - [ ] 정원이 차면 참석 버튼 문구가 "대기 신청"으로 바뀐다 (현재 UI 동작 유지).
  - [ ] 정원 10명에 12명이 동시 요청해도 `going` 10, `waitlist` 2다.
  - [ ] `going` 1명이 불참으로 바꾸면 대기 1순위가 같은 시점에 `going`이 된다.
  - [ ] 응답 변경(참석 → 미정 → 참석)이 가능하고 `rsvps`에 행이 1개만 있다.
  - [ ] 시작 시각이 지난 모임은 3버튼이 비활성이고 "응답이 마감됐어요"가 보인다.

### 5-4. 공지·댓글 (P1, M4)
- 동작: 주최자는 공지 1개를 작성/수정/삭제. 참여자는 댓글 작성. 모임 참여 여부와 무관하게 로그인한 모임 열람자는 댓글을 쓸 수 있다.
- 규칙
  - 공지는 `events.notice` 단일 텍스트로 저장한다 (기획서의 `announcements` 테이블은 MVP에서 쓰지 않는다. UI도 단일 공지만 다룬다).
  - 댓글은 1~300자, 공백만 입력 불가. 삭제는 작성자와 주최자. **현재 UI에 삭제 버튼이 없으므로 추가한다.**
  - 시간 표기는 `created_at` 기반 상대 시간("10분 전")으로 계산한다.
- 수용 기준
  - [ ] 비주최자에게 공지 편집 버튼이 없다.
  - [ ] 댓글 등록 후 목록 맨 아래에 즉시 나타난다. 새로고침해도 유지된다.
  - [ ] 남의 댓글은 작성자·주최자에게만 삭제 버튼이 보인다.
  - [ ] 댓글 0건이면 "첫 댓글을 남겨 보세요"가 보인다.

### 5-5. 출석 체크·이력 (P1, M5)
- 동작: 주최자가 `going` 응답자 목록에서 탭으로 출석 토글. 출석률 = 출석 / 참석 응답자.
- 규칙
  - 대상은 `going`만. `waitlist`·미정은 제외. 현장 추가 참여자는 MVP 제외.
  - 토글은 즉시 저장하고 실패 시 롤백한다.
  - 이력: `/events` 탭의 모임 카드와 상세에서 모임별 출석률을 본다. 사람별 누적 출석 통계는 2차.
- 수용 기준
  - [ ] 비주최자는 체크 불가, 안내 문구가 보인다 (현재 UI 유지).
  - [ ] 토글 후 새로고침해도 출석 상태가 유지된다.
  - [ ] 참석 응답자 0명이면 "참석 응답자가 없어요"가 보인다.

### 5-6. 정산 (P1, M6)
- 동작: 주최자가 비용(항목명·금액·결제자) 추가 → 출석자 기준 N빵 → 참여자별 금액 표시 → 주최자가 송금 완료를 토글.
- 규칙
  - 금액은 정수 원. 비용 1~10,000,000원, 항목명 ≤30자. 기존 `expenseSchema` 재사용.
  - 비용 수정/삭제는 주최자만 (현재 UI에 삭제가 없으므로 추가).
  - 출석자 0명이면 정산을 계산하지 않고 "출석 체크를 먼저 해주세요"를 보여준다.
  - 결제자 선택지는 **출석자로 제한**한다. 현재는 참석 응답자(`going`) 전체라 출석하지 않은 결제자의 금액 처리가 모호하다.
  - 금액은 DB에 저장하지 않고 조회 시 `expenses`+`attendances`로 계산한다. `settlements`에는 송금 완료 여부(`paid`)만 저장한다.
  - 계산 규칙은 **열린 질문 1**에서 정한다. 아래는 추천안(순잔액) 기준이다.
- 추천 계산 규칙 (순잔액)
  - `총액 T`, 출석 인원 `N`, `share = floor(T / N)`, `나머지 r = T - share * N`.
  - 사람별 순잔액 = (본인이 결제한 합계) - share.
  - 양수는 "받을 돈", 음수는 "보낼 돈". 나머지 r원은 결제 합계가 가장 큰 사람이 부담한다(동률이면 먼저 결제한 사람). 그러면 순잔액 합계가 정확히 0이 된다.
  - 송금 상대 매칭: 보낼 돈이 큰 사람부터 받을 돈이 큰 사람에게 차례로 채운다 (송금 건수 최소화는 목표 아님).
  - 송금 완료 체크는 "보낼 돈" 대상자 행에 붙는다. 받는 사람 행은 상태 칩이 없다.
- 수용 기준
  - [ ] 모든 사람의 순잔액 합계가 0이다.
  - [ ] 결제자가 2명이어도 각자 "받을 돈/보낼 돈"이 하나로 나온다.
  - [ ] 비주최자가 송금 토글을 시도하면 서버가 거부한다 (RLS).
  - [ ] 정산 후 출석이나 비용이 바뀌어 금액이 달라지면 이미 완료 체크된 행 옆에 "금액이 변경됐어요" 표시가 뜬다.
  - [ ] 비용 0건이면 "아직 등록된 비용이 없어요" (현재 UI 유지).

### 5-7. 모임 복제 (P1, M7)
- 동작: 주최자가 상세의 "다음 회차로 복제하기" → `/events/new?clone=<shareCode>` → 제목·유형·장소·정원·참가비·소개를 채워 날짜만 새로 입력 → 새 모임 생성.
- 규칙
  - 복제한 모임은 `series_id`를 원본과 공유한다. 회차 수(`rounds`) = 같은 `series_id`의 모임 수.
  - 복제 원본이 내 모임이 아니면 복제 불가 (404 처리).
  - 공지·댓글·응답·정산은 복사하지 않는다.
- 수용 기준
  - [ ] 복제로 만든 모임의 회차 표시가 원본보다 1 크다.
  - [ ] 남의 모임 `clone` 파라미터를 넣으면 빈 폼으로 열린다.

### 5-8. 홈·내 모임·정산 탭 (P1, M2~M6에 걸쳐 연결)
- 홈(`/`): 다가오는 내 모임(주최 + 응답한 모임). 섹션 구성(바로참석/오늘·내일/정기/번개)은 현재 UI 유지. 데이터가 없으면 빈 상태와 "모임 만들기" CTA.
- 내 모임(`/events`): "내가 만든 모임"/"참여 중인 모임". 현재 UI 유지.
- 정산(`/settlements`): 비용이 있는 내 모임 목록. 각 행에 "내가 받을/보낼 금액" 표시.
- 수용 기준
  - [ ] 로그인한 사용자에게는 본인 관련 모임만 보인다.
  - [ ] 모임이 0개면 3개 화면 모두 빈 상태가 보인다.

## 6. 화면/흐름

| 경로 | 화면 | 현재 | 실데이터 연결 시 변경 |
|------|------|------|----------------------|
| `/login` | 카카오 로그인 | 없음 | 신규. `/me`의 준비 중 버튼 대체 |
| `/auth/callback` | OAuth 콜백 | 없음 | 신규 라우트 핸들러 |
| `/` | 홈 피드 | 목 | 내 모임 기반. 아래 자리표시 처리 |
| `/events` | 내 모임 | 목 | 쿼리 연결 |
| `/settlements` | 정산 목록 | 목 | 순잔액 표시 |
| `/me` | 내 정보 | 로그인 유도 | 프로필 + 로그아웃 |
| `/events/new` | 만들기/복제 | 폼만 | insert 연결 |
| `/e/[shareCode]` | 모임 상세 4탭 | 목 | 전면 연결 |
| `/e/[shareCode]/edit` | 모임 수정 | 없음 | 신규 (주최자만) |

**동작 없는 자리표시 처리 방침**
- 알림 벨: 버튼을 숨긴다. 클릭해도 반응 없는 버튼은 오작동처럼 보인다. 2차에 복귀.
- 지역 변경 박스("연남동 근처 +3km"): 제거하고 "내 모임" 제목으로 대체. 위치 기반 탐색은 MVP 범위가 아니다.
- 검색: 현재 홈에는 검색 입력이 없다. MVP에 넣지 않는다.
- 홈 제목 "발견"은 "내 모임"으로 바꾸는 것을 추천한다 (탐색 기능이 없으므로). 사용자 확정 필요 (열린 질문 3).

**상태 정의**: 모든 데이터 화면에 로딩(스켈레톤), 빈, 에러(재시도 버튼)를 둔다. 권한 없음은 상세에서 편집 UI를 숨기는 방식이다.

## 7. 데이터 모델 (Supabase / Postgres)

기획서 모델에서 **구현된 UI에 맞춰 바뀐 부분**: `fee`, `ends_at`, `series_id`, `notice` 추가 / `announcements`, `rsvp_deadline`, `cloned_from`, `settlements.amount_due` 제외.

```sql
profiles    (id uuid PK -> auth.users.id, nickname text, avatar_url text, created_at)

events      (id uuid PK, host_id uuid -> profiles, share_code text UNIQUE NOT NULL,
             series_id uuid NOT NULL,            -- 복제 시 원본 승계, 최초 생성은 신규 uuid
             title text, description text, kind text CHECK (regular|oneoff),
             starts_at timestamptz, ends_at timestamptz CHECK (ends_at > starts_at),
             location text, capacity int CHECK (capacity >= 2),
             fee int DEFAULT 0 CHECK (fee >= 0),
             notice text NULL, created_at)

rsvps       (event_id -> events ON DELETE CASCADE, user_id -> profiles,
             status text CHECK (going|maybe|not_going|waitlist),
             status_changed_at timestamptz,       -- 대기 순서 기준
             PK(event_id, user_id))

comments    (id uuid PK, event_id, author_id, body text CHECK (1..300), created_at)

attendances (event_id, user_id, attended bool, PK(event_id, user_id))

expenses    (id uuid PK, event_id, payer_id -> profiles, title text,
             amount int CHECK (amount > 0), created_at)

settlements (event_id, user_id, paid bool, paid_at timestamptz, PK(event_id, user_id))
```

TS 타입(`src/types/event.ts`)과의 매핑: `dayLabel`, `time`, `isHost`, `myStatus`, `rounds`, `attendees`는 서버/쿼리 단에서 파생한다. `emoji`, `cover`, `summary`, `distanceKm`, `dayOffset`, `originalFee`는 DB 컬럼이 아니다 (`summary`는 `description` 첫 줄로 대체하거나 카드에서 제거).

**RLS 규칙**
- `profiles`: 로그인 사용자 select, 본인만 update.
- `events`: `share_code`를 아는 로그인 사용자가 select(상세는 RPC `get_event_by_code`). insert/update/delete는 `host_id = auth.uid()`.
- `rsvps`: 같은 모임 열람자 select. 쓰기는 RPC `respond_rsvp`만 (직접 insert/update 금지).
- `comments`: 로그인 사용자 insert(본인 id), 작성자 또는 주최자 delete.
- `attendances`, `expenses`, `settlements`: select는 같은 모임 열람자, 쓰기는 주최자만.
- 홈/내 모임 목록: 내가 `host_id`이거나 `rsvps`에 행이 있는 모임만 조회.

## 8. 기술 메모

- 스택(기존 유지): Next.js App Router, Tailwind v4, Zustand, TanStack Query, react-hook-form + zod. 신규는 `@supabase/ssr`, `@supabase/supabase-js`.
- 패키지는 `yarn add`만 사용한다 (npm 금지).
- 데이터 접근: 읽기는 Server Component에서 `createServerClient`로 직접 조회. 쓰기(RSVP, 출석, 댓글, 비용)는 Server Action 또는 Route Handler + `useMutation`. 현재 `EventDetail`의 `useState` 낙관적 갱신은 `useMutation`의 optimistic update로 교체한다.
- 추가/변경 파일
  - 신규: `src/lib/supabase/{client,server}.ts`, `src/middleware.ts`, `src/app/login/page.tsx`, `src/app/auth/callback/route.ts`, `src/app/(app)/(full)/e/[shareCode]/edit/page.tsx`, `supabase/migrations/*.sql`
  - 변경: `src/lib/mock-data.ts`(제거 또는 시드 전용), `src/lib/settlement.ts`(순잔액), `src/lib/validations.ts`(종료>시작), `EventDetail/EventPanels/EventForm/HomeFeed/EventCard`, `(tabs)/me/page.tsx`, `src/types/event.ts`
- 환경변수: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`. 서비스 롤 키는 클라이언트에 노출하지 않는다.
- 카카오 현실적 제약
  - 카카오 개발자 콘솔에서 앱 등록, Redirect URI에 Supabase 콜백 URL 등록이 필요하다.
  - 닉네임·프로필 이미지는 기본 제공. 이메일은 비즈앱 전환이 필요하므로 요구하지 않는다. Supabase 카카오 provider가 기본으로 이메일 scope를 요청하는지는 M0에서 확인한다. 요청하면 동의항목 오류가 날 수 있다.
  - 사용자 수가 늘면 비즈앱·검수가 필요할 수 있다 (MVP 테스트 규모에서는 불필요한 것으로 가정, 확인 필요).
- 함정 (`project_ui-gotchas.md`)
  - `(app)/layout.tsx`의 `app-shell` 클래스를 지우면 바텀시트가 옆으로 밀린다.
  - `Dialog`의 `side` 변형, 가로 스크롤의 `scroll-px-4`를 건드릴 때 주의한다.
  - `next.config.js`의 `outputFileTracingRoot`를 지우지 않는다.
- 검증: 테스트 러너가 없으므로 `yarn dev` + Playwright MCP/Claude in Chrome으로 5장 수용 기준을 순서대로 재현한다. 동시 RSVP는 SQL 스크립트로 병렬 호출해 확인한다. RLS는 두 계정(주최자/참여자)으로 확인한다.

## 9. 구현 순서

기획서 M0–M7과 같다. 각 항목은 1~2시간 단위다. 총합이 1~2주(1인) 안에 들도록 M0–M1 후 바로 M2로 이어간다.

**M0. Supabase + 카카오 준비** (선행: 열린 질문 2 확정)
1. Supabase 프로젝트 생성, `.env.local` 설정
2. 카카오 앱 등록, Redirect URI, 동의항목(닉네임·이미지) 설정, Supabase 카카오 provider 연결
3. `@supabase/ssr` 설치, `lib/supabase/{client,server}.ts` 작성
4. 마이그레이션 1차: 7장 테이블, RLS, `profiles` 트리거, RPC 골격

**M1. 카카오 로그인**
5. `/login`, `/auth/callback`, `next` 복귀 처리
6. `middleware.ts` 세션 갱신 + 보호 경로 리다이렉트
7. `/me` 프로필·로그아웃 연결

**M2. 모임 CRUD + 목록**
8. 종료>시작 검증 추가, `EventForm` insert 연결, `share_code` 발급
9. `/e/[shareCode]` 읽기 연결 (404 포함), `ShareButton` 실링크
10. `/events`, 홈 피드 쿼리 연결, 자리표시 제거(6장)
11. `/e/[shareCode]/edit`, 삭제

**M3. RSVP + 대기**
12. RPC `respond_rsvp`(잠금, 대기, 승격) 작성
13. `EventDetail` RSVP를 mutation으로 교체, 참여자 현황·정원 게이지 실데이터화
14. 동시 요청 테스트

**M4. 공지·댓글**
15. 공지 저장(`events.notice`), 댓글 insert/select
16. 댓글 삭제 UI 추가

**M5. 출석**
17. 출석 토글 저장, 출석률 계산 연결

**M6. 정산**
18. `settlement.ts`를 확정된 규칙으로 교체 + 순수 함수 단위 검증(합계 0)
19. 비용 insert/삭제, 결제자 선택지를 출석자로 제한
20. 송금 완료 토글 저장, `/settlements` 목록 연결

**M7. 복제·마감 점검**
21. 복제(`series_id` 승계, 회차 표시)
22. 빈/로딩/에러 상태, 모바일 폭 점검, `originalFee` 제거, 목 데이터 정리

## 10. 열린 질문

1. **정산 규칙을 순잔액(받을 돈/보낼 돈)으로 바꿀까요?** 
   - 현재: 출석자 기준 `floor(총액/N)`, 결제자는 0원 부담으로 표시. 결제자가 여럿이면 "누가 누구에게 얼마"가 안 나오고 나머지(r원) 처리 기준도 코드(결제자 부담)와 화면 문구가 모호하다.
   - **추천: 순잔액 방식으로 변경** (5-6의 규칙). 이유: 결제자가 2명 이상이어도 합계가 0이 되어 정확하고, 코드 변경이 `settlement.ts`와 정산 패널 표시에 한정된다.
   - 대안: 현재 방식 유지(결제자 1명 가정, 비용 입력 시 결제자를 모임당 1명으로 제한). 구현은 가장 빠르지만 "아침 식사는 다른 사람이 계산" 같은 흔한 경우를 막는다.
2. **지금 바로 M0–M1(Supabase 프로젝트 + 카카오 로그인)로 진행할까요?** 추천: 진행. UI가 이미 완성돼 있어 남은 위험이 모두 연동에 있고, 카카오 앱 등록은 외부 설정이라 먼저 해둘수록 좋다. 선행 필요: Supabase 프로젝트와 카카오 개발자 계정.
3. **홈 피드를 "내 모임" 기반으로 바꿀까요(제목 "발견" → "내 모임")?** 추천: 예. 모임이 링크 기반 비공개라 "발견"할 공개 목록이 없다. 공개 모임 탐색은 2차.
4. **`originalFee`(취소선 정가)를 어떻게 할까요?** 추천: 제거. 아래 12장 참고. (보류 시 M7까지 목 UI에 남기되 실데이터 카드에는 안 나온다.)

## 11. 참고: 목 UI와 PRD의 불일치 요약

| 목 UI 현재 | PRD 방침 |
|-----------|----------|
| 거리(km), 지역 박스, 알림 벨 | 제거 (6장) |
| 결제자 = `going` 응답자 | 출석자로 제한 |
| 댓글/비용 삭제 UI 없음 | 추가 |
| 모임 수정 화면 없음 | `/e/[shareCode]/edit` 추가 |
| 종료>시작 검증 없음 | 추가 |
| `announcements` 테이블 | `events.notice` 단일 컬럼 |
| `settlements.amount_due` 저장 | 조회 시 계산, `paid`만 저장 |

## 12. `originalFee` 처리 제안

- 사실: `MeetingEvent.originalFee`는 목 데이터에만 있고 폼·스키마·기획서 어디에도 없다. `EventCard.tsx`에서 회색 취소선 정가로 표시되는 럭키밀 스타일 연출용 값이다. MVP 기능이 아니다.
- 제안: M7에서 `types/event.ts`에서 필드를 삭제하고 `EventCard`의 취소선 렌더링을 제거한다. 카드 가격은 `fee`만 굵게 표시, 0원이면 "무료".
- 이유: 모임 참가비에 "정가"의 의미가 없고, 실데이터에 값이 없어 영원히 비어 있는 UI가 된다. 디자인 톤(굵은 가격)은 유지된다.
- 주의: 사용자가 이전에 "취소선 박스를 회색으로"라고 한 말이 공지 편집의 "취소" 버튼인지 이 취소선 가격인지 확인되지 않았다 (`feedback_ui-direction.md`). 제거 전에 사용자에게 한 번 더 확인한다.
