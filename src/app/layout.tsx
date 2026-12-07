import type { Metadata } from "next";
import { League_Spartan } from "next/font/google";
import Navigation from "@/app/components/navigation/Navigation";
import Footer from "@/app/components/footer";
import { fetchSiteSettings } from "@/app/lib/site-settings";
import "./globals.css";

const leagueSpartan = League_Spartan({
  variable: "--font-league-spartan",
  subsets: ["latin"],
  weight: "variable",
});

export const metadata: Metadata = {
  title: {
    default: "BRYTE - Brown Refugee Youth Tutoring & Enrichment",
    template: "%s | BRYTE",
  },
  description:
    "BRYTE works with refugee youth grades K-12 in the home, supporting their self-empowerment through academic tutoring and mentoring.",
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.svg",
    apple: "/logo.svg",
  },
  openGraph: {
    title: "BRYTE - Brown Refugee Youth Tutoring & Enrichment",
    description:
      "BRYTE works with refugee youth grades K-12 in the home, supporting their self-empowerment through academic tutoring and mentoring.",
    type: "website",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSettings = await fetchSiteSettings();

  return (
    <html lang="en" className={leagueSpartan.variable}>
      <body className="antialiased">
        <Navigation />
        <main>{children}</main>
        <Footer settings={siteSettings} />
      </body>
    </html>
  );
}
