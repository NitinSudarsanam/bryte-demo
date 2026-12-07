export const revalidate = 60;

import type { Metadata } from "next";
import Link from "next/link";
import Masthead from "@/app/components/masthead/masthead";
import Slideshow from "@/app/components/slideshow";
import Section from "@/app/components/section/section";
import EmptyState from "@/app/components/empty-state";
import PageCta from "@/app/components/page-cta";
import { fetchCosmicObjectOrNull } from "@/app/lib/cosmic";
import {
  getSectionImage,
  mapImagesToSlides,
  resolveSlideshowImages,
  type CosmicImage,
} from "@/app/lib/cosmic-images";
import { parsePageTitle } from "@/app/lib/cosmic-masthead";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import sanitizeHtml from "sanitize-html";
import "./partners.css";

const ACCENTS = ["maroon", "orange", "green"];

export const metadata: Metadata = {
  title: "Community Partners",
  description:
    "Learn about BRYTE's community partners and how we work together.",
};

export default async function PartnersPage() {
  type PartnerSection = {
    id?: string;
    slug?: string;
    title?: string;
    metadata?: {
      header?: string;
      body_text?: string;
      images?: string[] | CosmicImage[];
    };
  };

  const cosmic = await fetchCosmicObjectOrNull<{
    metadata?: {
      sections?: PartnerSection[];
      images?: CosmicImage[];
    };
  }>({
    type: "pages",
    slug: "community-partners",
    props: "slug,title,metadata,type",
    depth: 2,
  });

  const partnersSlideshow = await fetchCosmicObjectOrNull<{
    metadata?: {
      header?: string;
      images?: CosmicImage[];
    };
  }>({
    type: "sections",
    slug: "slideshow",
    props: "slug,title,metadata,type",
    depth: 2,
  });

  const sections = cosmic?.metadata?.sections || [];
  const firstSection = sections.length > 0 ? sections[0] : null;
  const partners = sections.slice(1).filter((section) => section.metadata?.header);

  const pageImages: CosmicImage[] = cosmic?.metadata?.images || [];
  const pageSlides = mapImagesToSlides(pageImages);
  const partnersSlides = resolveSlideshowImages(partnersSlideshow, []);
  const slides = pageSlides.length > 0 ? pageSlides : partnersSlides;
  const slideshowCaption =
    partnersSlideshow?.metadata?.header ||
    sections.find((section) =>
      section.slug?.toLowerCase().includes("slideshow")
    )?.metadata?.header ||
    "";

  const pageTitle = parsePageTitle(cosmic?.metadata as Record<string, unknown> | undefined, "Our Partners");

  const hasContent = sections.length > 0 || slides.length > 0;
  const siteSettings = await fetchSiteSettings();

  return (
    <div>
      <Masthead title={pageTitle} />
      {firstSection?.metadata?.header && (
        <Section
          title={firstSection.metadata.header}
          content={
            <div
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(firstSection.metadata.body_text || ""),
              }}
            />
          }
          image={getSectionImage(firstSection, pageImages)}
          imagePosition="right"
          sectionBackgroundColor="var(--butter)"
          sectionTextColor="var(--darkgreen)"
        />
      )}

      {partners.length > 0 && (
        <section className="partners" aria-labelledby="partners-heading">
          <h2 id="partners-heading" className="page-heading h2-display">
            Our partners
          </h2>
          <ul className="partners-grid">
            {partners.map((partner, index) => {
              const image = getSectionImage(partner, pageImages);
              return (
                <li
                  key={partner.id || partner.slug || index}
                  className={[
                    "partner-card",
                    `partner-card--${ACCENTS[index % ACCENTS.length]}`,
                    image ? "partner-card--featured" : "",
                  ].join(" ")}
                >
                  {image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={image.src} alt={image.alt} className="partner-card__image" />
                  )}
                  <div className="partner-card__body">
                    <span className="partner-card__accent" aria-hidden />
                    <h3 className="partner-card__name">{partner.metadata?.header}</h3>
                    <div
                      className="partner-card__text prose"
                      dangerouslySetInnerHTML={{
                        __html: sanitizeHtml(partner.metadata?.body_text || ""),
                      }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {slideshowCaption && slides.length > 0 && (
        <h2 className="page-heading h2-display">{slideshowCaption}</h2>
      )}
      {slides.length > 0 && <Slideshow slides={slides} />}

      {!hasContent && (
        <EmptyState
          title="Partners content updating"
          message="We're refreshing partner information. Interested in partnering with BRYTE?"
          ctaHref="/pages/contact"
          ctaLabel="Get in touch"
        />
      )}
      {hasContent && (
        <p className="page-note">
          Interested in becoming a partner?{" "}
          <Link href="/pages/contact">Contact us</Link>.
        </p>
      )}
      <PageCta settings={siteSettings} />
    </div>
  );
}