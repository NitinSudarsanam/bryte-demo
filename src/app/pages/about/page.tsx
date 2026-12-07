export const revalidate = 60;

import type { Metadata } from "next";
import {
  fetchCosmicObjectOrNull,
  fetchCosmicObjects,
  isCosmicNotFound,
} from "@/app/lib/cosmic";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import AboutPage from "./AboutPage";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about BRYTE's mission, values, and the student team supporting refugee youth in Providence.",
};

type CosmicPage = {
  metadata?: {
    sections?: Array<{ slug?: string; metadata?: Record<string, unknown> }>;
    [key: string]: unknown;
  };
};

type TeamSection = {
  metadata?: {
    people?: unknown[];
    [key: string]: unknown;
  };
};

export default async function Page() {
  const cosmic = await fetchCosmicObjectOrNull<CosmicPage>({
    type: "pages",
    slug: "about-us",
    props: "slug,title,metadata,type",
    depth: 2,
  });

  let teamSection: TeamSection | null = null;
  let teamMembers: unknown[] = [];

  teamSection = await fetchCosmicObjectOrNull<TeamSection>({
    type: "sections",
    slug: "about-us-our-team",
    props: "slug,title,metadata,type",
    depth: 2,
  });

  teamMembers = teamSection?.metadata?.people || [];

  if (teamMembers.length < 5) {
    try {
      const directTeamMembers = await fetchCosmicObjects({
        type: "people",
        props: "slug,title,metadata,type",
        depth: 1,
        limit: 100,
      });

      if (directTeamMembers && directTeamMembers.length > teamMembers.length) {
        teamMembers = directTeamMembers;
      }
    } catch (error) {
      if (!isCosmicNotFound(error) && process.env.NODE_ENV === "development") {
        console.error("Error fetching people:", error);
      }
    }
  }

  const [whatsBryteSection, whyBryteSection] = await Promise.all(
    ["about-us-why-bryte", "home-why-bryte"].map((slug) =>
      fetchCosmicObjectOrNull({
        type: "sections",
        slug,
        props: "slug,title,metadata,type",
        depth: 1,
      })
    )
  );

  const enhancedTeamSection = teamSection
    ? {
        ...teamSection,
        metadata: {
          ...teamSection.metadata,
          people: teamMembers,
        },
      }
    : null;

  const siteSettings = await fetchSiteSettings();

  return (
    <AboutPage
      cosmic={cosmic as never}
      introSections={[whatsBryteSection, whyBryteSection].filter(Boolean) as never}
      teamSection={enhancedTeamSection as never}
      siteSettings={siteSettings}
    />
  );
}
