"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

interface PageHeaderProps {
  title?: string;
  /** 우측 액션 영역 (공유 버튼 등) */
  right?: React.ReactNode;
}

// 상세/작성 화면용 상단 바: 뒤로가기 + 제목 + 우측 액션
export function PageHeader({ title, right }: PageHeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-background/95 px-2 backdrop-blur">
      <button
        type="button"
        onClick={() => router.back()}
        aria-label="뒤로 가기"
        className="flex size-11 items-center justify-center rounded-full active:bg-muted"
      >
        <ChevronLeft className="size-6" />
      </button>
      <h1 className="flex-1 truncate text-base font-semibold">{title}</h1>
      <div className="flex items-center">{right}</div>
    </header>
  );
}
