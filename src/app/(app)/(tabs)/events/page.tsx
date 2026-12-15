import Link from "next/link";
import { EventCard } from "@/components/events/EventCard";
import { getMockEvents } from "@/lib/mock-data";

export const metadata = { title: "내 모임 - 모여요" };

export default function MyEventsPage() {
  const events = getMockEvents();
  const hosting = events.filter((e) => e.isHost);
  const joined = events.filter((e) => !e.isHost && e.myStatus);

  return (
    <>
      <header className="flex h-14 items-center px-4">
        <h1 className="text-xl font-bold">내 모임</h1>
      </header>
      <div className="space-y-8 px-4 pb-6">
        <Section title="내가 만든 모임" empty="아직 만든 모임이 없어요" events={hosting} />
        <Section title="참여 중인 모임" empty="응답한 모임이 없어요" events={joined} />
        <Link
          href="/events/new"
          className="block rounded-2xl border border-dashed py-5 text-center text-sm font-medium text-muted-foreground active:bg-muted"
        >
          + 새 모임 만들기
        </Link>
      </div>
    </>
  );
}

function Section({
  title,
  empty,
  events,
}: {
  title: string;
  empty: string;
  events: ReturnType<typeof getMockEvents>;
}) {
  return (
    <section>
      <h2 className="mb-3 text-base font-bold">
        {title} <span className="text-muted-foreground">{events.length}</span>
      </h2>
      {events.length === 0 ? (
        <p className="rounded-2xl bg-muted py-8 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="space-y-8">
          {events.map((e) => (
            <li key={e.shareCode}>
              <EventCard event={e} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
