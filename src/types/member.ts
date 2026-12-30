export interface ClubMember {
  id: string;
  name: string;
  birthMonth: number; // 1–12
  birthDay: number; // 1–31 (validated against 2027 calendar)
  birthYear?: number; // Optional real birth year (e.g., 2007)
  role: string;
  goalTitle: string;
  goalQuote: string;
  goalImageUrl: string; // Optional data URL, asset path, or HTTPS image URL
}

export type MemberFormValues = Omit<ClubMember, 'id'>;

export type ViewMode = 'grid' | 'timeline';

export interface MonthGroup {
  month: number; // 1–12
  name: string;
  shortName: string;
  members: ClubMember[];
}

export interface UpcomingBirthdayInfo {
  member: ClubMember;
  nextDate: Date;
  year: number;
  daysUntil: number;
  isToday: boolean;
}
