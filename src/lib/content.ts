import { promises as fs } from "fs";
import path from "path";
import { list, put } from "@vercel/blob";
import defaultContentData from "@/data/default-content.json";
import type { SiteContent } from "@/types/content";

const LOCAL_DATA_PATH = path.join(process.cwd(), "data", "site-content.json");
const BLOB_PATHNAME = "atkay-content/site-content.json";

const DEFAULT_CONTENT = defaultContentData as SiteContent;

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

function mergeWithDefaults(partial: Partial<SiteContent> | null | undefined): SiteContent {
  if (!partial || typeof partial !== "object") {
    return structuredClone(DEFAULT_CONTENT);
  }

  return {
    general: {
      ...DEFAULT_CONTENT.general,
      ...(partial.general ?? {}),
      workingHours: Array.isArray(partial.general?.workingHours)
        ? partial.general.workingHours
        : DEFAULT_CONTENT.general.workingHours,
      accessNotes: Array.isArray(partial.general?.accessNotes)
        ? partial.general.accessNotes
        : DEFAULT_CONTENT.general.accessNotes,
    },
    hero: {
      ...DEFAULT_CONTENT.hero,
      ...(partial.hero ?? {}),
    },
    about: {
      ...DEFAULT_CONTENT.about,
      ...(partial.about ?? {}),
      individual: {
        ...DEFAULT_CONTENT.about.individual,
        ...(partial.about?.individual ?? {}),
        points: Array.isArray(partial.about?.individual?.points)
          ? partial.about.individual.points
          : DEFAULT_CONTENT.about.individual.points,
      },
      professional: {
        ...DEFAULT_CONTENT.about.professional,
        ...(partial.about?.professional ?? {}),
        points: Array.isArray(partial.about?.professional?.points)
          ? partial.about.professional.points
          : DEFAULT_CONTENT.about.professional.points,
      },
      stats: Array.isArray(partial.about?.stats)
        ? partial.about.stats
        : DEFAULT_CONTENT.about.stats,
    },
    departments: Array.isArray(partial.departments)
      ? partial.departments
      : DEFAULT_CONTENT.departments,
    brands: Array.isArray(partial.brands)
      ? partial.brands
      : DEFAULT_CONTENT.brands,
    gallery: Array.isArray(partial.gallery)
      ? partial.gallery
      : DEFAULT_CONTENT.gallery,
    seo: {
      ...DEFAULT_CONTENT.seo,
      ...(partial.seo ?? {}),
    },
    updatedAt: typeof partial.updatedAt === "string"
      ? partial.updatedAt
      : DEFAULT_CONTENT.updatedAt,
  };
}

export async function getContent(): Promise<SiteContent> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: BLOB_PATHNAME, limit: 5 });
      const target = blobs.find((b) => b.pathname === BLOB_PATHNAME) ?? blobs[0];
      if (!target) {
        return structuredClone(DEFAULT_CONTENT);
      }
      const res = await fetch(target.url, { cache: "no-store" });
      if (!res.ok) {
        return structuredClone(DEFAULT_CONTENT);
      }
      const json = (await res.json()) as Partial<SiteContent>;
      return mergeWithDefaults(json);
    } catch {
      return structuredClone(DEFAULT_CONTENT);
    }
  }

  try {
    const raw = await fs.readFile(LOCAL_DATA_PATH, "utf-8");
    const json = JSON.parse(raw) as Partial<SiteContent>;
    return mergeWithDefaults(json);
  } catch {
    return structuredClone(DEFAULT_CONTENT);
  }
}

export async function saveContent(content: SiteContent): Promise<SiteContent> {
  const payload: SiteContent = {
    ...content,
    updatedAt: new Date().toISOString(),
  };

  const serialized = JSON.stringify(payload, null, 2);

  if (hasBlobToken()) {
    await put(BLOB_PATHNAME, serialized, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return payload;
  }

  await fs.mkdir(path.dirname(LOCAL_DATA_PATH), { recursive: true });
  await fs.writeFile(LOCAL_DATA_PATH, serialized, "utf-8");
  return payload;
}

export function getStorageMode(): "blob" | "local" {
  return hasBlobToken() ? "blob" : "local";
}
