"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatWon } from "@/lib/settlement";
import type { MeetingEvent } from "@/types/event";

const RSVP_LABEL = { going: "참석", maybe: "미정", not_going: "불참" } as const;

export function getGoingCount(event: MeetingEvent) {
  return event.attendees.filter((a) => a.status === "going").length;
}

export function getSpotsLeft(event: MeetingEvent) {
  return Math.max(event.capacity - getGoingCount(event), 0);
}

// 가로 스크롤 섹션에서 쓰는 큰 카드. 커버는 이미지 대신 그라데이션 + 이모지로 표현
export function EventCard({
  event,
  className,
}: {
  event: MeetingEvent;
  className?: string;
}) {
  const [liked, setLiked] = useState(false);
  const going = getGoingCount(event);
  const spotsLeft = getSpotsLeft(event);
  const href = `/e/${event.shareCode}`;

  return (
    <article className={className}>
      <Link href={href} className="block active:opacity-80">
        <div
          className={cn(
            "relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br",
            event.cover
          )}
        >
          <span className="text-7xl drop-shadow-md" aria-hidden>
            {event.emoji}
          </span>
          <span
            className={cn(
              "absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold shadow-sm",
              spotsLeft > 0 ? "text-brand" : "text-muted-foreground"
            )}
          >
            {spotsLeft > 0 ? `${spotsLeft}자리 남음` : "마감 · 대기 가능"}
          </span>
          {event.myStatus && (
            <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
              내 응답 · {RSVP_LABEL[event.myStatus]}
            </span>
          )}
        </div>
      </Link>

      <div className="mt-3 flex items-start gap-1">
        <Link href={href} className="min-w-0 flex-1 active:opacity-80">
          <div className="flex items-baseline gap-1.5">
            <h3 className="truncate text-lg font-bold">{event.title}</h3>
            <span className="shrink-0 text-xs text-muted-foreground">
              {event.distanceKm}km
            </span>
            <span className="flex shrink-0 items-center gap-0.5 text-xs text-muted-foreground">
              <Star className="size-3 fill-amber-400 text-amber-400" />
              {event.rounds}회
            </span>
          </div>
        </Link>
        <button
          type="button"
          aria-label={liked ? "관심 모임 해제" : "관심 모임 등록"}
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
          className="-mr-2 -mt-1.5 flex size-11 shrink-0 items-center justify-center rounded-full active:scale-95"
        >
          <Heart
            className={cn("size-6", liked ? "fill-rose-500 text-rose-500" : "text-muted-foreground")}
            strokeWidth={1.6}
          />
        </button>
      </div>

      <Link href={href} className="-mt-2 block active:opacity-80">
        <p className="truncate text-sm text-muted-foreground">
          {event.hostName} <span className="mx-1 opacity-40">|</span>
          {event.summary}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span
              className={cn(
                "shrink-0 rounded px-1.5 py-0.5 text-xs font-semibold",
                event.dayOffset === 0
                  ? "bg-brand-soft text-brand"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {event.dayLabel}
            </span>
            <span className="whitespace-nowrap tabular-nums text-muted-foreground">{event.time}</span>
          </div>
          <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
            {event.originalFee && (
              <span className="text-sm text-muted-foreground line-through">
                {formatWon(event.originalFee)}
              </span>
            )}
            <span className="text-lg font-bold">
              {event.fee > 0 ? formatWon(event.fee) : "무료"}
            </span>
          </div>
        </div>
        <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">
          {going}/{event.capacity}명
        </p>
      </Link>
    </article>
  );
}

// 민트 배너 안에 들어가는 작은 카드
export function EventMiniCard({ event }: { event: MeetingEvent }) {
  const spotsLeft = getSpotsLeft(event);

  return (
    <Link
      href={`/e/${event.shareCode}`}
      className="block w-[7.5rem] shrink-0 snap-start active:opacity-80"
    >
      <div
        className={cn(
          "relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br",
          event.cover
        )}
      >
        <span className="text-5xl drop-shadow-md" aria-hidden>
          {event.emoji}
        </span>
        <span className="absolute inset-x-2 bottom-2 rounded-full bg-white/95 py-1 text-center text-xs font-semibold text-brand">
          {spotsLeft}자리 남음
        </span>
      </div>
      <p className="mt-2 truncate text-sm font-bold">{event.title}</p>
      <p className="truncate text-xs text-muted-foreground">
        {event.time.split(" ")[0]} · {getGoingCount(event)}/{event.capacity}명
      </p>
      <p className="truncate text-xs text-muted-foreground">
        {event.distanceKm}km · {event.fee > 0 ? formatWon(event.fee) : "무료"}
      </p>
    </Link>
  );
}
