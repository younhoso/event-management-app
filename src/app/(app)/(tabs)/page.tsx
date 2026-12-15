import { HomeFeed } from "@/components/events/HomeFeed";
import { getMockEvents } from "@/lib/mock-data";

export default function HomePage() {
  return <HomeFeed events={getMockEvents()} />;
}
