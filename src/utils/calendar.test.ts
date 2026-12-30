import test from 'node:test';
import assert from 'node:assert/strict';
import type { ClubMember } from '../types/member';
import {
  buildGoogleCalendarUrl,
  escapeIcsText,
  generateClubIcs,
  generateSingleIcs,
  getNextUpcomingBirthday,
  groupMembersByMonth,
  isSafeImageUrl,
  isValidBirthDate,
  validateAndNormalizeMembers,
} from './calendar';

const sampleMembers: ClubMember[] = [
  {
    id: 'mateo-07-18',
    name: 'Mateo Herrera',
    birthMonth: 7,
    birthDay: 18,
    role: 'Treasurer',
    goalTitle: 'Win Division Humorous Speech Contest',
    goalQuote: 'Storytelling turns quiet moments into lasting applause.',
    goalImageUrl: '',
  },
  {
    id: 'priya-01-14',
    name: 'Priya Subramanian',
    birthMonth: 1,
    birthDay: 14,
    role: 'VP Education',
    goalTitle: 'Complete Presentation Mastery Path',
    goalQuote: 'Clear ideas deserve calm, generous delivery.',
    goalImageUrl: '',
  },
  {
    id: 'daniel-01-05',
    name: 'Daniel Okafor',
    birthMonth: 1,
    birthDay: 5,
    role: 'Club President',
    goalTitle: 'Mentor Five New Toastmasters',
    goalQuote: 'Great clubs grow one encouraging evaluation at a time.',
    goalImageUrl: '',
  },
  {
    id: 'arjun-12-31',
    name: 'Arjun Patel',
    birthMonth: 12,
    birthDay: 31,
    role: 'Secretary',
    goalTitle: 'Achieve Distinguished Toastmaster Milestone',
    goalQuote: 'Consistency across every meeting builds lasting confidence.',
    goalImageUrl: '',
  },
];

test('isValidBirthDate enforces 2027 calendar limits including non-leap February', () => {
  assert.equal(isValidBirthDate(1, 31), true);
  assert.equal(isValidBirthDate(2, 28), true);
  assert.equal(isValidBirthDate(2, 29), false);
  assert.equal(isValidBirthDate(4, 31), false);
  assert.equal(isValidBirthDate(13, 1), false);
  assert.equal(isValidBirthDate(0, 10), false);
});

test('getNextUpcomingBirthday handles late-2026, same-day, mid-year, and year rollover', () => {
  const dec30_2026 = new Date(2026, 11, 30);
  const first = getNextUpcomingBirthday(sampleMembers, dec30_2026);
  assert.ok(first);
  assert.equal(first.member.id, 'daniel-01-05');
  assert.equal(first.year, 2027);
  assert.equal(first.daysUntil, 6);
  assert.equal(first.isToday, false);

  const sameDay = new Date(2027, 0, 14);
  const todayMatch = getNextUpcomingBirthday(sampleMembers, sameDay);
  assert.ok(todayMatch);
  assert.equal(todayMatch.member.id, 'priya-01-14');
  assert.equal(todayMatch.daysUntil, 0);
  assert.equal(todayMatch.isToday, true);

  const midYear = new Date(2027, 5, 1);
  const summer = getNextUpcomingBirthday(sampleMembers, midYear);
  assert.ok(summer);
  assert.equal(summer.member.id, 'mateo-07-18');
  assert.equal(summer.year, 2027);
  assert.equal(summer.daysUntil, 47);

  const jan2_2028 = new Date(2028, 0, 2);
  const rolled = getNextUpcomingBirthday(sampleMembers, jan2_2028);
  assert.ok(rolled);
  assert.equal(rolled.member.id, 'daniel-01-05');
  assert.equal(rolled.year, 2028);
  assert.equal(rolled.daysUntil, 3);
});

test('groupMembersByMonth returns all 12 months sorted chronologically by day', () => {
  const groups = groupMembersByMonth(sampleMembers);
  assert.equal(groups.length, 12);
  assert.equal(groups[0].name, 'January');
  assert.deepEqual(
    groups[0].members.map((m) => m.birthDay),
    [5, 14]
  );
  assert.equal(groups[1].members.length, 0);
  assert.equal(groups[6].members[0].id, 'mateo-07-18');
  assert.equal(groups[11].members[0].id, 'arjun-12-31');
});

test('buildGoogleCalendarUrl formats all-day event and handles Dec 31 rollover', () => {
  const url = buildGoogleCalendarUrl(sampleMembers[1]);
  assert.ok(url.startsWith('https://calendar.google.com/calendar/render?'));
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('action'), 'TEMPLATE');
  assert.equal(parsed.searchParams.get('dates'), '20270114/20270115');
  assert.ok(parsed.searchParams.get('text')?.includes('Priya Subramanian'));
  assert.ok(parsed.searchParams.get('details')?.includes('Complete Presentation Mastery Path'));
  assert.equal(parsed.searchParams.get('recur'), 'RRULE:FREQ=YEARLY');

  const dec31Url = new URL(buildGoogleCalendarUrl(sampleMembers[3]));
  assert.equal(dec31Url.searchParams.get('dates'), '20271231/20280101');
});

test('escapeIcsText and ICS generators produce RFC 5545 output with yearly recurrence', () => {
  assert.equal(escapeIcsText('Hello, world; line 1\nline 2\\end'), 'Hello\\, world\\; line 1\\nline 2\\\\end');

  const fixedNow = new Date('2026-12-30T12:00:00Z');
  const single = generateSingleIcs(sampleMembers[1], fixedNow);
  assert.ok(single.includes('\r\n'));
  assert.ok(single.startsWith('BEGIN:VCALENDAR\r\n'));
  assert.ok(single.includes('DTSTAMP:20261230T120000Z'));
  assert.ok(single.includes('DTSTART;VALUE=DATE:20270114'));
  assert.ok(single.includes('DTEND;VALUE=DATE:20270115'));
  assert.ok(single.includes('RRULE:FREQ=YEARLY'));
  assert.ok(single.endsWith('END:VCALENDAR\r\n'));

  const club = generateClubIcs(sampleMembers, fixedNow);
  const eventCount = (club.match(/BEGIN:VEVENT/g) ?? []).length;
  assert.equal(eventCount, sampleMembers.length);
  assert.ok(club.indexOf('Daniel Okafor') < club.indexOf('Priya Subramanian'));
  assert.ok(club.indexOf('Priya Subramanian') < club.indexOf('Mateo Herrera'));
});

test('validateAndNormalizeMembers accepts valid payloads and rejects malformed data', () => {
  const valid = validateAndNormalizeMembers({ members: sampleMembers });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.members.length, 4);
    assert.equal(valid.members[0].id, 'daniel-01-05');
  }

  const badDate = validateAndNormalizeMembers([
    { name: 'Test User', birthMonth: 2, birthDay: 30, role: 'Member', goalTitle: 'Speak' },
  ]);
  assert.equal(badDate.ok, false);

  const missingName = validateAndNormalizeMembers([
    { name: '  ', birthMonth: 3, birthDay: 10, role: 'Member', goalTitle: 'Speak' },
  ]);
  assert.equal(missingName.ok, false);

  const dobOnly = validateAndNormalizeMembers([
    { name: 'Sample Member', birthMonth: 1, birthDay: 12, birthYear: 2008 },
  ]);
  assert.equal(dobOnly.ok, true);
  if (dobOnly.ok) {
    assert.equal(dobOnly.members[0].birthYear, 2008);
    assert.equal(dobOnly.members[0].role, '');
    assert.equal(dobOnly.members[0].goalTitle, '');
  }

  const badYear = validateAndNormalizeMembers([
    { name: 'Sample Member', birthMonth: 1, birthDay: 12, birthYear: 1850 },
  ]);
  assert.equal(badYear.ok, false);

  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('https://example.com/goal.jpg'), true);
  assert.equal(isSafeImageUrl('/src/assets/images/test.jpg'), true);
  assert.equal(isSafeImageUrl('data:image/png;base64,iVBORw0KGgo='), true);
});
