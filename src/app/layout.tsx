import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getContent } from "@/lib/content";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const baseUrl = content.seo.siteUrl || "https://atkayyapi.com.tr";

  return {
    title: content.seo.metaTitle || `${content.general.companyName} — ${content.general.tagline}`,
    description: content.seo.metaDescription,
    metadataBase: (() => {
      try {
        return new URL(baseUrl);
      } catch {
        return new URL("https://atkayyapi.com.tr");
      }
    })(),
    keywords: [
      "Atkay Yapı",
      "Darıca yapı market",
      "Kocaeli yapı market",
      "Gebze yapı market",
      "inşaat malzemeleri Darıca",
      "hırdavat Darıca",
      "boya izolasyon Kocaeli",
      "tesisat elektrik malzemeleri",
    ],
    openGraph: {
      title: content.seo.metaTitle,
      description: content.seo.metaDescription,
      locale: "tr_TR",
      type: "website",
      siteName: content.general.companyName,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F4F3EF] text-[#161719] font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
