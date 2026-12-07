"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/app/components/navigation/nav-items";
import LogoMark from "@/app/components/logo/LogoMark";
import "./header.css";

function isActivePath(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const Header: React.FC = () => {
  const pathname = usePathname() || "";
  const logo = NAV_ITEMS.find((item) => item.isLogo);
  const cta = NAV_ITEMS.find((item) => item.isCTA);
  const links = NAV_ITEMS.filter((item) => !item.isLogo && !item.isCTA);

  return (
    <header className="SiteHeader">
      <div className="SiteHeader__inner">
        {logo && (
          <Link href={logo.href} className="SiteHeader__brand" aria-label="BRYTE home">
            <span className="SiteHeader__wordmark">BRYTE</span>
            <LogoMark size={32} />
          </Link>
        )}

        <nav className="SiteHeader__nav" aria-label="Main">
          <ul className="SiteHeader__links">
            {links.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="SiteHeader__link"
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {cta && (
          <Link
            href={cta.href}
            className="SiteHeader__cta"
            aria-current={isActivePath(pathname, cta.href) ? "page" : undefined}
          >
            {cta.label.replace(/!$/, "")}
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
