import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";

export default async function Home() {
  if (await currentUser()) redirect("/dashboard");
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-24">
      <h1 className="text-3xl font-semibold">AllYourEventPhotos</h1>
      <p className="mt-3 text-neutral-600">
        Upload every photo from an event once. Guests open a link, enter a PIN and take a selfie to get the photos
        they are in.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/signup" className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white">
          Create admin account
        </Link>
        <Link href="/login" className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium">
          Sign in
        </Link>
      </div>
    </main>
  );
}
