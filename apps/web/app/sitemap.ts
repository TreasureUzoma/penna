import { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  // Keep this host aligned with metadataBase and robots.txt so search
  // engines see one canonical version of each URL.
  const baseUrl = process.env.NEXT_PUBLIC_WEB_URL || "https://www.penna.dev";
  const docsPages = [
    "getting-started",
    "guides/dashboard-overview",
    "guides/managing-subscribers",
    "guides/segments",
    "guides/custom-domain",
    "guides/compose-send",
    "guides/analytics",
    "guides/team-collaboration",
    "guides/billing-plans",
    "examples/nextjs-newsletter-signup",
    "integrations/create",
    "integrations/get",
    "integrations/posts",
    "integrations/send-newsletter",
    "integrations/segments",
    "integrations/webhooks",
    "integrations/mcp",
    "best-practices/email-deliverability",
    "best-practices/avoid-spam",
    "best-practices/avoid-promotions-tab",
    "best-practices/writing-effective-newsletters",
    "best-practices/subscriber-engagement",
    "best-practices/list-hygiene",
  ];

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/docs`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...docsPages.map((page) => ({
      url: `${baseUrl}/docs/${page}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: `${baseUrl}/pricing`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/refund`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
