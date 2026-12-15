"use client";

import { useState } from "react";
import { CalendarDays, MapPin, Wallet } from "lucide-react";
import Link from "next/link";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import {
  AttendancePanel,
  NoticePanel,
  OverviewPanel,
  SettlementPanel,
} from "@/components/events/EventPanels";
import { cn } from "@/lib/utils";
import { formatWon } from "@/lib/settlement";
import type { MeetingEvent, RsvpStatus } from "@/types/event";

type MyStatus = RsvpStatus | "waitlist" | null;

const RSVP_OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: "going", label: "참석" },
  { value: "maybe", label: "미정" },
  { value: "not_going", label: "불참" },
];

const TAB_CLASS =
  "h-12 flex-1 rounded-none px-0 text-[15px] font-semibold text-muted-foreground data-[state=active]:border-b-2 data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none";

export function EventDetail({ event }: { event: MeetingEvent }) {
  const [status, setStatus] = useState<MyStatus>(event.myStatus);
  const [attendees, setAttendees] = useState(event.attendees);
  const [expenses, setExpenses] = useState(event.expenses);
  const [paid, setPaid] = useState<Record<string, boolean>>(
    Object.fromEntries(event.attendees.map((a) => [a.id, a.paid]))
  );

  // 목 데이터의 myStatus 가 이미 going 집계에 포함돼 있으므로 "나를 뺀 참석자 수"를 기준으로 삼는다
  const othersGoing =
    attendees.filter((a) => a.status === "going").length - (event.myStatus === "going" ? 1 : 0);
  const goingTotal = othersGoing + (status === "going" ? 1 : 0);
  const ratio = Math.min((goingTotal / event.capacity) * 100, 100);
  const isFull = othersGoing >= event.capacity;

  function respond(next: RsvpStatus) {
    // 정원 초과 시 대기 처리 (실서비스에서는 DB RPC가 판단)
    const resolved: MyStatus = next === "going" && isFull ? "waitlist" : next;
    setStatus(resolved);
    toast(
      resolved === "waitlist"
        ? "정원이 가득 차서 대기로 등록했어요"
        : `${RSVP_OPTIONS.find((o) => o.value === next)?.label}으로 응답했어요`
    );
  }

  return (
    <>
      <div
        className={cn(
          "relative flex h-44 items-center justify-center bg-gradient-to-br",
          event.cover
        )}
      >
        <span className="text-8xl drop-shadow-md" aria-hidden>
          {event.emoji}
        </span>
        <span className="absolute bottom-3 left-4 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white">
          {event.kind === "regular" ? `🔁 정기 모임 · ${event.rounds}회차` : "⚡ 번개 모임"}
        </span>
      </div>

      <div className="px-4 pb-32 pt-5">
        <h2 className="text-2xl font-bold leading-tight">{event.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">주최 {event.hostName}</p>

        <ul className="mt-4 space-y-2.5 text-[15px]">
          <li className="flex items-center gap-3">
            <CalendarDays className="size-5 text-muted-foreground" />
            <span>
              {event.dayLabel} {event.time}
            </span>
          </li>
          <li className="flex items-center gap-3">
            <MapPin className="size-5 text-muted-foreground" />
            <span>{event.location}</span>
          </li>
          <li className="flex items-center gap-3">
            <Wallet className="size-5 text-muted-foreground" />
            <span>{event.fee > 0 ? `1인 ${formatWon(event.fee)}` : "참가비 없음"}</span>
          </li>
        </ul>

        <div className="mt-5 rounded-2xl bg-muted p-4">
          <div className="flex items-end justify-between">
            <p className="text-sm text-muted-foreground">참석 현황</p>
            <p className="text-lg font-bold tabular-nums">
              {goingTotal}
              <span className="text-sm font-medium text-muted-foreground"> / {event.capacity}명</span>
            </p>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${ratio}%` }} />
          </div>
        </div>

        {event.isHost && (
          <Link
            href={`/events/new?clone=${event.shareCode}`}
            className="mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl border text-sm font-semibold active:bg-muted"
          >
            <Copy className="size-4" />
            다음 회차로 복제하기
          </Link>
        )}

        <Tabs defaultValue="overview" className="mt-5">
          <TabsList className="h-12 w-full justify-between rounded-none border-b bg-transparent p-0">
            <TabsTrigger value="overview" className={TAB_CLASS}>
              개요
            </TabsTrigger>
            <TabsTrigger value="notice" className={TAB_CLASS}>
              공지·댓글
            </TabsTrigger>
            <TabsTrigger value="attendance" className={TAB_CLASS}>
              출석
            </TabsTrigger>
            <TabsTrigger value="settlement" className={TAB_CLASS}>
              정산
            </TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-0">
            <OverviewPanel event={event} attendees={attendees} />
          </TabsContent>
          <TabsContent value="notice" className="mt-0">
            <NoticePanel isHost={event.isHost} notice={event.notice} initialComments={event.comments} />
          </TabsContent>
          <TabsContent value="attendance" className="mt-0">
            <AttendancePanel
              isHost={event.isHost}
              attendees={attendees}
              onToggle={(id) =>
                setAttendees((prev) =>
                  prev.map((a) => (a.id === id ? { ...a, attended: !a.attended } : a))
                )
              }
            />
          </TabsContent>
          <TabsContent value="settlement" className="mt-0">
            <SettlementPanel
              isHost={event.isHost}
              attendees={attendees}
              expenses={expenses}
              paid={paid}
              onTogglePaid={(id) => setPaid((p) => ({ ...p, [id]: !p[id] }))}
              onAddExpense={(d) =>
                setExpenses((prev) => [...prev, { id: `e${Date.now()}`, ...d }])
              }
            />
          </TabsContent>
        </Tabs>
      </div>

      <div className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t bg-background/95 backdrop-blur">
        <div className="px-4 pb-3 pt-3">
          {status === "waitlist" && (
            <p className="mb-2 text-center text-xs text-muted-foreground">
              대기 중이에요. 자리가 나면 참석으로 바뀌어요.
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {RSVP_OPTIONS.map((o) => {
              const selected = status === o.value || (o.value === "going" && status === "waitlist");
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => respond(o.value)}
                  className={cn(
                    "h-14 rounded-2xl text-base font-bold transition-colors active:scale-[0.98]",
                    selected
                      ? "bg-brand text-brand-foreground"
                      : "border bg-background text-foreground"
                  )}
                >
                  {o.value === "going" && isFull && !selected ? "대기 신청" : o.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
