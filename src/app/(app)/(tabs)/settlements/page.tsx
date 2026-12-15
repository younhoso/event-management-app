import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { calcSettlement, formatWon } from "@/lib/settlement";
import { getMockEvents } from "@/lib/mock-data";

export const metadata = { title: "정산 - 모여요" };

export default function SettlementsPage() {
  const items = getMockEvents()
    .filter((e) => e.expenses.length > 0)
    .map((e) => ({ event: e, result: calcSettlement(e.attendees, e.expenses) }));

  return (
    <>
      <header className="flex h-14 items-center px-4">
        <h1 className="text-xl font-bold">정산</h1>
      </header>
      <div className="px-4">
        {items.length === 0 ? (
          <div className="py-24 text-center text-muted-foreground">
            <p className="text-4xl">🧾</p>
            <p className="mt-3 text-sm">정산할 모임이 없어요</p>
          </div>
        ) : (
          <ul className="divide-y">
            {items.map(({ event, result }) => (
              <li key={event.shareCode}>
                <Link
                  href={`/e/${event.shareCode}`}
                  className="flex min-h-20 items-center gap-3 py-3 active:bg-muted"
                >
                  <span className="text-3xl">{event.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-semibold">{event.title}</p>
                    <p className="text-sm text-muted-foreground">
                      총 {formatWon(result.total)} · 1인 {formatWon(result.share)}
                    </p>
                  </div>
                  <ChevronRight className="size-5 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
