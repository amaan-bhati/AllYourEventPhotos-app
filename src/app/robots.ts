import type { MetadataRoute } from "next";
import { siteUrl } from "@/app-ext/site/config";

export default function robots(): MetadataRoute.Robots {
  return {
    // Share links, the dashboard and the API are private by design.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/s/", "/login", "/signup"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
