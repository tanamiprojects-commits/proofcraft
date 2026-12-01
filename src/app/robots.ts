import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://tanami360.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/context-studio", "/vault", "/affiliate", "/feed", "/toolkit", "/method", "/creators", "/portfolio/", "/deals/", "/legal"],
        disallow: ["/admin", "/api/", "/auth", "/workspace"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}