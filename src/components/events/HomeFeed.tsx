"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, ChevronDown, MapPin, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { EventCard, EventMiniCard, getSpotsLeft } from "@/components/events/EventCard";
import type { MeetingEvent } from "@/types/event";

function Chip({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "h-10 shrink-0 rounded-full border px-4 text-sm font-medium transition-colors",
        active
          ? "border-brand bg-brand-soft text-brand"
          : "border-border bg-background text-foreground"
      )}
    >
      {children}
    </button>
  );
}

function Section({
  title,
  subtitle,
  events,
}: {
  title: string;
  subtitle: string;
  events: MeetingEvent[];
}) {
  if (events.length === 0) return null;
  return (
    <section className="border-b-8 border-muted/60 py-6">
      <div className="px-4">
        <h2 className="text-xl font-bold">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <ul className="no-scrollbar mt-4 flex scroll-px-4 snap-x gap-3 overflow-x-auto px-4">
        {events.map((e) => (
          <li key={e.shareCode} className="w-[19rem] shrink-0 snap-start">
            <EventCard event={e} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function HomeFeed({ events }: { events: MeetingEvent[] }) {
  const [openOnly, setOpenOnly] = useState(false);
  const [mineOnly, setMineOnly] = useState(false);

  const visible = useMemo(
    () =>
      events
        .filter((e) => !(openOnly && getSpotsLeft(e) === 0))
        .filter((e) => !(mineOnly && !e.myStatus))
        .sort((a, b) => a.dayOffset - b.dayOffset || a.time.localeCompare(b.time)),
    [events, openOnly, mineOnly]
  );

  const joinNow = visible.filter((e) => e.dayOffset === 0 && getSpotsLeft(e) > 0);
  const soon = visible.filter((e) => e.dayOffset <= 1);
  const regular = visible.filter((e) => e.kind === "regular");
  const oneoff = visible.filter((e) => e.kind === "oneoff");

  return (
    <>
      <header className="px-4 pt-4">
        <div className="flex h-11 items-center justify-between">
          <h1 className="text-2xl font-bold">발견</h1>
          <button
            type="button"
            aria-label="알림 (준비 중)"
            className="-mr-2 flex size-11 items-center justify-center rounded-full active:bg-muted"
          >
            <Bell className="size-6" />
          </button>
        </div>

        <button
          type="button"
          aria-label="지역 변경 (준비 중)"
          className="mt-3 flex h-14 w-full items-center gap-3 rounded-2xl border bg-background px-4 text-left shadow-md active:bg-muted/50"
        >
          <MapPin className="size-6 fill-brand text-brand-foreground" />
          <span className="text-lg font-bold">연남동 근처</span>
          <span className="text-sm text-muted-foreground">+3km</span>
          <ChevronDown className="size-5 text-muted-foreground" />
        </button>

        <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-4">
          <Chip active={mineOnly} onClick={() => setMineOnly((v) => !v)}>
            내 모임
          </Chip>
          <Chip active={openOnly} onClick={() => setOpenOnly((v) => !v)}>
            참석 가능만
          </Chip>
        </div>
      </header>

      {visible.length === 0 ? (
        <div className="py-24 text-center text-muted-foreground">
          <p className="text-4xl">🫥</p>
          <p className="mt-3 text-sm">조건에 맞는 모임이 없어요</p>
        </div>
      ) : (
        <>
          {joinNow.length > 0 && (
            <section className="bg-brand-soft px-4 py-6">
              <p className="text-lg font-extrabold italic text-brand">바로참석</p>
              <h2 className="mt-1 text-xl font-bold">
                지금 바로 참석할 수 있어요 · {joinNow.length}곳
              </h2>
              <ul className="no-scrollbar -mx-4 mt-4 flex scroll-px-4 snap-x gap-3 overflow-x-auto px-4">
                {joinNow.map((e) => (
                  <li key={e.shareCode}>
                    <EventMiniCard event={e} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Section title="🌙 오늘·내일 가볍게 들르기 좋아요" subtitle="곧 시작하는 모임" events={soon} />
          <Section title="매주 이어지는 정기 모임" subtitle="한 번 참석하면 다음 회차도 쉬워요" events={regular} />
          <Section title="⚡ 번개로 모여요" subtitle="일회성 모임 · 부담 없이 참여" events={oneoff} />
        </>
      )}

      <Link
        href="/events/new"
        className="fixed bottom-20 left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-5 text-base font-semibold text-background shadow-lg active:scale-95"
      >
        <Plus className="size-5" />
        모임 만들기
      </Link>
    </>
  );
}
