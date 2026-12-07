export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import sanitizeHtml from "sanitize-html";
import { fetchCosmicObjectOrNull } from "@/app/lib/cosmic";
import { parsePageTitle } from "@/app/lib/cosmic-masthead";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import CalendarEmbed from "./calendar";
import "./calendar.css";
import Section from "@/app/components/section/section";
import Masthead from "@/app/components/masthead/masthead";
import PageCta from "@/app/components/page-cta";

export const metadata: Metadata = {
  title: "Calendar",
  description:
    "Upcoming BRYTE events, tutoring sessions, and community activities.",
};

export default async function CalendarPage() {
  const calendarPage = (await fetchCosmicObjectOrNull({
    type: "pages",
    slug: "calendar",
    props: "slug,title,metadata,type",
    depth: 1,
  })) as { metadata?: Record<string, unknown> } | null;

  const calendarSection = (await fetchCosmicObjectOrNull({
    type: "sections",
    slug: "calendar-section",
    props: "slug,title,metadata,type",
    depth: 1,
  })) as {
    metadata?: { header?: string; body_text?: string };
  } | null;

  const title = calendarSection?.metadata?.header?.trim();
  const bodyHtml = calendarSection?.metadata?.body_text?.trim();
  const siteSettings = await fetchSiteSettings();

  const pageTitle = parsePageTitle(calendarPage?.metadata, "Calendar");

  return (
    <div>
      <Masthead title={pageTitle} />

      {(title || bodyHtml) && (
        <Section
            title={title || "Calendar"}
            content={
              bodyHtml ? (
                <div
                  dangerouslySetInnerHTML={{
                    __html: sanitizeHtml(bodyHtml),
                  }}
                />
              ) : (
                <p>
                  See upcoming tutoring and enrichment dates below. For event
                  details, visit{" "}
                  <Link href="/pages/events">Events</Link>.
                </p>
              )
            }
            sectionBackgroundColor="#FCE794"
            sectionTextColor="#22300d"
          />
      )}

      <div className="calendar-container-container">
        <CalendarEmbed />
      </div>

      <p className="page-note">
        Looking for event descriptions?{" "}
        <Link href="/pages/events">
          Browse Events
        </Link>
        .
      </p>

      <PageCta settings={siteSettings} showCalendar={false} />
    </div>
  );
}
