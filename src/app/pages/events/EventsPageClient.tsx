"use client";

import sanitizeHtml from "sanitize-html";
import Masthead from "@/app/components/masthead/masthead";
import EmptyState from "@/app/components/empty-state";
import PageCta from "@/app/components/page-cta";
import { getSectionImages, type CosmicImage } from "@/app/lib/cosmic-images";
import { parsePageTitle } from "@/app/lib/cosmic-masthead";
import type { SiteSettings } from "@/app/lib/site-settings";
import EventFeature, { type EventFeatureProps } from "./EventFeature";
import "./events.css";

interface CosmicSection {
  id: string;
  slug: string;
  metadata: {
    header: string;
    body_text: string;
    images?: string[] | CosmicImage[];
  };
}

interface CosmicData {
  metadata: {
    title?: string;
    sections?: CosmicSection[];
    images?: CosmicImage[];
    [key: string]: unknown;
  };
}

interface EventsPageClientProps {
  cosmic: CosmicData | null;
  siteSettings: SiteSettings;
}

const ACCENTS: EventFeatureProps["accent"][] = ["maroon", "orange", "green"];

export default function EventsPageClient({
  cosmic,
  siteSettings,
}: EventsPageClientProps) {
  const sections = cosmic?.metadata?.sections || [];
  const pageImages = cosmic?.metadata?.images || [];

  const events: EventFeatureProps[] = sections
    .filter((section) => section.metadata?.header)
    .map((section, index) => ({
      id: section.slug || `event-${index + 1}`,
      title: section.metadata.header,
      bodyHtml: sanitizeHtml(section.metadata.body_text || ""),
      images: getSectionImages(section, pageImages),
      accent: ACCENTS[index % ACCENTS.length],
    }));

  const pageTitle = parsePageTitle(
    cosmic?.metadata as Record<string, unknown> | undefined,
    "Events"
  );

  return (
    <>
      <Masthead title={pageTitle} />

      {events.length > 0 ? (
        <div className="events">
          <nav className="events-jump" aria-label="Events on this page">
            <ul>
              {events.map((event) => (
                <li key={event.id}>
                  <a href={`#${event.id}`}>{event.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="events-list">
            {events.map((event) => (
              <EventFeature key={event.id} {...event} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          title="Events content updating"
          message="Event details are being refreshed. Check the calendar for upcoming dates."
          ctaHref="/pages/calendar"
          ctaLabel="View calendar"
        />
      )}
      <PageCta settings={siteSettings} showCalendar />
    </>
  );
}
