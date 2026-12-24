import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { getResolvedSeo } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const content = await getContent();
  const { title, description } = getResolvedSeo(content);
  const companyName = content.general.companyName || "Atkay Yapı";

  return {
    name: title,
    short_name: companyName,
    description,
    start_url: "/",
    display: "standalone",
    background_color: "#F4F3EF",
    theme_color: "#161719",
    lang: "tr",
    icons: [
      {
        src: "/icon.png",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
