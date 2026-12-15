---
name: project-ui-gotchas
description: 이 앱 UI에서 겪은 비직관적 함정 — Radix 스크롤 잠금으로 바텀시트가 어긋남, 스냅 스크롤 여백, 다이얼로그 애니메이션 충돌
metadata:
  type: project
---

- **바텀시트가 가운데에서 어긋남**: Radix Dialog가 열리면 `react-remove-scroll`이 body에 스크롤바 폭만큼 `padding-right`를 더해서, 뷰포트 기준으로 고정한 시트가 옆으로 밀린다. `globals.css`의 `html:has(.app-shell)` 규칙으로 앱 셸 페이지의 스크롤바를 숨겨서 해결했다. `(app)/layout.tsx`의 `app-shell` 클래스를 지우면 다시 어긋난다.
- **다이얼로그 애니메이션 충돌**: 기본 `DialogContent`의 `zoom-in-95`, `slide-in-from-left-1/2` 등과 바텀시트용 클래스를 덧붙이면 섞인다. 그래서 `side` prop으로 클래스 묶음을 통째로 교체한다. 가운데 정렬은 transform 대신 `inset-x-0 mx-auto`를 쓴다(슬라이드가 transform을 쓰기 때문).
- **가로 스크롤 첫 카드가 가장자리에 붙음**: `snap-x`는 `padding`을 무시하므로 `scroll-px-4`를 같이 줘야 한다.
- **개발 서버가 조용히 꺼져 있을 수 있음**: 브라우저 이동이 실패하면 `curl localhost:3000`으로 먼저 확인하고 `yarn dev`를 띄운다.

**Why:** 모두 화면을 직접 보기 전에는 드러나지 않았고, 재발하기 쉽다.
**How to apply:** `Dialog`, 앱 셸 레이아웃, 가로 스크롤 목록을 건드릴 때 이 목록을 먼저 확인한다. 관련: [[feedback-ui-direction]]
