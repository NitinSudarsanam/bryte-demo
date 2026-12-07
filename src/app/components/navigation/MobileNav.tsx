"use client";

import React, { useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { usePathname } from "next/navigation";
import { NavLinks } from "./NavLinks";
import LogoMark from "@/app/components/logo/LogoMark";
import "./mobile-nav.css";


const HamburgerIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
);

const CloseIcon: React.FC = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const MobileNav: React.FC = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const handleOpenChange = (next: boolean) => setOpen(next);
  const closeDrawer = () => setOpen(false);

  return (
    <div className="MobileNavRoot">
      <header className="MobileNavBar">
        <Link href="/" className="MobileNavBarBrand" aria-label="BRYTE Home">
          <span className="MobileNavBarText">BRYTE</span>
          <LogoMark />
        </Link>
        <Dialog.Root open={open} onOpenChange={handleOpenChange} modal>
          <Dialog.Trigger asChild>
            <button
              type="button"
              className="MobileNavTrigger"
              aria-label="Open navigation menu"
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
            >
              <HamburgerIcon />
            </button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="MobileNavOverlay" />
            <Dialog.Content
              id="mobile-nav-drawer"
              className="MobileNavDrawer"
              aria-describedby={undefined}
              onPointerDownOutside={closeDrawer}
              onEscapeKeyDown={closeDrawer}
            >
              <Dialog.Title className="MobileNavDrawerTitle">Navigation Menu</Dialog.Title>
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="MobileNavClose"
                  aria-label="Close navigation menu"
                >
                  <CloseIcon />
                </button>
              </Dialog.Close>
              <nav className="MobileNavDrawerNav" aria-label="Main navigation">
                <NavLinks
                  direction="vertical"
                  onNavigate={closeDrawer}
                  currentPathname={pathname}
                />
              </nav>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>
    </div>
  );
};

export default MobileNav;
