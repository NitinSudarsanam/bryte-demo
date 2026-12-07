import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.brownbryte.org";

  const routes = [
    "",
    "/pages/about",
    "/pages/faqs",
    "/pages/resources",
    "/pages/calendar",
    "/pages/partners",
    "/pages/events",
    "/pages/contact",
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.8,
  }));
}
