import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://studio.tanami360.com";
  const now = new Date();
  const routes = [
    { path: "", priority: 1.0, freq: "daily" as const },
    { path: "/context-studio", priority: 0.95, freq: "daily" as const },
    { path: "/vault", priority: 0.95, freq: "daily" as const },
    { path: "/method", priority: 0.9, freq: "daily" as const },
    { path: "/toolkit", priority: 0.9, freq: "weekly" as const },
    { path: "/affiliate", priority: 0.9, freq: "daily" as const },
    { path: "/feed", priority: 0.9, freq: "daily" as const },
    { path: "/workspace", priority: 0.85, freq: "weekly" as const },
    { path: "/portfolio/live", priority: 0.85, freq: "weekly" as const },
    { path: "/creators", priority: 0.85, freq: "weekly" as const },
    { path: "/legal", priority: 0.6, freq: "monthly" as const },
  ];

  return routes.map((r) => ({
    url: `${baseUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}