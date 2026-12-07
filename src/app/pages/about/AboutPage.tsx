"use client";

import sanitizeHtml from "sanitize-html";
import AccordionComponent from "@/app/components/accordion";
import Section from "@/app/components/section/section";
import Masthead from "@/app/components/masthead/masthead";
import EmptyState from "@/app/components/empty-state";
import PageCta from "@/app/components/page-cta";
import { parsePageTitle } from "@/app/lib/cosmic-masthead";
import { getSectionImage, type CosmicImage } from "@/app/lib/cosmic-images";
import type { SiteSettings } from "@/app/lib/site-settings";
import "./about.css";

interface CosmicSection {
  id: string;
  slug?: string;
  metadata: {
    header: string;
    body_text: string;
    image?: {
      imgix_url?: string;
      url?: string;
    };
  };
}

interface CosmicData {
  metadata: {
    title?: string;
    sections?: CosmicSection[];
    [key: string]: unknown;
  };
}

interface Person {
  id: string;
  title: string;
  metadata: {
    full_description: string;
    photo?: {
      url?: string;
      imgix_url?: string;
    };
  };
}

interface TeamSection {
  metadata?: {
    header?: string;
    people?: Person[];
  };
}

interface IntroSection {
  slug?: string;
  metadata?: {
    header?: string;
    body_text?: string;
    images?: CosmicImage[];
  };
}

const INTRO_THEMES = [
  { background: "var(--butter)", text: "var(--darkgreen)", imagePosition: "right" },
  { background: "var(--darkgreen)", text: "var(--cream)", imagePosition: "left" },
] as const;

interface AboutPageProps {
  cosmic: CosmicData | null;
  introSections: IntroSection[];
  teamSection: TeamSection | null;
  siteSettings: SiteSettings;
}

function parsePersonDetails(fullDescription: string) {
  const lines = fullDescription.split("\n");
  const details: {
    class?: string;
    concentration?: string;
    hometown?: string;
    role?: string;
  } = {};

  lines.forEach((line) => {
    if (line.startsWith("Class:")) {
      details.class = line.replace("Class:", "").trim();
    } else if (line.startsWith("Concentration:")) {
      details.concentration = line.replace("Concentration:", "").trim();
    } else if (line.startsWith("Home:")) {
      details.hometown = line.replace("Home:", "").trim();
    } else if (line.startsWith("Leadership Role:")) {
      details.role = line.replace("Leadership Role:", "").trim();
    }
  });

  return details;
}

export default function AboutPage({
  cosmic,
  teamSection,
  introSections,
  siteSettings,
}: AboutPageProps) {
  const sections = cosmic?.metadata?.sections || [];

  const accordionSections = sections.filter(
    (section) => section.slug !== "about-us-why-bryte"
  );

  let aboutItems = accordionSections.map((section, index) => ({
    id: section.id || `item-${index + 1}`,
    title: section.metadata?.header || "",
    content: (
      <div
        dangerouslySetInnerHTML={{
          __html: sanitizeHtml(section.metadata?.body_text || ""),
        }}
      />
    ),
  }));

  const teamMembers = teamSection?.metadata?.people || [];
  if (teamMembers.length > 0) {
    aboutItems = [
      ...aboutItems,
      {
        id: "our-team",
        title: "Our Team",
        content: (
          <div className="team-accordion-content">
            <div className="team-grid">
              {[...teamMembers].reverse().map((person, index) => {
                const details = parsePersonDetails(
                  person.metadata?.full_description || ""
                );
                const photoUrl =
                  person.metadata?.photo?.imgix_url ||
                  person.metadata?.photo?.url;

                return (
                  <div
                    key={person.id || `team-member-${index}`}
                    className="team-card"
                  >
                    <div className="team-card-header">
                      <h3 className="team-member-name">
                        {person.title}
                        <br />
                      </h3>
                      {details.role && (
                        <p className="team-member-role">{details.role}</p>
                      )}
                    </div>

                    <div className="team-card-image-container">
                      {photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={photoUrl}
                          alt={person.title}
                          className="team-member-photo"
                        />
                      ) : (
                        <div className="team-member-photo-placeholder" />
                      )}
                      <div className="team-card-starburst" />
                    </div>

                    <div className="team-card-details">
                      {details.class && (
                        <p className="team-detail">Class: {details.class}</p>
                      )}
                      {details.concentration && (
                        <p className="team-detail">
                          Concentration: {details.concentration}
                        </p>
                      )}
                      {details.hometown && (
                        <p className="team-detail">
                          Hometown: {details.hometown}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ),
      },
    ];
  }

  const pageTitle = parsePageTitle(
    cosmic?.metadata as Record<string, unknown> | undefined,
    "About Us"
  );
  const intros = introSections.filter((section) => section.metadata?.header);

  const renderIntro = (section: IntroSection, index: number) => {
    const theme = INTRO_THEMES[index % INTRO_THEMES.length];
    return (
      <Section
        key={section.slug || index}
        title={section.metadata?.header || ""}
        content={
          <div
            dangerouslySetInnerHTML={{
              __html: sanitizeHtml(section.metadata?.body_text || ""),
            }}
          />
        }
        image={getSectionImage(section)}
        imagePosition={theme.imagePosition}
        sectionBackgroundColor={theme.background}
        sectionTextColor={theme.text}
      />
    );
  };

  return (
    <>
      <Masthead title={pageTitle} />

      {intros.slice(0, 1).map((section) => renderIntro(section, 0))}

      {aboutItems.length > 0 ? (
        <AccordionComponent items={aboutItems} />
      ) : (
        intros.length === 0 && <EmptyState title="About content updating" />
      )}

      {intros.slice(1).map((section, index) => renderIntro(section, index + 1))}

      <PageCta settings={siteSettings} />
    </>
  );
}