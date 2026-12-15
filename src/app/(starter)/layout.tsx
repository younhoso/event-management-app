import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// 기존 스타터 킷 페이지(/components, /examples, /starter)용 데스크톱 레이아웃
export default function StarterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-background to-muted">
        {children}
      </main>
      <Footer />
    </>
  );
}
