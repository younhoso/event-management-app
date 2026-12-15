import type { Attendee, MeetingEvent, RsvpStatus } from "@/types/event";

// Supabase 연동 전까지 사용하는 목 데이터 (기획서 M2~M6에서 실데이터로 교체)

const NAMES = [
  "민준", "서연", "도윤", "지우", "하준", "서윤", "예준", "수아",
  "시우", "하은", "주원", "지안", "건우", "다은", "현우", "유나",
];

function makeAttendees(
  going: number,
  opts: { maybe?: number; notGoing?: number; attended?: boolean; paidCount?: number } = {}
): Attendee[] {
  const list: Attendee[] = [];
  let i = 0;
  const push = (status: RsvpStatus, count: number) => {
    for (let n = 0; n < count; n++, i++) {
      list.push({
        id: `u${i}`,
        nickname: NAMES[i % NAMES.length],
        status,
        attended: status === "going" && !!opts.attended,
        paid: status === "going" && i < (opts.paidCount ?? 0),
      });
    }
  };
  push("going", going);
  push("maybe", opts.maybe ?? 0);
  push("not_going", opts.notGoing ?? 0);
  return list;
}

function dayLabel(offset: number) {
  if (offset === 0) return "오늘";
  if (offset === 1) return "내일";
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const week = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
  return `${d.getMonth() + 1}/${d.getDate()}(${week})`;
}

export function getMockEvents(): MeetingEvent[] {
  return [
    {
      shareCode: "swim-tue",
      title: "화요 아침 수영",
      summary: "자유수영 · 초중급 · 레인 2개",
      description:
        "매주 화요일 아침 연남 스포츠센터 25m 레인을 빌려서 함께 수영해요. 수모와 수경은 꼭 챙겨 오세요. 끝나고 근처에서 간단히 아침을 먹습니다.",
      kind: "regular",
      emoji: "🏊",
      cover: "from-sky-400 to-blue-600",
      hostName: "윤호",
      isHost: true,
      location: "연남 스포츠센터 수영장",
      distanceKm: 0.3,
      dayOffset: 0,
      dayLabel: dayLabel(0),
      time: "07:00 ~ 08:30",
      capacity: 10,
      rounds: 24,
      fee: 8000,
      originalFee: 10000,
      myStatus: "going",
      notice: "오늘은 3번 레인이 점검 중이라 1, 2번 레인만 써요. 5분 일찍 모여요!",
      attendees: makeAttendees(8, { maybe: 2, notGoing: 1, attended: true, paidCount: 3 }),
      comments: [
        { id: "c1", nickname: "서연", body: "수모 안 가져왔는데 대여되나요?", timeAgo: "10분 전" },
        { id: "c2", nickname: "윤호", body: "입구에서 1,000원에 빌려줘요!", timeAgo: "5분 전" },
      ],
      expenses: [
        { id: "e1", title: "레인 대여료", amount: 56000, payerId: "u0" },
        { id: "e2", title: "아침 식사", amount: 27200, payerId: "u1" },
      ],
    },
    {
      shareCode: "gym-fri",
      title: "금요 퇴근 헬스",
      summary: "하체 데이 · 3대 운동 · 스팟 가능",
      description:
        "퇴근 후 같이 하체 운동해요. 스쿼트, 데드리프트 위주로 서로 스팟 봐줍니다. 초보 환영!",
      kind: "regular",
      emoji: "🏋️",
      cover: "from-orange-400 to-rose-600",
      hostName: "지훈",
      isHost: false,
      location: "에이블짐 연남점",
      distanceKm: 0.5,
      dayOffset: 0,
      dayLabel: dayLabel(0),
      time: "19:10 ~ 20:40",
      capacity: 6,
      rounds: 12,
      fee: 0,
      myStatus: null,
      notice: null,
      attendees: makeAttendees(6, { maybe: 1 }),
      comments: [{ id: "c1", nickname: "도윤", body: "다음 주는 상체 데이인가요?", timeAgo: "1시간 전" }],
      expenses: [],
    },
    {
      shareCode: "bbq-sat",
      title: "연말 친구 모임 고기파티",
      summary: "삼겹살 · 2차 노래방 · 회비 N빵",
      description:
        "한 해 마무리하는 번개 모임! 연남동 고깃집에서 모여요. 먹고 싶은 메뉴 있으면 댓글로 남겨주세요.",
      kind: "oneoff",
      emoji: "🍻",
      cover: "from-amber-400 to-red-500",
      hostName: "수아",
      isHost: false,
      location: "연남동 참숯고기집",
      distanceKm: 0.8,
      dayOffset: 1,
      dayLabel: dayLabel(1),
      time: "18:30 ~ 21:30",
      capacity: 12,
      rounds: 1,
      fee: 25000,
      myStatus: "maybe",
      notice: "예약은 18:30 12명으로 잡아뒀어요. 늦으면 단톡방에 알려주세요.",
      attendees: makeAttendees(7, { maybe: 3, notGoing: 2 }),
      comments: [],
      expenses: [],
    },
    {
      shareCode: "run-sun",
      title: "일요 한강 러닝 크루",
      summary: "5km · 페이스 6분대 · 완주 후 커피",
      description: "여의도 한강공원에서 가볍게 5km 뛰어요. 러닝 후 커피 한 잔!",
      kind: "regular",
      emoji: "🏃",
      cover: "from-emerald-400 to-teal-600",
      hostName: "하준",
      isHost: false,
      location: "여의나루역 2번 출구",
      distanceKm: 4.2,
      dayOffset: 3,
      dayLabel: dayLabel(3),
      time: "08:00 ~ 09:30",
      capacity: 15,
      rounds: 31,
      fee: 0,
      myStatus: null,
      notice: null,
      attendees: makeAttendees(9, { maybe: 2 }),
      comments: [],
      expenses: [],
    },
    {
      shareCode: "board-wed",
      title: "수요 보드게임 번개",
      summary: "초보 환영 · 카탄 · 스플렌더",
      description: "퇴근하고 가볍게 보드게임 한 판! 룰은 제가 알려드려요.",
      kind: "oneoff",
      emoji: "🎲",
      cover: "from-violet-400 to-fuchsia-600",
      hostName: "다은",
      isHost: false,
      location: "홍대 보드게임카페 쥬사위",
      distanceKm: 1.1,
      dayOffset: 1,
      dayLabel: dayLabel(1),
      time: "20:00 ~ 22:30",
      capacity: 6,
      rounds: 1,
      fee: 9000,
      originalFee: 12000,
      myStatus: null,
      notice: null,
      attendees: makeAttendees(6),
      comments: [],
      expenses: [],
    },
  ];
}

export function getMockEvent(shareCode: string) {
  return getMockEvents().find((e) => e.shareCode === shareCode);
}
