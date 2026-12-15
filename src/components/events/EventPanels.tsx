"use client";

import { useState } from "react";
import { Check, Megaphone, Pencil, Send } from "lucide-react";
import { ExpenseDialog } from "@/components/events/ExpenseDialog";
import { Avatar, AvatarFallback } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";
import { calcSettlement, formatWon } from "@/lib/settlement";
import type { ExpenseFormData } from "@/lib/validations";
import type { Attendee, Comment, Expense, MeetingEvent } from "@/types/event";

function SectionTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-base font-bold">{children}</h3>
      {aside && <span className="text-sm text-muted-foreground">{aside}</span>}
    </div>
  );
}

function PersonChip({ name, muted }: { name: string; muted?: boolean }) {
  return (
    <li
      className={cn(
        "flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm",
        muted && "text-muted-foreground"
      )}
    >
      <Avatar className="size-7">
        <AvatarFallback className="text-xs">{name.slice(0, 1)}</AvatarFallback>
      </Avatar>
      {name}
    </li>
  );
}

/* ───────── 개요: 설명 + 응답자 목록 ───────── */
export function OverviewPanel({ event, attendees }: { event: MeetingEvent; attendees: Attendee[] }) {
  const groups = [
    { label: "참석", status: "going" as const },
    { label: "미정", status: "maybe" as const },
    { label: "불참", status: "not_going" as const },
  ];

  return (
    <div className="space-y-6 py-5">
      <section>
        <SectionTitle>모임 소개</SectionTitle>
        <p className="whitespace-pre-line text-[15px] leading-relaxed text-muted-foreground">
          {event.description}
        </p>
      </section>
      {groups.map(({ label, status }) => {
        const list = attendees.filter((a) => a.status === status);
        if (list.length === 0) return null;
        return (
          <section key={status}>
            <SectionTitle aside={`${list.length}명`}>{label}</SectionTitle>
            <ul className="flex flex-wrap gap-2">
              {list.map((a) => (
                <PersonChip key={a.id} name={a.nickname} muted={status !== "going"} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ───────── 공지 · 댓글 ───────── */
export function NoticePanel({
  isHost,
  notice: initialNotice,
  initialComments,
}: {
  isHost: boolean;
  notice: string | null;
  initialComments: Comment[];
}) {
  const [notice, setNotice] = useState(initialNotice);
  const [editing, setEditing] = useState(false);
  const [noticeDraft, setNoticeDraft] = useState(initialNotice ?? "");
  const [comments, setComments] = useState(initialComments);
  const [draft, setDraft] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setComments((prev) => [...prev, { id: `c${Date.now()}`, nickname: "나", body, timeAgo: "방금" }]);
    setDraft("");
  }

  return (
    <div className="space-y-6 py-5">
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold">공지</h3>
          {isHost && !editing && (
            <button
              type="button"
              onClick={() => {
                setNoticeDraft(notice ?? "");
                setEditing(true);
              }}
              className="flex h-9 items-center gap-1 rounded-full border px-3 text-sm font-medium active:bg-muted"
            >
              <Pencil className="size-3.5" />
              {notice ? "수정" : "작성"}
            </button>
          )}
        </div>
        {editing ? (
          <div className="space-y-2">
            <textarea
              value={noticeDraft}
              onChange={(e) => setNoticeDraft(e.target.value)}
              rows={4}
              aria-label="공지 내용"
              placeholder="참석자에게 알릴 내용을 적어주세요"
              className="w-full rounded-2xl border bg-background p-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="h-12 rounded-2xl bg-muted text-sm font-semibold text-muted-foreground active:bg-muted/70"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  setNotice(noticeDraft.trim() || null);
                  setEditing(false);
                }}
                className="h-12 rounded-2xl bg-brand text-sm font-bold text-brand-foreground"
              >
                저장
              </button>
            </div>
          </div>
        ) : notice ? (
          <div className="flex gap-3 rounded-2xl bg-brand-soft p-4 text-sm leading-relaxed">
            <Megaphone className="mt-0.5 size-5 shrink-0 text-brand" />
            <p>{notice}</p>
          </div>
        ) : (
          <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
            아직 등록된 공지가 없어요.
          </p>
        )}
      </section>

      <section>
        <SectionTitle aside={`${comments.length}개`}>댓글</SectionTitle>
        <ul className="space-y-4">
          {comments.map((c) => (
            <li key={c.id} className="flex gap-3">
              <Avatar className="size-9">
                <AvatarFallback>{c.nickname.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm">
                  <span className="font-semibold">{c.nickname}</span>
                  <span className="ml-2 text-xs text-muted-foreground">{c.timeAgo}</span>
                </p>
                <p className="mt-0.5 text-[15px] leading-snug">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="댓글을 입력하세요"
            aria-label="댓글 입력"
            className="h-12 min-w-0 flex-1 rounded-full border bg-background px-4 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            aria-label="댓글 등록"
            disabled={!draft.trim()}
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground disabled:opacity-40"
          >
            <Send className="size-5" />
          </button>
        </form>
      </section>
    </div>
  );
}

/* ───────── 출석 ───────── */
export function AttendancePanel({
  isHost,
  attendees,
  onToggle,
}: {
  isHost: boolean;
  attendees: Attendee[];
  onToggle: (id: string) => void;
}) {
  const going = attendees.filter((a) => a.status === "going");
  const present = going.filter((a) => a.attended).length;
  const rate = going.length ? Math.round((present / going.length) * 100) : 0;

  return (
    <div className="py-5">
      <div className="mb-4 rounded-2xl bg-muted p-4">
        <div className="flex items-end justify-between">
          <p className="text-sm text-muted-foreground">출석률</p>
          <p className="text-2xl font-bold tabular-nums">
            {rate}% <span className="text-sm font-medium text-muted-foreground">({present}/{going.length}명)</span>
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-background">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${rate}%` }} />
        </div>
      </div>
      {!isHost && (
        <p className="mb-3 text-xs text-muted-foreground">출석 체크는 주최자만 할 수 있어요.</p>
      )}
      <ul className="divide-y">
        {going.map((a) => (
          <li key={a.id}>
            <button
              type="button"
              disabled={!isHost}
              onClick={() => onToggle(a.id)}
              aria-pressed={a.attended}
              className="flex min-h-14 w-full items-center gap-3 text-left disabled:cursor-default"
            >
              <Avatar className="size-9">
                <AvatarFallback>{a.nickname.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <span className="flex-1 text-base">{a.nickname}</span>
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border-2",
                  a.attended ? "border-brand bg-brand text-brand-foreground" : "border-border"
                )}
              >
                {a.attended && <Check className="size-4" strokeWidth={3} />}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────── 정산 ───────── */
export function SettlementPanel({
  isHost,
  attendees,
  expenses,
  paid,
  onTogglePaid,
  onAddExpense,
}: {
  isHost: boolean;
  attendees: Attendee[];
  expenses: Expense[];
  paid: Record<string, boolean>;
  onTogglePaid: (id: string) => void;
  onAddExpense: (data: ExpenseFormData) => void;
}) {
  const payers = attendees.filter((a) => a.status === "going");
  const result = calcSettlement(attendees, expenses);
  const payerName = (id: string) => attendees.find((a) => a.id === id)?.nickname ?? "-";

  if (expenses.length === 0) {
    return (
      <div className="py-16 text-center text-muted-foreground">
        <p className="text-4xl">🧾</p>
        <p className="mt-3 text-sm">아직 등록된 비용이 없어요.</p>
        {isHost && (
          <ExpenseDialog
            payers={payers}
            onAdd={onAddExpense}
            triggerLabel="비용 추가하기"
            triggerClassName="mx-auto mt-5 flex h-12 items-center gap-1.5 rounded-full bg-foreground px-6 text-sm font-semibold text-background"
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 py-5">
      <section className="rounded-2xl bg-muted p-4">
        <p className="text-sm text-muted-foreground">총 비용 · 출석 {result.headcount}명 기준</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">{formatWon(result.total)}</p>
        <p className="mt-2 text-sm">
          1인당 <b className="tabular-nums text-brand">{formatWon(result.share)}</b>
          <span className="ml-1 text-xs text-muted-foreground">(나머지는 결제자 부담)</span>
        </p>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold">비용 내역</h3>
          {isHost && (
            <ExpenseDialog
              payers={payers}
              onAdd={onAddExpense}
              triggerClassName="flex h-9 items-center gap-1 rounded-full border px-3 text-sm font-medium active:bg-muted"
            />
          )}
        </div>
        <ul className="divide-y">
          {expenses.map((e) => (
            <li key={e.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-base">{e.title}</p>
                <p className="text-xs text-muted-foreground">{payerName(e.payerId)} 결제</p>
              </div>
              <p className="font-semibold tabular-nums">{formatWon(e.amount)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle aside={isHost ? "탭해서 입금 확인" : undefined}>송금 현황</SectionTitle>
        <ul className="divide-y">
          {result.rows.map((r) => {
            const done = r.isPayer || paid[r.userId];
            return (
              <li key={r.userId}>
                <button
                  type="button"
                  disabled={!isHost || r.isPayer}
                  aria-pressed={isHost && !r.isPayer ? !!done : undefined}
                  onClick={() => onTogglePaid(r.userId)}
                  className="flex min-h-14 w-full items-center gap-3 text-left disabled:cursor-default"
                >
                  <Avatar className="size-9">
                    <AvatarFallback>{r.nickname.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <span className="flex-1 text-base">{r.nickname}</span>
                  <span className="text-sm tabular-nums text-muted-foreground">
                    {r.isPayer ? "결제자" : formatWon(r.amountDue)}
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      done ? "bg-brand-soft text-brand" : "bg-muted text-muted-foreground"
                    )}
                  >
                    {done ? "완료" : "대기"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
