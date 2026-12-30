import type { ClubMember } from '../types/member';
import { formatWeekday2027, getTurningAge2027, pad2 } from '../utils/calendar';
import { CalendarMenu } from './CalendarMenu';
import { GoalImageFrame } from './GoalImageFrame';

interface MemberTimelineRowProps {
  member: ClubMember;
  isNextUpcoming: boolean;
  onSelect: (member: ClubMember) => void;
  onActionFeedback: (message: string) => void;
}

export function MemberTimelineRow({
  member,
  isNextUpcoming,
  onSelect,
  onActionFeedback,
}: MemberTimelineRowProps) {
  const weekday = formatWeekday2027(member.birthMonth, member.birthDay).slice(0, 3);
  const turningAge = getTurningAge2027(member.birthYear);
  const secondaryText = member.goalTitle.trim()
    ? member.goalTitle
    : member.birthYear
      ? `Born ${member.birthYear}${turningAge !== null ? ` · Turning ${turningAge}` : ''}`
      : '';

  return (
    <article className="group flex flex-col gap-4 border-b border-[#A9B2B1]/35 py-4 transition-colors last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-4 sm:gap-5">
        <div className="w-12 shrink-0 text-left sm:text-center">
          <span className="block font-serif text-2xl leading-none font-semibold text-[#772432] tabular-nums">
            {pad2(member.birthDay)}
          </span>
          <span className="mt-1 block text-xs text-[#526066]">{weekday}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(member)}
          className="h-14 w-18 shrink-0 cursor-pointer overflow-hidden rounded-md border border-[#A9B2B1]/30"
          aria-label={`Open ${member.name}'s profile`}
        >
          <GoalImageFrame
            src={member.goalImageUrl}
            alt={`${member.name}${member.goalTitle ? ` — ${member.goalTitle}` : ''}`}
            memberName={member.name}
            goalTitle={member.goalTitle}
            birthMonth={member.birthMonth}
            birthDay={member.birthDay}
            className="h-full w-full"
            compact={!member.goalImageUrl}
          />
        </button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="font-serif text-lg font-semibold text-[#1D272E]">
              <button
                type="button"
                onClick={() => onSelect(member)}
                className="cursor-pointer text-left transition-colors hover:text-[#004165]"
              >
                {member.name}
              </button>
            </h3>
            {member.role.trim() && (
              <>
                <span aria-hidden="true" className="text-xs text-[#A9B2B1]">
                  ·
                </span>
                <span className="text-xs text-[#526066]">{member.role}</span>
              </>
            )}
            {isNextUpcoming && (
              <>
                <span aria-hidden="true" className="text-xs text-[#A9B2B1]">
                  ·
                </span>
                <span className="border-b border-[#F2DF74] text-[11px] font-semibold text-[#004165]">
                  Up next
                </span>
              </>
            )}
          </div>
          {secondaryText && (
            <p className="mt-0.5 truncate text-sm text-[#004165] tabular-nums">{secondaryText}</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pl-16 sm:shrink-0 sm:pl-0">
        <button
          type="button"
          onClick={() => onSelect(member)}
          className="cursor-pointer text-xs font-semibold text-[#526066] underline decoration-[#A9B2B1]/70 underline-offset-4 transition-colors hover:text-[#004165] hover:decoration-[#004165] whitespace-nowrap shrink-0"
        >
          Details
        </button>
        <CalendarMenu
          member={member}
          variant="outline"
          align="right"
          onActionFeedback={onActionFeedback}
        />
      </div>
    </article>
  );
}
