export const revalidate = 60;

import type { Metadata } from "next";
import { fetchCosmicObjectOrNull } from "@/app/lib/cosmic";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import EventsPageClient from "./EventsPageClient";

export const metadata: Metadata = {
  title: "Events",
  description:
    "BRYTE events including Science & Career Day, Ice Skating, Movie Night, Graduation, and Tutor Training.",
};

export default async function EventsPage() {
  const cosmic = await fetchCosmicObjectOrNull({
    type: "pages",
    slug: "events",
    props: "slug,title,metadata,type",
    depth: 2,
  });

  const siteSettings = await fetchSiteSettings();

  return (
    <EventsPageClient cosmic={cosmic as never} siteSettings={siteSettings} />
  );
}
