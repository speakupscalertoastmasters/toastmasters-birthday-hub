import type { ClubMember, MonthGroup, UpcomingBirthdayInfo } from '../types/member';

export const YEAR_TARGET = 2027;
export const CLUB_NAME = 'SpeakUp Scaler Toastmasters';
export const STORAGE_KEY = 'speakup_scaler_tm_2027_members_v3';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTH_SHORT_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

// 2027 is not a leap year (February has 28 days).
export const DAYS_IN_MONTH_2027 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;

export const CLUB_ROLE_SUGGESTIONS = [
  'Club President',
  'VP Education',
  'VP Membership',
  'VP Public Relations',
  'Secretary',
  'Treasurer',
  'Sergeant at Arms',
  'Immediate Past President',
  'Toastmaster',
  'Club Mentor',
] as const;

export function getDaysInMonth(month: number, year: number = YEAR_TARGET): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) return 0;
  if (month === 2) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return isLeap ? 29 : 28;
  }
  return DAYS_IN_MONTH_2027[month - 1];
}

export function isValidBirthDate(month: number, day: number): boolean {
  if (!Number.isInteger(month) || !Number.isInteger(day)) return false;
  if (month < 1 || month > 12) return false;
  const maxDay = getDaysInMonth(month, YEAR_TARGET);
  return day >= 1 && day <= maxDay;
}

export function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

export function formatBirthday(month: number, day: number, includeYear = true): string {
  const monthName = MONTH_NAMES[month - 1] ?? '';
  if (!monthName) return '';
  return includeYear ? `${monthName} ${day}, ${YEAR_TARGET}` : `${monthName} ${day}`;
}

export function formatFullDob(month: number, day: number, birthYear?: number): string {
  const monthName = MONTH_NAMES[month - 1] ?? '';
  if (!monthName) return '';
  return birthYear ? `${monthName} ${day}, ${birthYear}` : `${monthName} ${day}`;
}

export function getTurningAge2027(birthYear?: number): number | null {
  if (!birthYear || !Number.isInteger(birthYear)) return null;
  const age = YEAR_TARGET - birthYear;
  return age >= 0 && age <= 130 ? age : null;
}

export function formatShortDate(month: number, day: number): string {
  const shortMonth = MONTH_SHORT_NAMES[month - 1] ?? '';
  return `${shortMonth} ${day}`;
}

export function formatWeekday2027(month: number, day: number): string {
  if (!isValidBirthDate(month, day)) return '';
  const dt = new Date(Date.UTC(YEAR_TARGET, month - 1, day));
  return dt.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
}

export function toYyyymmdd(year: number, month: number, day: number): string {
  return `${year}${pad2(month)}${pad2(day)}`;
}

export function getNextDayDate(year: number, month: number, day: number): { year: number; month: number; day: number } {
  const dt = new Date(Date.UTC(year, month - 1, day + 1));
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
  };
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getUpcomingOccurrence(
  month: number,
  day: number,
  referenceDate: Date = new Date()
): { nextDate: Date; year: number; daysUntil: number; isToday: boolean } {
  const today = startOfLocalDay(referenceDate);
  const targetYearStart = Math.max(today.getFullYear(), YEAR_TARGET);

  let candidateYear = targetYearStart;
  let candidate = new Date(candidateYear, month - 1, day);

  if (candidate.getTime() < today.getTime()) {
    candidateYear += 1;
    candidate = new Date(candidateYear, month - 1, day);
  }

  const diffDays = Math.round((candidate.getTime() - today.getTime()) / MS_PER_DAY);
  return {
    nextDate: candidate,
    year: candidateYear,
    daysUntil: diffDays,
    isToday: diffDays === 0,
  };
}

export function getCountdownLabel(info: UpcomingBirthdayInfo): string {
  if (info.isToday) return 'Celebrating today';
  if (info.daysUntil === 1) return 'Tomorrow';
  return `In ${info.daysUntil} days`;
}

export function getNextUpcomingBirthday(
  members: ClubMember[],
  referenceDate: Date = new Date()
): UpcomingBirthdayInfo | null {
  if (members.length === 0) return null;

  let best: UpcomingBirthdayInfo | null = null;

  for (const member of members) {
    if (!isValidBirthDate(member.birthMonth, member.birthDay)) continue;
    const occ = getUpcomingOccurrence(member.birthMonth, member.birthDay, referenceDate);
    if (
      !best ||
      occ.daysUntil < best.daysUntil ||
      (occ.daysUntil === best.daysUntil && member.name.localeCompare(best.member.name) < 0)
    ) {
      best = {
        member,
        ...occ,
      };
    }
  }

  return best;
}

export function sortMembersChronologically(members: ClubMember[]): ClubMember[] {
  return [...members].sort((a, b) => {
    if (a.birthMonth !== b.birthMonth) return a.birthMonth - b.birthMonth;
    if (a.birthDay !== b.birthDay) return a.birthDay - b.birthDay;
    return a.name.localeCompare(b.name);
  });
}

export function groupMembersByMonth(members: ClubMember[]): MonthGroup[] {
  const buckets: ClubMember[][] = Array.from({ length: 12 }, () => []);

  for (const member of members) {
    if (member.birthMonth >= 1 && member.birthMonth <= 12) {
      buckets[member.birthMonth - 1].push(member);
    }
  }

  return MONTH_NAMES.map((name, index) => ({
    month: index + 1,
    name,
    shortName: MONTH_SHORT_NAMES[index],
    members: buckets[index].sort((a, b) => {
      if (a.birthDay !== b.birthDay) return a.birthDay - b.birthDay;
      return a.name.localeCompare(b.name);
    }),
  }));
}

export function buildMemberEventDescription(member: ClubMember): string {
  const rolePart = member.role.trim() ? ` (${member.role.trim()})` : '';
  const ageIn2027 = getTurningAge2027(member.birthYear);
  const lines = [`Celebrating ${member.name}${rolePart} at ${CLUB_NAME}.`];

  if (ageIn2027 !== null) {
    lines.push(`Turning ${ageIn2027} in ${YEAR_TARGET}.`);
  }

  if (member.goalTitle.trim()) {
    lines.push('', `2027 Goal: ${member.goalTitle.trim()}`);
  }
  if (member.goalQuote.trim()) {
    lines.push(`"${member.goalQuote.trim()}"`);
  }
  lines.push('', `Added from the ${CLUB_NAME} 2027 Birthday & Goals Hub.`);
  return lines.join('\n');
}

export function buildGoogleCalendarUrl(member: ClubMember): string {
  const start = toYyyymmdd(YEAR_TARGET, member.birthMonth, member.birthDay);
  const endObj = getNextDayDate(YEAR_TARGET, member.birthMonth, member.birthDay);
  const end = toYyyymmdd(endObj.year, endObj.month, endObj.day);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${member.name}'s Birthday — ${CLUB_NAME}`,
    dates: `${start}/${end}`,
    details: buildMemberEventDescription(member),
    location: `${CLUB_NAME} Meeting`,
    recur: 'RRULE:FREQ=YEARLY',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function buildVEventBlock(member: ClubMember, dtStamp: string): string[] {
  const start = toYyyymmdd(YEAR_TARGET, member.birthMonth, member.birthDay);
  const endObj = getNextDayDate(YEAR_TARGET, member.birthMonth, member.birthDay);
  const end = toYyyymmdd(endObj.year, endObj.month, endObj.day);
  const safeId = member.id.replace(/[^a-zA-Z0-9_-]/g, '') || 'member';

  return [
    'BEGIN:VEVENT',
    `UID:${safeId}-bday-${YEAR_TARGET}@speakupscaler.toastmasters`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    'RRULE:FREQ=YEARLY',
    `SUMMARY:${escapeIcsText(`${member.name}'s Birthday — ${CLUB_NAME}`)}`,
    `DESCRIPTION:${escapeIcsText(buildMemberEventDescription(member))}`,
    `LOCATION:${escapeIcsText(`${CLUB_NAME} Meeting`)}`,
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ];
}

function formatUtcTimestamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}` +
    `${pad2(date.getUTCMonth() + 1)}` +
    `${pad2(date.getUTCDate())}T` +
    `${pad2(date.getUTCHours())}` +
    `${pad2(date.getUTCMinutes())}` +
    `${pad2(date.getUTCSeconds())}Z`
  );
}

export function generateSingleIcs(member: ClubMember, now: Date = new Date()): string {
  const dtStamp = formatUtcTimestamp(now);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SpeakUp Scaler Toastmasters//2027 Birthday Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...buildVEventBlock(member, dtStamp),
    'END:VCALENDAR',
    '',
  ];
  return lines.join('\r\n');
}

export function generateClubIcs(members: ClubMember[], now: Date = new Date()): string {
  const dtStamp = formatUtcTimestamp(now);
  const sorted = sortMembersChronologically(members);
  const events = sorted.flatMap((member) => buildVEventBlock(member, dtStamp));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SpeakUp Scaler Toastmasters//2027 Birthday Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(`${CLUB_NAME} — 2027 Birthdays`)}`,
    ...events,
    'END:VCALENDAR',
    '',
  ];
  return lines.join('\r\n');
}

export function getMemberInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'TM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(trimmed)) return true;
  return false;
}

export function slugifyFilename(name: string): string {
  return (
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'member'
  );
}

export function validateAndNormalizeMembers(
  raw: unknown
): { ok: true; members: ClubMember[] } | { ok: false; error: string } {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { members?: unknown }).members)
      ? (raw as { members: unknown[] }).members
      : null;

  if (!list) {
    return {
      ok: false,
      error: 'Expected a JSON array of members (or an object with a "members" list).',
    };
  }

  if (list.length === 0) {
    return {
      ok: false,
      error: 'The imported file contains no members.',
    };
  }

  const normalized: ClubMember[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < list.length; i += 1) {
    const entry = list[i];
    if (!entry || typeof entry !== 'object') {
      return { ok: false, error: `Entry ${i + 1} is not a valid member object.` };
    }
    const obj = entry as Record<string, unknown>;
    const name = typeof obj.name === 'string' ? obj.name.trim() : '';
    const birthMonth = Number(obj.birthMonth);
    const birthDay = Number(obj.birthDay);
    const role = typeof obj.role === 'string' ? obj.role.trim() : '';
    const goalTitle = typeof obj.goalTitle === 'string' ? obj.goalTitle.trim() : '';
    const goalQuote = typeof obj.goalQuote === 'string' ? obj.goalQuote.trim() : '';
    const rawImage = typeof obj.goalImageUrl === 'string' ? obj.goalImageUrl.trim() : '';
    const rawBirthYear =
      obj.birthYear === undefined || obj.birthYear === null || obj.birthYear === ''
        ? undefined
        : Number(obj.birthYear);

    if (!name) {
      return { ok: false, error: `Entry ${i + 1} is missing a full name.` };
    }
    if (!isValidBirthDate(birthMonth, birthDay)) {
      return {
        ok: false,
        error: `Entry ${i + 1} (${name}) has an invalid birth date (${birthMonth}/${birthDay}).`,
      };
    }
    if (
      rawBirthYear !== undefined &&
      (!Number.isInteger(rawBirthYear) || rawBirthYear < 1900 || rawBirthYear > YEAR_TARGET)
    ) {
      return {
        ok: false,
        error: `Entry ${i + 1} (${name}) has an invalid birth year (${String(obj.birthYear)}).`,
      };
    }

    const baseId =
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : `${slugifyFilename(name)}-${birthMonth}-${birthDay}`;
    let id = baseId;
    let suffix = 2;
    while (seenIds.has(id)) {
      id = `${baseId}-${suffix}`;
      suffix += 1;
    }
    seenIds.add(id);

    normalized.push({
      id,
      name,
      birthMonth,
      birthDay,
      birthYear: rawBirthYear,
      role,
      goalTitle,
      goalQuote,
      goalImageUrl: isSafeImageUrl(rawImage) ? rawImage : '',
    });
  }

  return { ok: true, members: sortMembersChronologically(normalized) };
}
