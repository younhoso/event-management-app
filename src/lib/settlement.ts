import type { Attendee, Expense } from "@/types/event";

export interface SettlementRow {
  userId: string;
  nickname: string;
  amountDue: number;
  isPayer: boolean;
}

export interface SettlementResult {
  total: number;
  headcount: number;
  share: number;
  rows: SettlementRow[];
}

/**
 * 출석자 기준 1/N 정산.
 * 정수 원 단위로 내림하고, 남는 금액은 결제자가 부담한다 (기획서 가드레일).
 * 결제자는 이미 낸 돈이 있으므로 송금 대상(amountDue)이 0이다.
 */
export function calcSettlement(
  attendees: Attendee[],
  expenses: Expense[]
): SettlementResult {
  const present = attendees.filter((a) => a.attended);
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);
  const headcount = present.length;
  const share = headcount > 0 ? Math.floor(total / headcount) : 0;
  const payerIds = new Set(expenses.map((e) => e.payerId));

  const rows = present.map((a) => ({
    userId: a.id,
    nickname: a.nickname,
    amountDue: payerIds.has(a.id) ? 0 : share,
    isPayer: payerIds.has(a.id),
  }));

  return { total, headcount, share, rows };
}

export function formatWon(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}
