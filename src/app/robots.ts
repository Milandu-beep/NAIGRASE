import type { MetadataRoute } from "next";
import { publicSiteUrl } from "@/lib/utils";

export default function robots(): MetadataRoute.Robots {
  const url = publicSiteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api", "/billet"] }],
    sitemap: `${url}/sitemap.xml`,
    host: url,
  };
}
