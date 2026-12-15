export type EventKind = "regular" | "oneoff";
export type RsvpStatus = "going" | "not_going" | "maybe";

export interface Attendee {
  id: string;
  nickname: string;
  status: RsvpStatus | "waitlist";
  attended: boolean;
  paid: boolean;
}

export interface Comment {
  id: string;
  nickname: string;
  body: string;
  timeAgo: string;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  payerId: string;
}

export interface MeetingEvent {
  shareCode: string;
  title: string;
  summary: string;
  description: string;
  kind: EventKind;
  emoji: string;
  /** Tailwind gradient 클래스 (커버 이미지 대체) */
  cover: string;
  hostName: string;
  isHost: boolean;
  location: string;
  distanceKm: number;
  dayOffset: number;
  dayLabel: string;
  time: string;
  capacity: number;
  /** 지금까지 진행한 회차 수 */
  rounds: number;
  fee: number;
  /** 할인 전 정가 (있으면 취소선으로 표시) */
  originalFee?: number;
  myStatus: RsvpStatus | null;
  notice: string | null;
  attendees: Attendee[];
  comments: Comment[];
  expenses: Expense[];
}
