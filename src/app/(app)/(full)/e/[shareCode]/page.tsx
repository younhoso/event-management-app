import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { EventDetail } from "@/components/events/EventDetail";
import { ShareButton } from "@/components/events/ShareButton";
import { getMockEvent } from "@/lib/mock-data";

interface PageProps {
  params: Promise<{ shareCode: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { shareCode } = await params;
  const event = getMockEvent(shareCode);
  return { title: event ? `${event.title} - 모여요` : "모임을 찾을 수 없어요" };
}

// 공유 링크 진입점. 알림이 없는 MVP에서는 이 URL이 곧 초대장이다.
export default async function EventPage({ params }: PageProps) {
  const { shareCode } = await params;
  const event = getMockEvent(shareCode);
  if (!event) notFound();

  return (
    <>
      <PageHeader title={event.title} right={<ShareButton event={event} />} />
      <EventDetail event={event} />
    </>
  );
}
