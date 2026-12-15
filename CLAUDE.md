# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트와 진행 단계

스타터 킷에서 출발했지만 현재 제품은 모임 관리 앱 "모여요"(공지·참석/대기·출석·정산)다. 명세와 순서는 문서가 기준이다.

- [`docs/PRD.md`](./docs/PRD.md): 요구사항, 데이터 모델(7장), 수용 기준(5장)
- [`docs/ROADMAP.md`](./docs/ROADMAP.md): 실행 순서. **마일스톤 번호가 PRD 9장과 다르다**(대응표는 ROADMAP 상단). 충돌하면 기능 내용은 PRD, 순서는 ROADMAP을 따른다
- 프로젝트 컨텍스트와 UI 함정은 [`.claude/memory/MEMORY.md`](./.claude/memory/MEMORY.md)

**Supabase는 M8 이전에 도입하지 않는다.** M0~M7은 목 데이터(`src/lib/mock-data.ts` + `src/stores/`)로 UX를 완성하는 단계다. `@supabase/*`, `supabase/` 폴더, `src/middleware.ts`, 로그인 화면은 M7(UX 보완) 완료 후 M8~M9에서 만든다. 현재 `package.json`에 `@supabase/*`는 없다.

`README.md`는 과거 스타터 킷 리포트라 현재 의존성과 어긋난다(예: `next ^16` 기재, 실제는 `^15.3.2`). 사실 확인에는 `package.json`을 쓴다.

## 명령어

**yarn만 사용한다. npm은 절대 사용하지 않는다.**

```bash
yarn dev          # 개발 서버 (http://localhost:3000)
yarn build        # 프로덕션 빌드
yarn start        # 프로덕션 서버
yarn lint         # next lint (아래 주의 참고)
yarn tsc --noEmit # 타입 검사 (typecheck 스크립트 없음)
```

shadcn 컴포넌트 추가만 예외적으로 npx를 쓴다: `npx shadcn add <component>`

- **테스트 프레임워크가 없다.** 단일 테스트 실행 명령도 없다. `playwright`는 e2e 러너가 아니라 `.mcp.json`의 Playwright MCP(브라우저 자동화)용 devDependency다. 검증은 `yarn tsc --noEmit` + `yarn dev` 후 브라우저 확인으로 한다.
- **ESLint 설정 파일(`.eslintrc*`/`eslint.config.*`)이 없다.** `yarn lint`를 처음 실행하면 Next.js가 설정 생성 여부를 대화형으로 물어 멈춘다. 자동화 중에는 실행하지 말고 건너뛴 사실을 기록한다.
- `husky`/`lint-staged`는 devDependency로만 있고 `.husky/`와 `prepare` 스크립트가 없어 **커밋 시 자동 실행되는 hook은 없다.**

## 아키텍처

### 라우트 그룹과 레이아웃

루트 `src/app/layout.tsx`는 헤더/푸터 없이 전역 프로바이더만 둔다.

```
QueryProvider → ThemeProvider(기본 light, enableSystem=false) → {children} + Toaster
```

화면은 라우트 그룹 3개로 나뉘며 레이아웃이 서로 다르다.

| 그룹 | 경로 | 레이아웃 |
|------|------|----------|
| `(app)/(tabs)` | `/`, `/events`, `/settlements`, `/me` | 모바일 셸 + 하단 탭(`BottomNav`) |
| `(app)/(full)` | `/e/[shareCode]`, `/events/new` | 모바일 셸, 하단 탭 없음 |
| `(starter)` | `/components`, `/examples/form`, `/starter` | 데스크톱용 `Header` + `Footer` (기존 스타터 킷) |

`(app)/layout.tsx`의 `app-shell` 클래스와 `max-w-md` 래퍼가 모바일 폭 셸이다. **`app-shell`을 지우면 바텀시트가 옆으로 밀린다** (`.claude/memory/project_ui-gotchas.md`). 제품 화면은 `(app)` 아래, 스타터 예제는 `(starter)` 아래에만 추가한다.

### 컴포넌트와 데이터 구조

```
src/
├── components/
│   ├── events/     # 모임 도메인 (EventForm, EventDetail, EventPanels, HomeFeed, EventCard, ExpenseDialog, ShareButton)
│   ├── layout/     # BottomNav, PageHeader (app용) / Header, Footer, mode-toggle (starter용)
│   ├── providers/  # ThemeProvider (next-themes), QueryProvider (TanStack Query)
│   └── ui/         # shadcn/ui 패턴의 재사용 컴포넌트 (Radix 래퍼)
├── lib/            # utils.ts (cn), validations.ts (zod), settlement.ts (정산 계산), mock-data.ts (목 데이터)
├── stores/         # Zustand 스토어 (현재 counter.ts 예제뿐, 모임 스토어는 M0에서 추가)
└── types/          # event.ts 등 공용 타입
```

`@/*` → `./src/*` (tsconfig `paths`).

`settlement.ts` 같은 순수 함수는 M11/M12에서 서버(RPC/쿼리)로 옮길 때의 명세가 되므로 React·스토어와 섞지 않는다.

### 상태 관리

| 레이어 | 위치 | 용도 |
|--------|------|------|
| 전역 클라이언트 상태 | `src/stores/` (Zustand + devtools 미들웨어) | UI 상태, 목 데이터 단계의 모임 데이터 |
| 서버 상태 | `useQuery` / `useMutation` (TanStack Query) | API 데이터 캐싱·동기화, RSVP 낙관적 갱신 |
| 폼 상태 | `react-hook-form` + `zodResolver` | 유효성 검사 |

zod 스키마는 `src/lib/validations.ts`에 모으고 `z.infer<>`로 타입을 만든다. Radix UI의 비제어 컴포넌트(Select 등)는 `Controller`로 감싼다. `src/app/(starter)/examples/form/page.tsx`가 react-hook-form + zod + zustand + sonner + Radix Select/Dialog 통합 예시다.

### 테마 시스템

세 레이어가 연동된다.

1. `src/app/globals.css`: `:root` / `.dark`에 HSL CSS 변수 정의 (예: `--primary: 0 0% 9%`)
2. `tailwind.config.ts`: CSS 변수를 Tailwind 색상 토큰으로 매핑 (예: `primary: "hsl(var(--primary))"`)
3. `next-themes`: `attribute="class"`로 `<html>`에 `.dark` 클래스 토글

새 색상은 `globals.css`와 `tailwind.config.ts` **두 곳 모두** 수정해야 한다. Tailwind CSS v4라 `@tailwind` 디렉티브 대신 `@import "tailwindcss"`를 쓴다.

### 컴포넌트 패턴 (React 19)

`forwardRef`는 쓰지 않는다. `ref`를 일반 prop으로 받는다. `src/components/ui/`의 Radix 래퍼가 모두 이 패턴이다.

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const componentVariants = cva("base-styles", {
  variants: { variant: { default: "...", outline: "..." }, size: { sm: "...", md: "..." } },
  defaultVariants: { variant: "default", size: "md" },
})

export interface ComponentProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof componentVariants> {
  ref?: React.Ref<HTMLDivElement>
}

export function Component({ className, variant, size, ref, ...props }: ComponentProps) {
  return <div ref={ref} className={cn(componentVariants({ variant, size, className }))} {...props} />
}
```

## 서브에이전트와 병렬 작업

`.claude/agents/`와 `.claude/skills/orchestrate-milestone`로 마일스톤을 병렬 처리한다. 호출은 `/orchestrate-milestone M0`. 메인 대화가 오케스트레이터이며(서브에이전트는 다른 서브에이전트를 부르지 못한다), **같은 파일을 두 에이전트에 동시에 배정하지 않는다.**

| 에이전트 | 역할 |
|----------|------|
| `mock-feature-dev` | 목 스토어, 핸들러, 화면 연결 (Supabase 코드 금지) |
| `domain-logic-dev` | 대기 승격·정산·zod 같은 순수 함수 |
| `ui-markup-specialist` | 정적 마크업·스타일 (로직 없음) |
| `ux-qa-verifier` | 브라우저 검증 (읽기 전용) |
| `nextjs-supabase-dev` | M8 이후 전용 |

## 알려진 이슈

- **상위 폴더의 중복 lockfile**: `/Users/mac/Documents/work/younhoso/yarn.lock`이 따로 있어 Next.js가 워크스페이스 루트를 잘못 추론한다. `next.config.js`의 `outputFileTracingRoot`로 고정해 뒀으니 이 설정을 지우지 않는다.
- `src/lib/mock-data.ts` 상단 주석은 "기획서 M2~M6에서 교체"라고 되어 있으나 ROADMAP 개편 전 표기다. 교체 시점은 ROADMAP의 M10~M12다.
