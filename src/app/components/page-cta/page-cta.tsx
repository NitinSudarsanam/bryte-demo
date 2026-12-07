import Link from "next/link";
import type { SiteSettings } from "@/app/lib/site-settings";
import "./page-cta.css";

export type PageCtaProps = {
  settings: SiteSettings;
  showJoin?: boolean;
  showCalendar?: boolean;
  showDonate?: boolean;
  heading?: string;
};

export default function PageCta({
  settings,
  showJoin = true,
  showCalendar = true,
  showDonate = true,
  heading = "Get involved",
}: PageCtaProps) {
  const joinLabel = settings.ctaJoinLabel || "Join Us";
  const calendarLabel = settings.ctaCalendarLabel || "View Calendar";
  const donateLabel = settings.ctaDonateLabel || "Donate";
  const donateUrl = settings.donateUrl;

  const items: Array<{ href: string; label: string; external?: boolean }> = [];
  if (showJoin) items.push({ href: "/pages/contact", label: joinLabel });
  if (showCalendar) items.push({ href: "/pages/calendar", label: calendarLabel });
  if (showDonate && donateUrl) {
    items.push({ href: donateUrl, label: donateLabel, external: true });
  }

  if (items.length === 0) return null;

  return (
    <section className="page-cta" aria-label="Next steps">
      {heading ? <h2 className="page-cta__heading h2-display">{heading}</h2> : null}
      <div className="page-cta__inner">
        {items.map((item) =>
          item.external ? (
            <a
              key={item.href}
              href={item.href}
              className="page-cta__link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.label}
            </a>
          ) : (
            <Link key={item.href} href={item.href} className="page-cta__link">
              {item.label}
            </Link>
          )
        )}
      </div>
    </section>
  );
}
