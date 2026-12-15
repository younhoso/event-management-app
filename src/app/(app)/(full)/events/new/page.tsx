import { EventForm } from "@/components/events/EventForm";
import { getMockEvent } from "@/lib/mock-data";

export const metadata = { title: "모임 만들기 - 모여요" };

interface PageProps {
  searchParams: Promise<{ clone?: string }>;
}

// ?clone=<shareCode> 로 들어오면 지난 회차 정보를 채워서 정기 모임을 이어 만든다
export default async function NewEventPage({ searchParams }: PageProps) {
  const { clone } = await searchParams;
  const source = clone ? getMockEvent(clone) : undefined;

  return (
    <EventForm
      cloneTitle={source?.title}
      defaults={
        source && {
          title: source.title,
          kind: source.kind,
          location: source.location,
          capacity: source.capacity,
          fee: source.fee,
          description: source.description,
        }
      }
    />
  );
}
