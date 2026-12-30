import { ArrowUpRight, Download, Plus } from 'lucide-react';
import type { ClubMember, UpcomingBirthdayInfo } from '../types/member';
import {
  formatBirthday,
  formatFullDob,
  formatWeekday2027,
  getCountdownLabel,
  getTurningAge2027,
  YEAR_TARGET,
} from '../utils/calendar';
import { CalendarMenu } from './CalendarMenu';
import { GoalImageFrame } from './GoalImageFrame';

interface SpotlightHeroProps {
  upcoming: UpcomingBirthdayInfo | null;
  totalMembers: number;
  activeMonthCount: number;
  onSelectMember: (member: ClubMember) => void;
  onEditMember: (member: ClubMember) => void;
  onAddMember: () => void;
  onDownloadClubCalendar: () => void;
  onActionFeedback: (message: string) => void;
}

export function SpotlightHero({
  upcoming,
  totalMembers,
  activeMonthCount,
  onSelectMember,
  onEditMember,
  onAddMember,
  onDownloadClubCalendar,
  onActionFeedback,
}: SpotlightHeroProps) {
  const turningAge = upcoming ? getTurningAge2027(upcoming.member.birthYear) : null;

  return (
    <section id="spotlight" className="mx-auto max-w-6xl px-4 pt-8 pb-8 sm:px-6 sm:pt-12 sm:pb-10 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 border-b border-[#A9B2B1]/35 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium tracking-wide text-[#526066]">
            SpeakUp Scaler Toastmasters · Digital Yearbook
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#004165] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
            2027 Birthday &amp; Goals Calendar
          </h1>
        </div>

        <button
          type="button"
          onClick={onDownloadClubCalendar}
          disabled={totalMembers === 0}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 self-start rounded-md border border-[#004165]/25 bg-white px-4 py-2 text-xs font-semibold text-[#004165] transition-colors hover:bg-[#004165] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 md:hidden whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Full 2027 Calendar (.ics)</span>
        </button>
      </div>

      {upcoming ? (
        <article className="group grid grid-cols-1 items-stretch overflow-hidden rounded-lg border border-[#A9B2B1]/40 bg-white lg:grid-cols-12">
          <button
            type="button"
            onClick={() => onSelectMember(upcoming.member)}
            className="relative block cursor-pointer overflow-hidden text-left lg:col-span-6"
            aria-label={`Inspect ${upcoming.member.name}'s profile`}
          >
            <GoalImageFrame
              src={upcoming.member.goalImageUrl}
              alt={`${upcoming.member.name}${upcoming.member.goalTitle ? ` — ${upcoming.member.goalTitle}` : ''}`}
              memberName={upcoming.member.name}
              goalTitle={upcoming.member.goalTitle}
              birthMonth={upcoming.member.birthMonth}
              birthDay={upcoming.member.birthDay}
              className="aspect-[4/3] w-full lg:h-full lg:aspect-auto"
            />
          </button>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#526066]">
                <span className="border-b-2 border-[#F2DF74] pb-0.5 font-semibold text-[#004165]">
                  Up Next Birthday
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#772432] tabular-nums">
                  {getCountdownLabel(upcoming)}
                </span>
              </div>

              <h2 className="mt-4 font-serif text-3xl font-semibold tracking-tight text-[#1D272E] sm:text-4xl">
                {upcoming.member.name}
              </h2>

              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#526066] tabular-nums">
                <span>{formatBirthday(upcoming.member.birthMonth, upcoming.member.birthDay)}</span>
                <span aria-hidden="true" className="text-[#A9B2B1]">
                  ·
                </span>
                <span>{formatWeekday2027(upcoming.member.birthMonth, upcoming.member.birthDay)}</span>
                {turningAge !== null && (
                  <>
                    <span aria-hidden="true" className="text-[#A9B2B1]">
                      ·
                    </span>
                    <span>Turning {turningAge}</span>
                  </>
                )}
                {upcoming.member.role.trim() && (
                  <>
                    <span aria-hidden="true" className="text-[#A9B2B1]">
                      ·
                    </span>
                    <span>{upcoming.member.role}</span>
                  </>
                )}
              </p>

              <div className="mt-6 border-t border-[#A9B2B1]/30 pt-5">
                {upcoming.member.goalTitle.trim() ? (
                  <>
                    <p className="text-xs font-medium text-[#526066]">2027 Speaking Goal</p>
                    <p className="mt-1.5 font-serif text-xl font-medium text-[#004165]">
                      {upcoming.member.goalTitle}
                    </p>
                    {upcoming.member.goalQuote.trim() && (
                      <blockquote className="mt-3 max-w-prose font-serif text-base leading-relaxed text-[#526066] italic">
                        “{upcoming.member.goalQuote}”
                      </blockquote>
                    )}
                  </>
                ) : (
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-[#526066]">Date of Birth</p>
                      <p className="mt-1 font-serif text-lg font-medium text-[#004165] tabular-nums">
                        {formatFullDob(
                          upcoming.member.birthMonth,
                          upcoming.member.birthDay,
                          upcoming.member.birthYear
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditMember(upcoming.member)}
                      className="cursor-pointer text-xs font-semibold text-[#004165] underline decoration-[#A9B2B1] underline-offset-4 transition-colors hover:text-[#772432] hover:decoration-[#772432] whitespace-nowrap shrink-0"
                    >
                      Add goal &amp; image
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 pt-2">
              <CalendarMenu
                member={upcoming.member}
                variant="primary"
                align="left"
                onActionFeedback={onActionFeedback}
              />
              <button
                type="button"
                onClick={() => onSelectMember(upcoming.member)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#A9B2B1]/50 bg-transparent px-4 py-2 text-xs font-semibold text-[#1D272E] transition-colors hover:border-[#004165] hover:text-[#004165] whitespace-nowrap shrink-0"
              >
                <span>View Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </article>
      ) : (
        <div className="rounded-lg border border-dashed border-[#A9B2B1] bg-white px-6 py-14 text-center">
          <p className="font-serif text-2xl font-semibold text-[#004165] sm:text-3xl">
            No member birthdays added yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#526066]">
            The 2027 calendar is clear and ready for your real SpeakUp Scaler Toastmasters member
            data.
          </p>
          <button
            type="button"
            onClick={onAddMember}
            className="mt-6 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md bg-[#772432] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#5B1A25] whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Add First Member</span>
          </button>
        </div>
      )}

      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-b border-[#A9B2B1]/35 py-4 sm:grid-cols-4">
        <div>
          <dt className="text-xs text-[#526066]">Club Roster</dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-[#004165] tabular-nums">
            {totalMembers} {totalMembers === 1 ? 'member' : 'members'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#526066]">Months Celebrated</dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-[#004165] tabular-nums">
            {activeMonthCount} / 12
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#526066]">Next Celebration</dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-[#772432] tabular-nums">
            {upcoming ? `${upcoming.nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : '—'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-[#526066]">Calendar Year</dt>
          <dd className="mt-1 font-serif text-2xl font-semibold text-[#004165] tabular-nums">
            {YEAR_TARGET}
          </dd>
        </div>
      </dl>
    </section>
  );
}
