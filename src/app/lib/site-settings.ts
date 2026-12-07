import { getCachedSiteSettingsObject } from "@/app/lib/cosmic";

export type SocialLink = {
  label: string;
  url: string;
};

export type SiteSettings = {
  orgName?: string;
  footerBlurb?: string;
  donateUrl?: string;
  donateTitle?: string;
  donateSubtitle?: string;
  donateButtonLabel?: string;
  contactEmail?: string;
  socialLinks: SocialLink[];
  ctaJoinLabel?: string;
  ctaCalendarLabel?: string;
  ctaDonateLabel?: string;
};

function asString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed || undefined;
}

function parseSocialLinks(value: unknown): SocialLink[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item): SocialLink | null => {
      if (!item || typeof item !== "object") return null;
      const o = item as Record<string, unknown>;
      const meta = (o.metadata as Record<string, unknown> | undefined) || o;
      const label = asString(meta.label ?? meta.title ?? o.title);
      const url = asString(meta.url ?? meta.link ?? o.url);
      if (!label || !url) return null;
      return { label, url };
    })
    .filter((l): l is SocialLink => l !== null);
}

export function parseSiteSettings(
  metadata: Record<string, unknown> | null | undefined
): SiteSettings {
  const meta = metadata || {};
  return {
    orgName: asString(meta.org_name ?? meta.organization_name),
    footerBlurb: asString(meta.footer_blurb ?? meta.footer_text),
    donateUrl: asString(meta.donate_url),
    donateTitle: asString(meta.donate_title),
    donateSubtitle: asString(meta.donate_subtitle),
    donateButtonLabel: asString(meta.donate_button_label),
    contactEmail: asString(meta.contact_email ?? meta.email),
    socialLinks: parseSocialLinks(meta.social_links),
    ctaJoinLabel: asString(meta.cta_join_label),
    ctaCalendarLabel: asString(meta.cta_calendar_label),
    ctaDonateLabel: asString(meta.cta_donate_label),
  };
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const cosmic = (await getCachedSiteSettingsObject()) as {
    metadata?: Record<string, unknown>;
  } | null;
  return parseSiteSettings(cosmic?.metadata ?? null);
}
