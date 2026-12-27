"use client";

import { useState } from "react";
import { api, Button, ErrorText } from "../ui";

export function PinScreen({ token, name, onUnlocked }: { token: string; name: string; onUnlocked: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await api(`/api/share/${token}/unlock`, { method: "POST", body: JSON.stringify({ pin }) });
      onUnlocked();
    } catch (e) {
      setError((e as Error).message);
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-xs px-4 py-24 text-center">
      <h1 className="text-xl font-semibold">{name}</h1>
      <p className="mt-2 text-sm text-neutral-600">Enter the 4 digit PIN from the host.</p>
      <form action={submit} className="mt-6 space-y-4">
        <input
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          aria-label="PIN"
          className="w-full rounded-lg border border-neutral-300 px-3 py-3 text-center text-2xl tracking-[0.5em] outline-none focus:border-neutral-900"
        />
        <ErrorText>{error}</ErrorText>
        <Button className="w-full" disabled={busy || pin.length !== 4}>
          {busy ? "Checking" : "Open"}
        </Button>
      </form>
    </main>
  );
}
