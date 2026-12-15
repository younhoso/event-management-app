export const metadata = { title: "내 정보 - 모여요" };

// 카카오 로그인(M1) 연동 전 임시 화면
export default function MePage() {
  return (
    <>
      <header className="flex h-14 items-center px-4">
        <h1 className="text-xl font-bold">내 정보</h1>
      </header>
      <div className="px-4 pt-6">
        <div className="rounded-2xl bg-muted p-6 text-center">
          <p className="text-4xl">👋</p>
          <p className="mt-3 text-lg font-bold">로그인하고 모임을 관리하세요</p>
          <p className="mt-1 text-sm text-muted-foreground">
            카카오 계정으로 3초 만에 시작할 수 있어요
          </p>
          <button
            type="button"
            disabled
            className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-[#FEE500] text-base font-bold text-[#191919] opacity-60"
          >
            카카오로 시작하기 (준비 중)
          </button>
        </div>
      </div>
    </>
  );
}
