"use client";

import React from "react";
import Link from "next/link";
import { NAV_ITEMS, type NavItem } from "./nav-items";
import LogoMark from "@/app/components/logo/LogoMark";
import "./nav-links.css";

export type { NavItem };
export { NAV_ITEMS };


export interface NavLinksProps {
  direction: "horizontal" | "vertical";
  onNavigate?: () => void;
  currentPathname?: string;
  /** Optional: use anchor instead of Next Link */
  asAnchor?: boolean;
}

export const NavLinks: React.FC<NavLinksProps> = ({
  direction,
  onNavigate,
  currentPathname = "",
  asAnchor = false,
}) => {
  const listClassName = `NavLinksList NavLinksList--${direction}`;

  const linkContent = (item: NavItem) => {
    /* In the mobile drawer (vertical) show "Home" text; on desktop (horizontal) show logo for first item */
    if (item.isLogo && direction === "horizontal") {
      return <LogoMark />;
    }
    return <>{item.label}</>;
  };

  const isActive = (href: string) => {
    if (href === "/") return currentPathname === "/";
    return currentPathname === href || currentPathname.startsWith(href + "/");
  };

  return (
    <ul className={listClassName} role="list">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.href);
        const className = [
          "NavLink",
          item.isLogo && direction === "horizontal" && "NavLink--logo",
          item.isCTA && "NavLink--cta",
          active && "NavLink--active",
        ]
          .filter(Boolean)
          .join(" ");

        const commonProps = {
          className,
          "aria-current": active ? ("page" as const) : undefined,
          onClick: onNavigate,
        };

        if (asAnchor) {
          return (
            <li key={item.href}>
              <a href={item.href} {...commonProps}>
                {linkContent(item)}
              </a>
            </li>
          );
        }

        return (
          <li key={item.href}>
            <Link href={item.href} className={className} aria-current={active ? "page" : undefined} onClick={onNavigate}>
              {linkContent(item)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};
