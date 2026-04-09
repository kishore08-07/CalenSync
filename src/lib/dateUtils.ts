import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  isWithinInterval,
  isBefore,
  isAfter,
  format,
  addMonths,
  subMonths,
  getDay,
} from "date-fns";

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isWeekend: boolean;
  isHoliday: boolean;
  holidayName?: string;
}

interface HolidayVisual {
  title: string;
  subtitle: string;
  accent: string;
  accentSoft: string;
  symbol: string;
}

// Demo holidays for 2026 and common calendar markers.
const HOLIDAYS: Record<string, string> = {
  "01-01": "New Year's Day",
  "01-14": "Pongal",
  "01-15": "MLK Day",
  "02-14": "Valentine's Day",
  "03-20": "Ramzan",
  "03-17": "St. Patrick's Day",
  "04-03": "Good Friday",
  "04-05": "Easter",
  "04-01": "April Fools",
  "05-05": "Cinco de Mayo",
  "05-27": "Bakrid",
  "06-19": "Juneteenth",
  "07-04": "Independence Day",
  "11-08": "Diwali",
  "10-31": "Halloween",
  "11-11": "Veterans Day",
  "12-25": "Christmas",
  "12-31": "New Year's Eve",
};

const DEFAULT_HOLIDAY_VISUAL: HolidayVisual = {
  title: "Holiday",
  subtitle: "Plan ahead",
  accent: "#0f172a",
  accentSoft: "#cbd5e1",
  symbol: "★",
};

function getHolidayVisualConfig(name: string): HolidayVisual {
  const key = name.toLowerCase();

  if (key.includes("good friday")) {
    return { title: "Good Friday", subtitle: "Quiet reflection", accent: "#5b21b6", accentSoft: "#ddd6fe", symbol: "✝" };
  }

  if (key.includes("easter")) {
    return { title: "Easter", subtitle: "Fresh beginnings", accent: "#db2777", accentSoft: "#fbcfe8", symbol: "◌" };
  }

  if (key.includes("diwali")) {
    return { title: "Diwali", subtitle: "Light and joy", accent: "#f59e0b", accentSoft: "#fde68a", symbol: "🪔" };
  }

  if (key.includes("pongal")) {
    return { title: "Pongal", subtitle: "Harvest celebration", accent: "#16a34a", accentSoft: "#bbf7d0", symbol: "☀" };
  }

  if (key.includes("ramzan") || key.includes("eid")) {
    return { title: "Ramzan", subtitle: "Peace and prayer", accent: "#0f766e", accentSoft: "#99f6e4", symbol: "☾" };
  }

  if (key.includes("bakrid")) {
    return { title: "Bakrid", subtitle: "Sharing and goodwill", accent: "#ca8a04", accentSoft: "#fde68a", symbol: "☽" };
  }

  return DEFAULT_HOLIDAY_VISUAL;
}

function createHolidayImageDataUri(name: string): string {
  const visual = getHolidayVisualConfig(name);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="160" viewBox="0 0 240 160" fill="none">
      <defs>
        <linearGradient id="bg" x1="24" y1="16" x2="216" y2="144" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${visual.accentSoft}" />
          <stop offset="100%" stop-color="#ffffff" />
        </linearGradient>
        <radialGradient id="glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(120 78) rotate(90) scale(72 96)">
          <stop stop-color="${visual.accent}" stop-opacity="0.25" />
          <stop offset="1" stop-color="${visual.accent}" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect x="8" y="8" width="224" height="144" rx="24" fill="url(#bg)" stroke="rgba(15,23,42,0.12)" />
      <circle cx="184" cy="38" r="28" fill="url(#glow)" />
      <circle cx="60" cy="118" r="26" fill="rgba(255,255,255,0.55)" />
      <circle cx="188" cy="114" r="18" fill="rgba(255,255,255,0.4)" />
      <text x="120" y="88" text-anchor="middle" font-size="54" font-weight="700" fill="${visual.accent}" font-family="Inter, Arial, sans-serif">${visual.symbol}</text>
      <text x="120" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="${visual.accent}" font-family="Inter, Arial, sans-serif">${visual.title}</text>
    </svg>
  `;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getHolidayVisual(name: string): { imageSrc: string; title: string; subtitle: string } {
  const visual = getHolidayVisualConfig(name);
  return {
    imageSrc: createHolidayImageDataUri(name),
    title: visual.title,
    subtitle: visual.subtitle,
  };
}

export function getHoliday(date: Date): string | undefined {
  const key = format(date, "MM-dd");
  return HOLIDAYS[key];
}

export function generateCalendarGrid(year: number, month: number): CalendarDay[] {
  const today = new Date();
  const firstDay = startOfMonth(new Date(year, month, 1));
  const lastDay = endOfMonth(firstDay);
  const gridStart = startOfWeek(firstDay, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(lastDay, { weekStartsOn: 0 });

  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  return days.map((date) => {
    const dayOfWeek = getDay(date);
    const holidayName = getHoliday(date);
    return {
      date,
      isCurrentMonth: date.getMonth() === month,
      isToday: isSameDay(date, today),
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
      isHoliday: !!holidayName,
      holidayName,
    };
  });
}

export function isInRange(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  const rangeStart = isBefore(start, end) ? start : end;
  const rangeEnd = isBefore(start, end) ? end : start;
  return isWithinInterval(date, { start: rangeStart, end: rangeEnd });
}

export function isRangeStart(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start) return false;
  if (!end) return isSameDay(date, start);
  return isSameDay(date, isBefore(start, end) ? start : end);
}

export function isRangeEnd(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  return isSameDay(date, isBefore(start, end) ? end : start);
}

export function getNextMonth(year: number, month: number): { year: number; month: number } {
  const next = addMonths(new Date(year, month, 1), 1);
  return { year: next.getFullYear(), month: next.getMonth() };
}

export function getPrevMonth(year: number, month: number): { year: number; month: number } {
  const prev = subMonths(new Date(year, month, 1), 1);
  return { year: prev.getFullYear(), month: prev.getMonth() };
}

export function formatDateKey(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatRangeLabel(start: Date | null, end: Date | null): string {
  if (!start) return "";
  if (!end) return format(start, "MMM d, yyyy");
  const s = isBefore(start, end) ? start : end;
  const e = isBefore(start, end) ? end : start;
  if (isSameDay(s, e)) return format(s, "MMM d, yyyy");
  return `${format(s, "MMM d")} – ${format(e, "MMM d, yyyy")}`;
}

export function normalizeRange(start: Date | null, end: Date | null): { start: Date | null; end: Date | null } {
  if (!start) return { start: null, end: null };
  if (!end) return { start, end: null };
  return isBefore(start, end) ? { start, end } : { start: end, end: start };
}

export function countRangeDays(start: Date | null, end: Date | null): number {
  const normalized = normalizeRange(start, end);
  if (!normalized.start) return 0;
  if (!normalized.end) return 1;

  const startTs = new Date(
    normalized.start.getFullYear(),
    normalized.start.getMonth(),
    normalized.start.getDate()
  ).getTime();
  const endTs = new Date(
    normalized.end.getFullYear(),
    normalized.end.getMonth(),
    normalized.end.getDate()
  ).getTime();

  return Math.floor((endTs - startTs) / 86400000) + 1;
}

export { isSameDay, isBefore, isAfter, format };
