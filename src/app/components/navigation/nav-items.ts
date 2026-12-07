export interface NavItem {
  label: string;
  href: string;
  isCTA?: boolean;
  isLogo?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", isLogo: true },
  { label: "About Us", href: "/pages/about" },
  { label: "FAQ", href: "/pages/faqs" },
  { label: "Resources", href: "/pages/resources" },
  { label: "Calendar", href: "/pages/calendar" },
  { label: "Our Partners", href: "/pages/partners" },
  { label: "Events", href: "/pages/events" },
  { label: "Join Us!", href: "/pages/contact", isCTA: true },
];
