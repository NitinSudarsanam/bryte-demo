export const revalidate = 60;

import type { Metadata } from "next";
import {
  fetchCosmicObjectOrNull,
  isCosmicNotFound,
  fetchCosmicObject,
} from "@/app/lib/cosmic";
import type { CosmicImage } from "@/app/lib/cosmic-images";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import HomePageClient from "./HomePageClient";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const cosmic = await fetchCosmicObject({
      type: "pages",
      slug: "home-page",
      props: "slug,title,metadata",
      depth: 0,
    });
    const meta = (cosmic?.metadata || {}) as Record<string, unknown>;
    const seoTitle =
      typeof meta.seo_title === "string" ? meta.seo_title.trim() : "";
    const seoDescription =
      typeof meta.seo_description === "string"
        ? meta.seo_description.trim()
        : "";
    return {
      title: seoTitle
        ? { absolute: seoTitle }
        : {
            absolute: "BRYTE - Brown Refugee Youth Tutoring & Enrichment",
          },
      description:
        seoDescription ||
        "BRYTE works with refugee youth grades K-12 in the home, supporting their self-empowerment through academic tutoring and mentoring.",
    };
  } catch {
    return {
      title: {
        absolute: "BRYTE - Brown Refugee Youth Tutoring & Enrichment",
      },
      description:
        "BRYTE works with refugee youth grades K-12 in the home, supporting their self-empowerment through academic tutoring and mentoring.",
    };
  }
}

export default async function HomePage() {
  let cosmic = null;
  try {
    cosmic = await fetchCosmicObject({
      type: "pages",
      slug: "home-page",
      props: "slug,title,metadata,type",
      depth: 2,
    });
  } catch (error) {
    if (!isCosmicNotFound(error) && process.env.NODE_ENV === "development") {
      console.error("Error fetching home page:", error);
    }
  }

  const homeStatsSection = await fetchCosmicObjectOrNull<{
    id?: string;
    slug?: string;
    title?: string;
    metadata?: Record<string, unknown>;
  }>({
    type: "sections",
    slug: "home-stats",
    props: "slug,title,metadata,type",
    depth: 1,
  });

  const homeSlideshowSection = await fetchCosmicObjectOrNull<{
    id?: string;
    slug?: string;
    title?: string;
    metadata?: { images?: unknown[] };
  }>({
    type: "sections",
    slug: "home-slideshow",
    props: "slug,title,metadata,type",
    depth: 2,
  });

  const whatsBryteSection = await fetchCosmicObjectOrNull<{
    slug?: string;
    metadata?: { header?: string; body_text?: string; images?: CosmicImage[] };
  }>({
    type: "sections",
    slug: "about-us-why-bryte",
    props: "slug,metadata",
    depth: 1,
  });

  const howItWorksSection = await fetchCosmicObjectOrNull<{
    metadata?: { header?: string; body_text?: string };
  }>({
    type: "sections",
    slug: "home-how-bryte-helps",
    props: "metadata",
    depth: 0,
  });

  const siteSettings = await fetchSiteSettings();

  return (
    <HomePageClient
      cosmic={cosmic}
      whatsBryte={whatsBryteSection?.metadata?.header ? whatsBryteSection : null}
      howItWorks={
        howItWorksSection?.metadata?.header
          ? {
              title: howItWorksSection.metadata.header,
              bodyHtml: howItWorksSection.metadata.body_text || "",
            }
          : null
      }
      homeStatsSection={homeStatsSection}
      homeSlideshowSection={homeSlideshowSection as never}
      siteSettings={siteSettings}
    />
  );
}
