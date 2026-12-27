import type { Metadata } from "next";
import "./globals.css";
import { config } from "@/lib/config";

// Fonts loaded via stylesheet link (Cyrillic + Latin) instead of next/font
// so the build never depends on fetching fonts at build time. The CSS
// variables --font-display / --font-sans are defined in globals.css.

export const metadata: Metadata = {
  title: `${config.site.brand} — Консультант по питанию`,
  description:
    "Evidence-informed питание и персональное сопровождение. Без голодных диет, без чувства вины, без магических обещаний.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600&display=swap&subset=cyrillic,latin"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
