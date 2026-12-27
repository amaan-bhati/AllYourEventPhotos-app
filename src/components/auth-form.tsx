"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ThemeToggle } from "./client-ui";
import { api, Button, ErrorText, Input, Logo } from "./ui";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const login = mode === "login";

  async function submit(form: FormData) {
    setBusy(true);
    setError("");
    try {
      await api(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(Object.fromEntries(form)) });
      router.push("/dashboard");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-16">
      <div className="bg-grid mask-fade pointer-events-none absolute inset-0" aria-hidden />
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="relative w-full max-w-[380px] animate-enter">
        <Link href="/" className="mx-auto mb-8 grid size-11 place-items-center rounded-xl border border-line bg-surface shadow-sm">
          <Logo className="size-5" />
        </Link>
        <h1 className="text-center text-2xl font-semibold tracking-tight">
          {login ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-2 text-center text-sm text-fg-2">
          {login ? "Sign in to manage your events." : "Hosts only. Your guests never need an account."}
        </p>

        <form action={submit} className="mt-8 space-y-4 rounded-xl border border-line bg-surface p-6 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.12)]">
          {!login && <Input label="Name" name="name" required autoComplete="name" placeholder="Riya Sharma" />}
          <Input label="Email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
          <Input
            label="Password"
            name="password"
            type="password"
            required
            minLength={login ? 1 : 8}
            autoComplete={login ? "current-password" : "new-password"}
            hint={login ? undefined : "At least 8 characters."}
          />
          <ErrorText>{error}</ErrorText>
          <Button className="group w-full" size="lg" loading={busy}>
            {login ? "Sign in" : "Create account"}
            {!busy && <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-fg-2">
          {login ? "New here? " : "Have an account? "}
          <Link
            className="font-medium text-fg underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-fg"
            href={login ? "/signup" : "/login"}
          >
            {login ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </div>
    </main>
  );
}
