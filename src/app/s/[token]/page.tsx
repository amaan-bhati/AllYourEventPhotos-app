import type { Metadata } from "next";
import { GuestView } from "@/components/guest/guest-view";

export const metadata: Metadata = { title: "Event photos", robots: { index: false, follow: false } };

export default async function SharePage(props: PageProps<"/s/[token]">) {
  const { token } = await props.params;
  return <GuestView token={token} />;
}
