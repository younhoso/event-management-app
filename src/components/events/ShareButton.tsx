"use client";

import { Share2 } from "lucide-react";
import { toast } from "sonner";
import type { MeetingEvent } from "@/types/event";

// 알림 기능이 없는 MVP에서 주최자가 카톡방에 붙여넣을 공유 문구를 복사한다
export function ShareButton({ event }: { event: MeetingEvent }) {
  async function copy() {
    const url = `${window.location.origin}/e/${event.shareCode}`;
    const text = [
      `[${event.title}]`,
      `📅 ${event.dayLabel} ${event.time}`,
      `📍 ${event.location}`,
      `참석 여부를 알려주세요 👇`,
      url,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      toast.success("공유 문구를 복사했어요. 카톡방에 붙여넣기 하세요!");
    } catch {
      toast.error("복사하지 못했어요. 주소창의 링크를 직접 공유해주세요.");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label="공유 문구 복사"
      className="flex size-11 items-center justify-center rounded-full active:bg-muted"
    >
      <Share2 className="size-5" />
    </button>
  );
}
