import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { getContent } from "@/lib/content";
import { getResolvedSeo } from "@/lib/seo";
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
  const { title, description, googleSiteVerification, siteUrl } = getResolvedSeo(content);
  const companyName = content.general.companyName || "Atkay Yapı";

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: {
      canonical: "/",
    },
    keywords: [
      "Atkay Yapı",
      "Darıca yapı market",
      "Kocaeli yapı market",
      "Gebze yapı market",
      "Çayırova yapı market",
      "inşaat malzemeleri Darıca",
      "hırdavat Darıca",
      "boya izolasyon Kocaeli",
      "tesisat elektrik malzemeleri",
      "yapı kimyasalları Darıca",
    ],
    openGraph: {
      title,
      description,
      url: siteUrl,
      siteName: companyName,
      locale: "tr_TR",
      type: "website",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${companyName} — Darıca Yapı Market ve Tedarik`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image"],
    },
    verification: googleSiteVerification
      ? { google: googleSiteVerification }
      : undefined,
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
