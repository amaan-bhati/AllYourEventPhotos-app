import { UsageMeter } from "@/app-ext/components/usage-meter";
import { CreateEventForm } from "@/components/create-event-form";
import { EventList } from "@/components/event-list";

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <div className="flex animate-enter flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Events</h1>
          <p className="mt-1.5 text-sm text-fg-2">Each event and sub-event gets its own share links and PIN.</p>
        </div>
        <UsageMeter />
      </div>
      <CreateEventForm />
      <EventList />
    </div>
  );
}
