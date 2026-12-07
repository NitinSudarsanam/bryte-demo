export const revalidate = 60;

import type { Metadata } from "next";
import { fetchCosmicObjectOrNull } from "@/app/lib/cosmic";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import { parsePageTitle } from "@/app/lib/cosmic-masthead";
import ContactPage from "./contactpage";

export const metadata: Metadata = {
  title: "Join Us",
  description:
    "Get in touch with BRYTE to become a tutor or learn more about supporting refugee youth in Providence.",
};

export default async function Contact() {
  const cosmic = (await fetchCosmicObjectOrNull({
    type: "pages",
    slug: "contact",
    props: "slug,title,metadata,type",
    depth: 1,
  })) as { metadata?: Record<string, unknown> } | null;

  const siteSettings = await fetchSiteSettings();
  const meta = cosmic?.metadata || {};

  const pageTitle = parsePageTitle(meta, "Join Us");

  const str = (key: string) => {
    const v = meta[key];
    return typeof v === "string" && v.trim() ? v.trim() : undefined;
  };

  return (
    <ContactPage
      title={pageTitle}
      formTitle={str("form_title")}
      formSubtitle={str("form_subtitle")}
      donateUrl={
        str("donate_url") ||
        siteSettings.donateUrl ||
        "https://go.brown.edu/BRYTE_Gifts"
      }
      donateTitle={
        str("donate_title") || siteSettings.donateTitle || "Support BRYTE"
      }
      donateSubtitle={
        str("donate_subtitle") ||
        siteSettings.donateSubtitle ||
        "Help us continue our mission by making a gift."
      }
      donateButtonLabel={
        str("donate_button_label") ||
        siteSettings.donateButtonLabel ||
        "Donate to BRYTE"
      }
      contactEmail={siteSettings.contactEmail}
    />
  );
}
