# 모임 이벤트 관리 앱 MVP 기획서

## 1. Context

**문제**: 수영·헬스·친구 모임의 주최자는 공지, 참여자 파악, 출석, 정산을 카톡방·엑셀·메모로 흩어서 처리한다. 누가 오는지 불분명하고, 공지는 채팅에 묻히고, 모임 후 N빵 정산은 수작업이다.

**MVP 가설**: "링크 하나로 참석 여부를 모으고, 그 모임에 공지·출석·정산이 붙어 있으면 주최자는 카톡방 밖의 도구를 하나로 줄인다."

**확정된 결정 (사용자 답변)**

| 항목 | 결정 |
|------|------|
| 1순위 가치 | 참여자 관리 (RSVP) |
| 타깃 | 정기 운동 모임 + 일회성 친구 모임 모두 |
| 인증 | 카카오 로그인 (주최자·참여자 모두) |
| 백엔드 | Supabase (Postgres + Auth + RLS) |
| 포함 기능 | RSVP, 공지+댓글, 출석 체크/이력, 정산(N빵) |
| 제외(2차) | 카풀, 알림(이메일/알림톡), 반복 규칙 자동 생성 |
| 정기 모임 | 지난 모임 **복제**로 다음 회차 생성 |
| 알림 | 없음. 주최자가 공유 링크를 카톡방에 직접 전달 |
| 산출물 | 기획서 + 화면 흐름 + 데이터 모델 (이 문서) |

> 카풀을 제외한 이유: 사용자가 MVP 범위에서 선택하지 않았다. 원래 요청에는 있었으므로 2차 1순위 후보로 둔다.

## 2. 사용자와 핵심 시나리오

- **주최자 (Host)**: 모임을 만들고 응답·출석·비용을 관리한다.
- **참여자 (Member)**: 링크로 들어와 카카오 로그인 후 응답하고, 공지·댓글을 보고, 정산 금액을 확인한다.

**핵심 플로우 (Happy path)**
1. 주최자가 카카오 로그인 → 모임 생성(제목/일시/장소/정원/마감) → 공유 링크 복사
2. 카톡방에 링크 공유 → 참여자가 열고 카카오 로그인 → 참석/불참/미정 응답
3. 주최자가 공지 작성, 참여자는 댓글로 문의
4. 모임 당일 주최자가 출석 체크
5. 모임 후 주최자가 비용 입력 → 출석자 기준 1/N 자동 계산 → 참여자별 송금 완료 체크
6. 정기 모임은 "복제" 버튼으로 다음 회차 생성

## 3. 기능 명세와 우선순위

**P0 (없으면 출시 불가)**
- 카카오 로그인/로그아웃, 프로필 자동 생성(닉네임·프로필 이미지)
- 모임 CRUD: 제목, 설명, 일시, 장소(텍스트), 정원, 응답 마감, 모임 유형 태그(정기/일회성 표시용)
- 공유 링크(`/e/[shareCode]`)와 링크 복사 버튼
- RSVP: 참석/불참/미정, 정원 초과 시 대기(waitlist) 처리, 응답 변경 가능
- 참여자 현황: 참석 N / 불참 N / 미정 N, 이름 목록

**P1 (MVP 가치를 완성)**
- 공지: 주최자가 작성(상단 고정 1개), 참여자는 읽기
- 댓글: 모임 페이지 하단, 작성자·주최자만 삭제
- 출석 체크: 주최자가 참석 응답자 대상으로 체크, 현장 추가 참여자 허용 안 함(MVP)
- 정산: 비용 항목 입력(항목명/금액/결제자), 출석자 기준 1/N 계산, 참여자별 송금 완료 토글
- 모임 복제: 제목·설명·장소·정원 유지, 일시만 새로 입력

**P2 (2차 이후)**: 카풀, 이메일/알림톡 알림, 반복 규칙, 멤버 그룹(모임방) 개념, 참여율 통계 대시보드, 캘린더 연동

**범위 가드레일**
- 비회원 참여 불가 (카카오 로그인 필수)
- 결제/송금 연동 없음 (정산은 계산과 체크 기록만)
- 정산 N빵은 **정수 원 단위, 나머지는 결제자가 부담**하는 규칙으로 고정

## 4. 화면 흐름

```
[랜딩 /] ──로그인──> [내 모임 /events]
                        ├─ [모임 만들기 /events/new]
                        └─ [모임 상세 /e/[shareCode]]  ← 공유 링크 진입점
                              ├─ 탭: 개요 (정보 + RSVP 버튼 + 참여자 현황)
                              ├─ 탭: 공지·댓글
                              ├─ 탭: 출석 (주최자만 편집)
                              ├─ 탭: 정산
                              └─ [모임 수정 /e/[shareCode]/edit] (주최자만)
```

링크로 비로그인 접근하면 `/login?next=/e/[shareCode]`로 이동 후 복귀한다.

| 화면 | 주 사용자 | 핵심 요소 |
|------|-----------|-----------|
| 랜딩 | 전체 | 서비스 소개, 카카오 로그인 버튼 |
| 내 모임 | 전체 | "내가 만든 모임" / "참여 중인 모임" 목록, 새 모임 CTA |
| 모임 만들기/수정 | 주최자 | react-hook-form + zod 폼, 복제 진입 |
| 모임 상세 - 개요 | 전체 | 일시·장소, RSVP 3버튼, 정원 게이지, 응답자 목록 |
| 공지·댓글 | 전체 | 고정 공지, 댓글 스레드 |
| 출석 | 주최자 | 참석자 체크리스트, 출석률 |
| 정산 | 전체 | 비용 목록, 1/N 금액, 송금 완료 토글 |

## 5. 데이터 모델 (Supabase / Postgres)

```
profiles      (id uuid PK = auth.users.id, nickname, avatar_url, created_at)

events        (id uuid PK, host_id → profiles, share_code text UNIQUE,
               title, description, starts_at timestamptz, location,
               capacity int NULL, rsvp_deadline timestamptz NULL,
               kind enum('regular','oneoff'), cloned_from → events NULL,
               created_at)

rsvps         (id, event_id → events, user_id → profiles,
               status enum('going','not_going','maybe','waitlist'),
               updated_at, UNIQUE(event_id, user_id))

announcements (id, event_id, author_id, body, pinned bool, created_at)

comments      (id, event_id, author_id, body, created_at)

attendances   (event_id, user_id, attended bool, PK(event_id, user_id))

expenses      (id, event_id, payer_id → profiles, title, amount int, created_at)

settlements   (event_id, user_id, amount_due int, paid bool, paid_at,
               PK(event_id, user_id))
```

**RLS 원칙**
- `events`: 로그인 사용자는 `share_code`를 아는 경우 읽기 가능(조회는 RPC 또는 share_code 조건), 쓰기는 `host_id = auth.uid()`
- `rsvps`: 본인 행만 insert/update, 같은 이벤트 참여자는 select
- `announcements`/`expenses`/`attendances`/`settlements` 쓰기: 이벤트 주최자만
- `settlements.paid` 토글: 주최자만 (MVP는 주최자가 입금 확인)
- `comments`: 작성자 insert/delete, 주최자 delete

**정원 초과 처리**: RSVP 응답은 DB 함수(RPC)에서 `going` 수를 세어 정원 초과 시 `waitlist`로 저장해 동시성 문제를 서버에서 막는다.

## 6. 구현 로드맵 (현재 Next.js 코드베이스 기준)

이 저장소는 Next.js(App Router) + Tailwind v4 + shadcn 스타일 `src/components/ui/` + Zustand + TanStack Query + react-hook-form/zod가 이미 있다. 백엔드 연동만 신규다.

| 단계 | 내용 | 주요 파일 |
|------|------|-----------|
| M0 | Supabase 프로젝트 생성, 카카오 앱 등록(Redirect URI, 동의항목), `@supabase/ssr` 설치 | `src/lib/supabase/{client,server}.ts`, `.env` |
| M1 | 카카오 로그인, `/auth/callback`, 미들웨어, 프로필 트리거 | `src/app/login`, `src/middleware.ts` |
| M2 | 모임 CRUD + 공유 링크 + 내 모임 목록 | `src/app/events/**`, `src/lib/validations.ts`(zod 스키마 추가) |
| M3 | RSVP + 정원/대기, 참여자 현황 | `src/app/e/[shareCode]/page.tsx`, RPC |
| M4 | 공지·댓글 | `src/components/events/*` |
| M5 | 출석 체크 | 출석 탭 |
| M6 | 정산(1/N 계산, 송금 체크) | 정산 탭, 계산 유틸 `src/lib/settlement.ts` |
| M7 | 모임 복제, 빈 상태/에러/모바일 점검 | 전반 |

재사용: `cn`(`src/lib/utils.ts`), `ui/` Radix 래퍼(Dialog/Tabs/Select), `sonner` Toaster, `QueryProvider`, `src/app/examples/form/page.tsx`의 폼 패턴. 새 화면은 `add-page`, 새 컴포넌트는 `add-component` 스킬 사용.

## 7. 성공 지표 (MVP 검증)

- 활성화: 모임 생성 후 24시간 내 응답자 3명 이상인 비율
- 핵심 가치: 생성된 모임 중 RSVP가 정원/예상 인원의 70% 이상 모인 비율
- 리텐션: 첫 모임 후 30일 내 "복제"로 2회차를 만든 주최자 비율
- 정산 사용: 출석 체크한 모임 중 정산까지 완료한 비율

## 8. 리스크와 미결 사항

- **카카오 로그인 심사**: 비즈앱 전환 없이는 이메일 동의항목을 못 받는다. MVP는 닉네임·프로필 이미지만 사용하고 이메일은 요구하지 않는다.
- **참여 전환율**: 모두 로그인 필수라 링크 클릭 → 응답 이탈이 생길 수 있다. 로그인 후 즉시 원래 모임으로 복귀시켜 이탈을 줄인다.
- **알림 없음**: 마감 임박 독려가 불가하다. 대신 "공유 문구 복사" 버튼(제목/일시/링크 포맷)으로 주최자의 카톡 공유를 돕는다.
- **미결**: 모임 비공개/공개 노출 정책, 한 모임당 공동 주최자 허용 여부 (기본값: 주최자 1명, 2차에서 검토)

## 9. 검증 방법

기획 산출물이므로 구현 전 검증은 다음과 같다.
1. 위 시나리오 6단계를 종이/Figma 와이어프레임으로 따라가며 막히는 지점 확인
2. 주최자 1명과 참여자 2~3명 대상 링크 공유 테스트(프로토타입)로 로그인 이탈 확인
3. 구현 단계에서는 `yarn dev`로 띄워 Playwright MCP 또는 Claude in Chrome으로 M1~M6 플로우를 순서대로 재현. 테스트 러너가 없으므로 수동/브라우저 자동화로 검증
