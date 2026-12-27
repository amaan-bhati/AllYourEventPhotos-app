"use client";

import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, Button, cx, ErrorText, Input } from "./ui";

/** Creates a top-level event (collapsible panel), or a sub-event (inline row) when parentId is given. */
export function CreateEventForm({ parentId, onCreated }: { parentId?: string; onCreated?: () => void }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    const body = Object.fromEntries([...form.entries()].filter(([, v]) => v !== ""));
    try {
      const { id } = await api<{ id: string }>("/api/events", {
        method: "POST",
        body: JSON.stringify({ ...body, parentId }),
      });
      if (onCreated) {
        onCreated();
        setFormKey((k) => k + 1);
      } else router.push(`/dashboard/events/${id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (parentId) {
    return (
      <form key={formKey} action={submit} className="space-y-2">
        <div className="flex gap-2">
          <div className="flex-1">
            <Input name="name" required placeholder="Sub-event, e.g. Haldi" aria-label="Sub-event name" />
          </div>
          <Button variant="secondary" size="icon" loading={busy} aria-label="Add sub-event">
            {!busy && <Plus className="size-4" />}
          </Button>
        </div>
        <ErrorText>{error}</ErrorText>
      </form>
    );
  }

  return (
    <div
      className={cx(
        "animate-enter overflow-hidden rounded-xl border bg-surface transition-colors duration-300 [animation-delay:60ms]",
        open ? "border-line-2" : "border-dashed border-line-2 hover:border-fg-3",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="focus-ring flex w-full items-center gap-3 px-5 py-4 text-left"
      >
        <span
          className={cx(
            "grid size-8 place-items-center rounded-lg border border-line-2 transition-transform duration-300",
            open && "rotate-45",
          )}
        >
          <Plus className="size-4" />
        </span>
        <span>
          <span className="block text-[15px] font-medium">New event</span>
          <span className="block text-[13px] text-fg-3">A wedding, a birthday, an offsite. Add sub-events inside it later.</span>
        </span>
        {open && <X className="ml-auto size-4 text-fg-3" />}
      </button>
      <div className={cx("grid transition-[grid-template-rows] duration-300 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <form action={submit} className="grid gap-4 border-t border-line px-5 py-5 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
            <Input label="Name" name="name" required placeholder="Aman & Riya's wedding" tabIndex={open ? 0 : -1} />
            <Input label="Date" name="eventDate" type="date" tabIndex={open ? 0 : -1} />
            <Input
              label="Guest PIN"
              name="pin"
              required
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              placeholder="4 digits"
              className="font-mono tracking-[0.3em]"
              tabIndex={open ? 0 : -1}
            />
            <Button size="lg" className="h-10" loading={busy} tabIndex={open ? 0 : -1}>
              Create
            </Button>
            <div className="sm:col-span-4">
              <ErrorText>{error}</ErrorText>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
