import type { Metadata } from "next";
import "./globals.css";
const siteUrl = "https://novariclabs.ai";

const TITLE = "Custom Software & AI Enablement in Charlotte | Novaric Labs";
const DESCRIPTION =
  "We visit Charlotte businesses, build custom apps, connect AI to everyday tools and train teams to save time and reduce errors.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: TITLE,
    template: "%s · Novaric Labs",
  },
  description: DESCRIPTION,
  keywords: [
    "AI enablement",
    "AI adoption",
    "operations automation",
    "custom software development",
    "Charlotte NC",
    "property management automation",
    "Novaric Labs",
  ],
  authors: [{ name: "Novaric Labs" }],
  openGraph: {
    type: "website",
    url: siteUrl,
    title: TITLE,
    description: DESCRIPTION,
    siteName: "Novaric Labs",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:border focus:border-ink focus:bg-paper focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
