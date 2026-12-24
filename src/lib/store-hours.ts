import type { WorkingHourItem } from "@/types/content";

export interface StoreStatus {
  isOpen: boolean;
  label: string;
  detail: string;
  todayDayIndex: number;
}

const WEEKDAY_MAP: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
};

function parseMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map((part) => Number.parseInt(part, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function getIstanbulStoreStatus(
  workingHours: WorkingHourItem[],
  now: Date = new Date()
): StoreStatus {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Mon";
  const hourStr = parts.find((p) => p.type === "hour")?.value ?? "09";
  const minuteStr = parts.find((p) => p.type === "minute")?.value ?? "00";

  const todayDayIndex = WEEKDAY_MAP[weekday] ?? 1;
  const currentMinutes = (Number.parseInt(hourStr, 10) % 24) * 60 + Number.parseInt(minuteStr, 10);

  const today = workingHours.find((item) => item.dayIndex === todayDayIndex);
  if (today && !today.closed) {
    const openMinutes = parseMinutes(today.open);
    const closeMinutes = parseMinutes(today.close);

    if (currentMinutes >= openMinutes && currentMinutes < closeMinutes) {
      return {
        isOpen: true,
        label: "Şu an açık",
        detail: `${today.close}'a kadar`,
        todayDayIndex,
      };
    }

    if (currentMinutes < openMinutes) {
      return {
        isOpen: false,
        label: "Şu an kapalı",
        detail: `Bugün ${today.open}'de açılır`,
        todayDayIndex,
      };
    }
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const nextIndex = ((todayDayIndex - 1 + offset) % 7) + 1;
    const nextDay = workingHours.find((item) => item.dayIndex === nextIndex);
    if (nextDay && !nextDay.closed) {
      const prefix = offset === 1 ? "Yarın" : nextDay.day;
      return {
        isOpen: false,
        label: "Şu an kapalı",
        detail: `${prefix} ${nextDay.open}'de açılır`,
        todayDayIndex,
      };
    }
  }

  return {
    isOpen: false,
    label: "Şu an kapalı",
    detail: "Çalışma saatlerini inceleyin",
    todayDayIndex,
  };
}

export function formatPhoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return `tel:${digits}`;
  if (digits.startsWith("0")) return `tel:+90${digits.slice(1)}`;
  return `tel:+90${digits}`;
}

export function formatWhatsAppHref(number: string, message: string): string {
  const cleanNumber = number.replace(/[^\d]/g, "");
  const encoded = encodeURIComponent(message || "");
  return `https://wa.me/${cleanNumber}${encoded ? `?text=${encoded}` : ""}`;
}

export interface SchemaOpeningHoursSpecification {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string;
  opens: string;
  closes: string;
}

const SCHEMA_DAY_MAP: Record<number, string> = {
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
  7: "Sunday",
};

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function buildOpeningHoursSpecification(
  workingHours: WorkingHourItem[]
): SchemaOpeningHoursSpecification[] {
  return workingHours
    .filter((item) => !item.closed && TIME_RE.test(item.open) && TIME_RE.test(item.close))
    .map((item) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: SCHEMA_DAY_MAP[item.dayIndex] ?? "Monday",
      opens: item.open,
      closes: item.close,
    }));
}
