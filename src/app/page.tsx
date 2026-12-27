import { redirect } from "next/navigation";
import { Landing } from "@/app-ext/components/landing";
import { currentUser } from "@/lib/auth";

export default async function Home() {
  if (await currentUser()) redirect("/dashboard");
  return <Landing />;
}
