"use client";

import Link from "next/link";
import sanitizeHtml from "sanitize-html";
import AccordionComponent from "@/app/components/accordion";
import Masthead from "@/app/components/masthead/masthead";
import EmptyState from "@/app/components/empty-state";
import PageCta from "@/app/components/page-cta";
import { parsePageTitle } from "@/app/lib/cosmic-masthead";
import type { SiteSettings } from "@/app/lib/site-settings";

interface CosmicSection {
  id: string;
  slug: string;
  title?: string;
  metadata: {
    header?: string | null;
    body_text?: string;
  };
}

interface CosmicData {
  metadata: {
    title?: string;
    sections?: CosmicSection[];
    [key: string]: unknown;
  };
}

interface FAQsPageClientProps {
  cosmic: CosmicData | null;
  siteSettings: SiteSettings;
}

export default function FAQsPageClient({
  cosmic,
  siteSettings,
}: FAQsPageClientProps) {
  const sections = cosmic?.metadata?.sections || [];

  const faqItems = sections
    .map((section) => ({
      section,
      question: (section.metadata?.header || section.title || "").trim(),
    }))
    .filter(({ section, question }) => question && section.metadata?.body_text)
    .map(({ section, question }, index) => ({
      id: section.id || `item-${index + 1}`,
      title: question,
      content: (
        <div
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(section.metadata?.body_text || ""),
          }}
        />
      ),
    }));

  const pageTitle = parsePageTitle(cosmic?.metadata as Record<string, unknown> | undefined, "FAQ");

  return (
    <>
      <Masthead title={pageTitle} />
      {faqItems.length > 0 ? (
        <>
          <AccordionComponent items={faqItems} />
          <p className="page-note">
            Still have questions? <Link href="/pages/contact">Contact us</Link>
            {siteSettings.contactEmail && (
              <>
                {" "}or email{" "}
                <a href={`mailto:${siteSettings.contactEmail}`}>
                  {siteSettings.contactEmail}
                </a>
              </>
            )}
            .
          </p>
        </>
      ) : (
        <EmptyState title="FAQ content updating" />
      )}
      <PageCta settings={siteSettings} />
    </>
  );
}
