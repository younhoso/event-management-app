# nextjs-starter-kit 프로젝트 메모리

> 상세 정보: [project-details.md](./project-details.md)

## 인덱스
- [모임 앱 MVP 현황과 미결 사항](project_meetup-app-mvp.md) — 확정 결정, docs/PRD.md·ROADMAP.md 작성됨, 목 UI 완료/백엔드 미착수, 결정 A–D(정산·M0–M1 등) 답변 대기
- [UI 방향 피드백](feedback_ui-direction.md) — 럭키밀 스타일 모바일 퍼스트, 밝은 테마 기본, 바텀시트 슬라이드업
- [UI 함정 모음](project_ui-gotchas.md) — Radix 스크롤 잠금으로 시트 어긋남, 스냅 스크롤 여백, 다이얼로그 애니메이션 충돌

## 프로젝트 개요
- **목적**: 인프런 Claude Code 마스터리 강의용 Next.js 스타터 키트
- **스택**: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui

## 핵심 구조
```
src/
├── app/              # 페이지 라우팅 (App Router)
├── components/
│   ├── layout/       # Header, Footer, mode-toggle
│   ├── providers/    # ThemeProvider, QueryProvider
│   └── ui/           # shadcn/ui 재사용 컴포넌트
├── stores/           # Zustand 상태관리
├── lib/              # utils.ts, validations.ts
└── types/            # TypeScript 타입 정의
```

## 주요 패턴
- 컴포넌트: `cva` + `cn()`, React 19라 `forwardRef` 없이 `ref`를 prop으로 받음 (CLAUDE.md 기준)
- 경로 별칭: `@/*` → `./src/*`
- 테마: `next-themes` (attribute="class"), CSS 변수 + Tailwind 매핑

## 의존성 요약
- UI: Radix UI, shadcn/ui, lucide-react, sonner
- 상태: Zustand, TanStack Query v5
- 폼: react-hook-form + zod
- 스타일: Tailwind CSS v4, class-variance-authority, tailwind-merge
