"use client";

import sanitizeHtml from "sanitize-html";
import Hero from "@/app/components/hero/Hero";
import HowItWorks from "@/app/components/how-it-works/HowItWorks";
import Section from "@/app/components/section/section";
import Slideshow from "@/app/components/slideshow";
import HomeStats from "@/app/components/home-stats";
import type { HomeStatItem } from "@/app/components/home-stats";
import PageCta from "@/app/components/page-cta";
import EmptyState from "@/app/components/empty-state";
import {
  getSectionImage,
  resolveSlideshowImages,
  type CosmicImage,
} from "@/app/lib/cosmic-images";
import { parseHeroContent } from "@/app/lib/cosmic-masthead";
import type { SiteSettings } from "@/app/lib/site-settings";

interface CosmicSection {
  id: string;
  slug: string;
  metadata: {
    header: string;
    body_text: string;
  };
}

interface CosmicData {
  metadata?: {
    title?: string;
    sections?: CosmicSection[];
    images?: CosmicImage[];
    [key: string]: unknown;
  };
}

interface HomeStatsSection {
  id?: string;
  slug?: string;
  title?: string;
  metadata?: Record<string, unknown>;
}

interface HomeSlideshowSection {
  id?: string;
  slug?: string;
  title?: string;
  metadata?: {
    images?: string[] | CosmicImage[];
  };
}

interface WhatsBryteSection {
  metadata?: { header?: string; body_text?: string; images?: CosmicImage[] };
}

interface HomePageClientProps {
  cosmic: CosmicData | null;
  whatsBryte: WhatsBryteSection | null;
  howItWorks: { title: string; bodyHtml: string } | null;
  homeStatsSection?: HomeStatsSection | null;
  homeSlideshowSection?: HomeSlideshowSection | null;
  siteSettings: SiteSettings;
}

function parseStatItem(item: unknown): HomeStatItem | null {
  if (!item || typeof item !== "object") return null;
  const o = item as Record<string, unknown>;
  const meta = o.metadata as Record<string, unknown> | undefined;
  const value = (o.value ?? meta?.value ?? "") as string;
  const description = (o.description ?? meta?.description ?? "") as string;
  const bubble_color = (o.bubble_color ??
    meta?.bubble_color ??
    o.color ??
    meta?.color) as string | undefined;
  if (!value && !description) return null;
  return {
    value: String(value).trim(),
    description: String(description).trim() || "",
    bubble_color: bubble_color ? String(bubble_color).trim() : undefined,
  };
}

function stripHtmlToText(html: string): string {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function parseHomeStatsFromText(text: string): HomeStatItem[] {
  const cleaned = stripHtmlToText(text);
  if (!cleaned) return [];

  const parts = cleaned
    .split(/\s*&\s*/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return [];

  const colors: Array<"maroon" | "orange" | "green"> = [
    "maroon",
    "orange",
    "green",
  ];
  const result: HomeStatItem[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const match = part.match(/^(\d[\d,]*(?:\+)?)(?:\s+(.+))?$/);
    if (match) {
      result.push({
        value: match[1],
        description: (match[2] || "").trim(),
        bubble_color: colors[i % colors.length],
      });
      continue;
    }

    if (i > 0 && result.length > 0 && !result[result.length - 1].description) {
      result[result.length - 1].description = part;
    } else {
      result.push({
        value: i === 1 && parts.length === 2 ? "&" : part.split(/\s+/)[0] || "",
        description: part,
        bubble_color: colors[i % colors.length],
      });
    }
  }

  return result.filter((item) => item.value || item.description);
}

function parseHomeStats(section: HomeStatsSection | null | undefined): HomeStatItem[] {
  if (!section?.metadata || typeof section.metadata !== "object") return [];
  const meta = section.metadata as Record<string, unknown>;
  const raw = meta.stats ?? meta.stat_items ?? meta.items ?? meta.entries;
  if (Array.isArray(raw) && raw.length > 0) {
    const parsed = raw
      .map(parseStatItem)
      .filter((item): item is HomeStatItem => item !== null);
    if (parsed.length > 0) return parsed;
  }
  const bodyText = (meta.body_text ??
    meta.content ??
    meta.text ??
    meta.description) as string | undefined;
  if (bodyText && typeof bodyText === "string") {
    const fromText = parseHomeStatsFromText(bodyText);
    if (fromText.length > 0) return fromText;
  }
  return [];
}

export default function HomePageClient({
  cosmic,
  whatsBryte,
  howItWorks,
  homeStatsSection,
  homeSlideshowSection,
  siteSettings,
}: HomePageClientProps) {
  const homeStatsFromSection = parseHomeStats(homeStatsSection);
  const homeStatsFromPage = parseHomeStats(
    cosmic?.metadata?.sections?.find((s) => s.slug === "home-stats") as
      | HomeStatsSection
      | undefined
  );
  const homeStats =
    homeStatsFromSection.length > 0
      ? homeStatsFromSection
      : homeStatsFromPage.length > 0
        ? homeStatsFromPage
        : [];

  const pageImages = cosmic?.metadata?.images || [];
  const slideshowSlides = homeSlideshowSection
    ? resolveSlideshowImages(homeSlideshowSection, pageImages)
    : [];

  const hero = parseHeroContent(
    cosmic?.metadata as Record<string, unknown> | undefined
  );

  return (
    <div>
      <Hero
        subtitle={hero.subtitle || "Brown Refugee Youth Tutoring & Enrichment"}
        animatedWords={hero.animatedWords || ["child", "family", "care"]}
        primaryCta={{
          href: "/pages/contact",
          label: siteSettings.ctaJoinLabel || "Join Us",
        }}
        secondaryCta={{ href: "/pages/about", label: "About us" }}
      />

      {!cosmic && homeStats.length === 0 && slideshowSlides.length === 0 && (
        <EmptyState title="Home content updating" />
      )}

      {homeStats.length > 0 && <HomeStats stats={homeStats} />}
      {whatsBryte && (
        <Section
          title={whatsBryte.metadata?.header || ""}
          content={
            <div
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(whatsBryte.metadata?.body_text || ""),
              }}
            />
          }
          image={getSectionImage(whatsBryte)}
          imagePosition="right"
          sectionBackgroundColor="var(--butter)"
          sectionTextColor="var(--darkgreen)"
        />
      )}
      {howItWorks && (
        <HowItWorks title={howItWorks.title} bodyHtml={howItWorks.bodyHtml} />
      )}
      {slideshowSlides.length > 0 && <Slideshow slides={slideshowSlides} />}

      <PageCta settings={siteSettings} />
    </div>
  );
}