---
name: orchestrate-milestone
description: ROADMAP 마일스톤(M0~M7 목 데이터 단계)을 서브에이전트 여러 개에 병렬로 나눠 구현하고 검증합니다. 메인 대화가 오케스트레이터가 되어 파일 소유권을 배정하고, 같은 응답에서 여러 Agent를 동시에 띄웁니다. 사용 예 - /orchestrate-milestone M0
---

# 마일스톤 병렬 오케스트레이션

인자: 마일스톤 번호 (예: `M0`). 대상은 목 데이터 단계(M0~M7)다. M8 이후는 `nextjs-supabase-dev` 단독으로 진행하고 이 스킬을 쓰지 않는다.

**오케스트레이터는 메인 대화(이 세션)다.** 서브에이전트는 다른 서브에이전트를 부르지 않는다. 모든 Agent 호출과 결과 통합은 여기서 한다.

## 팀

| 에이전트 | 역할 | 주로 소유하는 파일 |
|----------|------|-------------------|
| `mock-feature-dev` | 스토어, 핸들러, 화면 연결, 가드 | `src/stores/*`, `src/types/event.ts`, 라우트 `page.tsx`, 컴포넌트의 로직 부분 |
| `domain-logic-dev` | 순수 함수(RSVP, 정산, zod) | `src/lib/rsvp.ts`, `src/lib/settlement.ts`, `src/lib/validations.ts` |
| `ui-markup-specialist` | 정적 마크업, 빈/로딩/에러의 모습 | 지정된 컴포넌트의 JSX/스타일 |
| `ux-qa-verifier` | 브라우저 검증 (읽기 전용) | 없음 |
| `code-reviewer` | 변경 코드 리뷰 | 없음 |

## 절차

1. **계획 읽기**: `docs/ROADMAP.md`에서 해당 마일스톤의 작업/완료 기준/위험을 읽는다. 선행 조건(결정 A~D, 이전 마일스톤)이 비어 있으면 **착수하지 말고 사용자에게 먼저 묻는다.**
2. **쪼개기**: 작업 항목을 에이전트별로 나누고, **파일 단위 소유권 표**를 만든다. 한 파일은 한 웨이브에서 한 에이전트만 수정한다. 같은 컴포넌트(예: `EventPanels.tsx`)를 두 에이전트가 건드려야 하면 병렬로 하지 말고 순서를 정하거나 파일을 나눈다.
3. **계약 먼저 (웨이브 0, 순차)**: 병렬 작업이 공유하는 타입과 스토어 시그니처가 아직 없으면 `mock-feature-dev` 하나로 먼저 만든다. 이 계약이 있어야 나머지가 서로 기다리지 않는다.
4. **구현 (웨이브 1, 병렬)**: 서로 의존하지 않는 에이전트를 **한 응답에서 동시에** Agent로 띄운다 (`run_in_background`로 두고 알림을 기다린다). 각 프롬프트에 반드시 넣는다:
   - 마일스톤 번호와 ROADMAP의 해당 체크리스트 항목
   - **담당 파일 목록과 수정 금지 파일**
   - 확정된 계약(타입/함수 시그니처)
   - "Supabase 코드 금지", "yarn만 사용", 완료 보고 형식
5. **통합**: 결과 보고를 읽고 계약 충돌, 겹친 파일, 보고된 "필요한 변경"을 정리한다. 필요하면 연결 작업을 `mock-feature-dev`에 한 번 더 시킨다 (웨이브 2).
6. **검증 (병렬)**: `yarn tsc --noEmit`을 직접 확인한 뒤, `ux-qa-verifier`와 `code-reviewer`를 **동시에** 띄운다. 검증 에이전트는 수정하지 않는다.
7. **마무리**: 실패/미확인 항목은 수정 에이전트를 다시 보내고 재검증한다. 모두 끝나면 ROADMAP 체크박스를 갱신하고, 비직관적인 결정이 있으면 `/save-memory`를 제안한다.

## 마일스톤별 병렬 지도 (제안)

| 마일스톤 | 병렬로 묶을 수 있는 것 | 순서 제약 |
|----------|----------------------|-----------|
| M0 | (웨이브 0) 타입+스토어 -> (웨이브 1) `domain-logic-dev` 검증 스키마 ‖ `mock-feature-dev` 폼/라우트 연결 ‖ `ui-markup-specialist` 빈 상태·삭제 다이얼로그 모습 | 결정 C 선행 |
| M1 | `domain-logic-dev` `respondRsvp` ‖ `ui-markup-specialist` 3버튼 비활성·마감·빈 상태 모습 -> `mock-feature-dev` 연결 | M0 후 |
| M2 | `mock-feature-dev` 공지·댓글 로직 ‖ `ui-markup-specialist` 댓글 빈 상태·삭제 버튼 | M0 후, M1과 병렬 가능 단 `EventPanels.tsx` 소유권 분리 필요 |
| M3 | `mock-feature-dev` 출석 토글 ‖ `domain-logic-dev` 출석률 계산 | M1 후 |
| M4 | `domain-logic-dev` 정산 ‖ `ui-markup-specialist` 정산 패널·`/settlements` 모습 -> `mock-feature-dev` 비용 입력·송금 토글 연결 | **결정 A 선행**, M3 후 |
| M5 | `mock-feature-dev` 복제 단독 | M0 후, M2~M4와 파일이 겹치지 않으면 병렬 가능 |
| M6 | `ui-markup-specialist` 상태 모습 ‖ `mock-feature-dev` 지연/실패 주입 -> `ux-qa-verifier` | 결정 D 확인 |
| M7 | 사용자 주도. 보완 작업만 위 팀으로 위임 | 사용자 확인 |

## 금지

- 선행 결정이 없는 상태에서 추측으로 착수하지 않는다 (특히 A: 정산 규칙, D: `originalFee` 제거는 사용자 재확인 필요)
- 같은 파일에 두 에이전트를 동시에 배정하지 않는다
- 에이전트의 "통과" 보고를 근거 없이 ROADMAP에 체크하지 않는다. `ux-qa-verifier`의 근거를 확인한 뒤 체크한다
- 에이전트 정의 파일(`.claude/agents/*`)을 이 스킬 실행 중에 수정하지 않는다
