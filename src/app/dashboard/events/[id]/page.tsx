import { EventManager } from "@/components/event-manager";

export default async function EventPage(props: PageProps<"/dashboard/events/[id]">) {
  const { id } = await props.params;
  return <EventManager key={id} id={id} />;
}
