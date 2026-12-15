import { BottomNav } from "@/components/layout/BottomNav";

// 하단 탭바가 있는 최상위 탭 화면들 (홈/내 모임/정산/내 정보)
export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pb-24">{children}</div>
      <BottomNav />
    </>
  );
}
