"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Button, Card, ErrorText, Input } from "./ui";

/** Creates a top-level event, or a sub-event when parentId is given. */
export function CreateEventForm({ parentId, onCreated }: { parentId?: string; onCreated?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    const body = Object.fromEntries([...form.entries()].filter(([, v]) => v !== ""));
    try {
      const { id } = await api<{ id: string }>("/api/events", {
        method: "POST",
        body: JSON.stringify({ ...body, parentId }),
      });
      if (onCreated) onCreated();
      else router.push(`/dashboard/events/${id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h2 className="mb-4 font-medium">{parentId ? "Add a sub-event" : "New event"}</h2>
      <form action={submit} className="grid gap-4 sm:grid-cols-4 sm:items-end">
        <div className="sm:col-span-2">
          <Input label="Name" name="name" required placeholder={parentId ? "Haldi" : "Aman & Riya's wedding"} />
        </div>
        <Input label="Date" name="eventDate" type="date" />
        {!parentId && (
          <Input
            label="4 digit PIN"
            name="pin"
            required
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            placeholder="1234"
          />
        )}
        <div className={parentId ? "" : "sm:col-span-4"}>
          <Button disabled={busy}>{busy ? "Creating" : parentId ? "Add" : "Create event"}</Button>
        </div>
      </form>
      <ErrorText>{error}</ErrorText>
    </Card>
  );
}
