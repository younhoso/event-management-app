// 모바일 퍼스트 앱 셸: 작은 화면은 전체 폭, 넓은 화면은 가운데 정렬된 폰 폭(max-w-md)
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell min-h-dvh bg-muted/40">
      <div className="relative mx-auto min-h-dvh max-w-md bg-background md:border-x">
        {children}
      </div>
    </div>
  );
}
