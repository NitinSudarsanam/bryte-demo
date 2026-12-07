import Link from "next/link";
import type { SiteSettings } from "@/app/lib/site-settings";
import { NAV_ITEMS } from "@/app/components/navigation/nav-items";
import LogoMark from "@/app/components/logo/LogoMark";
import "./footer.css";

export type FooterProps = {
  settings: SiteSettings;
};

const EXPLORE_HREFS = ["/pages/about", "/pages/events", "/pages/calendar", "/pages/faqs"];
const INVOLVED_HREFS = ["/pages/contact", "/pages/resources", "/pages/partners"];

function pickNav(hrefs: string[]) {
  return hrefs
    .map((href) => NAV_ITEMS.find((item) => item.href === href))
    .filter((item): item is (typeof NAV_ITEMS)[number] => Boolean(item))
    .map((item) => ({ ...item, label: item.label.replace(/!$/, "") }));
}

export default function Footer({ settings }: FooterProps) {
  const orgName = settings.orgName || "BRYTE";
  const year = new Date().getFullYear();
  const explore = pickNav(EXPLORE_HREFS);
  const involved = pickNav(INVOLVED_HREFS);

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Link href="/" className="site-footer__logo" aria-label={`${orgName} home`}>
              <span>{orgName}</span>
              <LogoMark size={32} />
            </Link>
            {settings.footerBlurb && (
              <p className="site-footer__blurb">{settings.footerBlurb}</p>
            )}
          </div>

          <nav className="site-footer__cols" aria-label="Footer">
            <div>
              <h2 className="site-footer__heading">Explore</h2>
              <ul className="site-footer__list">
                {explore.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="site-footer__heading">Get involved</h2>
              <ul className="site-footer__list">
                {involved.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
                {settings.donateUrl && (
                  <li>
                    <a href={settings.donateUrl} target="_blank" rel="noopener noreferrer">
                      {settings.ctaDonateLabel || "Donate"}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h2 className="site-footer__heading">Contact</h2>
              <ul className="site-footer__list">
                {settings.contactEmail && (
                  <li>
                    <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
                  </li>
                )}
                {settings.socialLinks.map((link) => (
                  <li key={link.url}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="site-footer__bottom">
          <p>© {year} {orgName}</p>
          <p>Brown University, Providence, RI</p>
        </div>
      </div>
    </footer>
  );
}
