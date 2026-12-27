import { NextResponse, type NextRequest } from "next/server";

/** SITE_ONLY=1: the deploy is the marketing site, so app routes are switched off. */
export function proxy(req: NextRequest) {
  if (process.env.SITE_ONLY !== "1") return NextResponse.next();
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not available yet" }, { status: 404 });
  }
  return NextResponse.redirect(new URL("/", req.url));
}

export const config = {
  matcher: ["/login", "/signup", "/dashboard/:path*", "/api/:path*", "/s/:path*"],
};
