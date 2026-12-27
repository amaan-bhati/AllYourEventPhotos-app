import { UsageMeter } from "@/app-ext/components/usage-meter";
import { CreateEventForm } from "@/components/create-event-form";
import { EventList } from "@/components/event-list";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Your events</h1>
        <p className="text-sm text-neutral-600">Each event and sub-event gets its own share links.</p>
      </div>
      <UsageMeter />
      <CreateEventForm />
      <EventList />
    </div>
  );
}
