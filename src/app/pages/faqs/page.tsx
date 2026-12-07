export const revalidate = 60;

import type { Metadata } from "next";
import { fetchCosmicObjectOrNull } from "@/app/lib/cosmic";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import FAQsPageClient from "./FAQsPageClient";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about tutoring with BRYTE at Brown University.",
};

async function fetchFaqPage() {
  // Prefer slug `faqs`; fall back to legacy `faq-partners`
  for (const slug of ["faqs", "faq-partners"] as const) {
    const page = await fetchCosmicObjectOrNull({
      type: "pages",
      slug,
      props: "slug,title,metadata,type",
      depth: 1,
    });
    if (page) return page;
  }
  return null;
}

export default async function FAQsPage() {
  const cosmic = await fetchFaqPage();
  const siteSettings = await fetchSiteSettings();
  return <FAQsPageClient cosmic={cosmic as never} siteSettings={siteSettings} />;
}
