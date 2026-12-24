function extractIframeSrc(input: string): string {
  const match = input.match(/<iframe[^>]*\bsrc=["']([^"']+)["']/i);
  return match ? match[1].trim() : input.trim();
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function hasEmbeddedProtocol(value: string): boolean {
  const rest = value.slice(8); // after "https://" or "http://"
  return rest.includes("https://") || rest.includes("http://") || value.startsWith("https:https://") || value.startsWith("http:http://");
}

function extractBestGoogleMapsUrl(raw: string): string {
  const cleaned = extractIframeSrc(raw);
  if (!cleaned) return "";

  if (!hasEmbeddedProtocol(cleaned) && isValidHttpUrl(cleaned)) {
    return cleaned;
  }

  // Handle accidental paste inside an existing URL (e.g. "https:https://www.google.com/maps/...//www.google.com/...")
  const matches = cleaned.match(/https?:\/\/(?:www\.)?(?:google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)[^\s"']*/gi);
  if (matches && matches.length > 0) {
    // Strip any trailing leftover fragment from an outer URL if glued together
    const candidate = matches[0]
      .replace(/\/\/www\.google\.com\/maps\?.*$/i, "")
      .replace(/ir\/\?api=1.*$/i, "");
    if (isValidHttpUrl(candidate)) {
      return candidate;
    }
  }

  return cleaned;
}

function extractCoordinatesFromMapsString(raw: string): { lat: number; lng: number } | null {
  // Exact pin coordinates in Google Maps data parameter (!3d<lat>!4d<lng>)
  const pinMatch = raw.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
  if (pinMatch) {
    const lat = Number(pinMatch[1]);
    const lng = Number(pinMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng };
    }
  }

  // Viewport coordinates (@<lat>,<lng>)
  const atMatch = raw.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng };
    }
  }

  return null;
}

function extractPlaceNameFromMapsString(raw: string): string {
  const placeMatch = raw.match(/\/maps\/place\/([^/@?#]+)/i);
  if (placeMatch && placeMatch[1]) {
    try {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, " ")).trim();
    } catch {
      return placeMatch[1].replace(/\+/g, " ").trim();
    }
  }

  const dirMatch = raw.match(/\/maps\/dir\/[^/]*\/([^/@?#]+)/i);
  if (dirMatch && dirMatch[1]) {
    try {
      return decodeURIComponent(dirMatch[1].replace(/\+/g, " ")).trim();
    } catch {
      return dirMatch[1].replace(/\+/g, " ").trim();
    }
  }

  return "";
}

export function sanitizeGoogleMapsLink(
  rawUrl: string,
  fallbackLat?: number,
  fallbackLng?: number
): string {
  const trimmed = rawUrl.trim();
  if (trimmed) {
    const extracted = extractBestGoogleMapsUrl(trimmed);
    if (!hasEmbeddedProtocol(extracted) && isValidHttpUrl(extracted)) {
      return extracted;
    }
  }

  if (
    typeof fallbackLat === "number" &&
    typeof fallbackLng === "number" &&
    Number.isFinite(fallbackLat) &&
    Number.isFinite(fallbackLng)
  ) {
    return `https://www.google.com/maps/dir/?api=1&destination=${fallbackLat},${fallbackLng}`;
  }

  return "";
}

export function resolveGoogleMapsEmbedUrl(
  rawEmbedUrl: string,
  fallbackQuery: string,
  lat?: number,
  lng?: number
): string {
  const trimmed = rawEmbedUrl.trim();

  if (trimmed) {
    const extracted = extractIframeSrc(trimmed);

    // Already a valid clean embed URL
    if (
      !hasEmbeddedProtocol(extracted) &&
      isValidHttpUrl(extracted) &&
      (/\/maps\/embed/i.test(extracted) || /[?&]output=embed\b/i.test(extracted))
    ) {
      return extracted;
    }

    const placeName = extractPlaceNameFromMapsString(extracted);
    const coords = extractCoordinatesFromMapsString(extracted);

    if (placeName && coords) {
      return `https://www.google.com/maps?q=${encodeURIComponent(`${placeName} ${coords.lat},${coords.lng}`)}&hl=tr&z=16&output=embed`;
    }

    if (placeName) {
      return `https://www.google.com/maps?q=${encodeURIComponent(placeName)}&hl=tr&z=16&output=embed`;
    }

    if (coords) {
      return `https://www.google.com/maps?q=${coords.lat},${coords.lng}&hl=tr&z=17&output=embed`;
    }
  }

  const query = fallbackQuery.trim();
  if (query) {
    return `https://www.google.com/maps?q=${encodeURIComponent(query)}&hl=tr&z=16&output=embed`;
  }

  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    return `https://www.google.com/maps?q=${lat},${lng}&hl=tr&z=17&output=embed`;
  }

  return "";
}
