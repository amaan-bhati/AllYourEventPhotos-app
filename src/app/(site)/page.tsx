import { redirect } from "next/navigation";
import { Landing } from "@/app-ext/components/landing";
import { primaryCta, siteOnly } from "@/app-ext/site/config";
import { currentUser } from "@/lib/auth";

export default async function Home() {
  // The marketing-only deploy has no database, so skip the session check there.
  if (!siteOnly() && (await currentUser())) redirect("/dashboard");
  return <Landing cta={primaryCta()} />;
}
