import type { ClubMember } from '../types/member';
import { formatBirthday, getTurningAge2027 } from '../utils/calendar';
import { CalendarMenu } from './CalendarMenu';
import { GoalImageFrame } from './GoalImageFrame';

interface MemberCardProps {
  member: ClubMember;
  isNextUpcoming: boolean;
  layout?: 'vertical' | 'feature';
  onSelect: (member: ClubMember) => void;
  onActionFeedback: (message: string) => void;
}

export function MemberCard({
  member,
  isNextUpcoming,
  layout = 'vertical',
  onSelect,
  onActionFeedback,
}: MemberCardProps) {
  const isFeature = layout === 'feature';
  const turningAge = getTurningAge2027(member.birthYear);
  const secondaryLabel = member.role.trim()
    ? member.role.trim()
    : turningAge !== null
      ? `Turning ${turningAge}`
      : '';

  return (
    <article
      className={`group overflow-visible rounded-lg border border-[#A9B2B1]/40 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
        isFeature ? 'grid grid-cols-1 items-stretch md:grid-cols-12' : 'flex flex-col'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(member)}
        className={`block w-full cursor-pointer overflow-hidden text-left ${
          isFeature
            ? 'rounded-t-lg md:col-span-5 md:rounded-l-lg md:rounded-tr-none'
            : 'rounded-t-lg'
        }`}
        aria-label={`Open details for ${member.name}`}
      >
        <GoalImageFrame
          src={member.goalImageUrl}
          alt={`${member.name}${member.goalTitle ? ` — ${member.goalTitle}` : ''}`}
          memberName={member.name}
          goalTitle={member.goalTitle}
          birthMonth={member.birthMonth}
          birthDay={member.birthDay}
          className={isFeature ? 'aspect-[4/3] w-full md:h-full md:aspect-auto md:min-h-[240px]' : 'aspect-[4/3] w-full'}
        />
      </button>

      <div
        className={`flex flex-1 flex-col ${
          isFeature ? 'justify-between p-6 sm:p-8 md:col-span-7' : 'p-5'
        }`}
      >
        <div>
          <div className="flex items-baseline justify-between gap-2 text-xs text-[#526066]">
            <span className="truncate">
              <span className="font-semibold text-[#772432] tabular-nums">
                {formatBirthday(member.birthMonth, member.birthDay, false)}
              </span>
              {secondaryLabel && (
                <>
                  <span aria-hidden="true" className="mx-1.5 text-[#A9B2B1]">
                    ·
                  </span>
                  <span className="tabular-nums">{secondaryLabel}</span>
                </>
              )}
            </span>
            {isNextUpcoming && (
              <span className="shrink-0 border-b border-[#F2DF74] text-[11px] font-semibold text-[#004165]">
                Up next
              </span>
            )}
          </div>

          <h3
            className={`mt-2 font-serif font-semibold tracking-tight text-[#1D272E] ${
              isFeature ? 'text-2xl sm:text-3xl' : 'text-xl'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelect(member)}
              className="cursor-pointer text-left transition-colors hover:text-[#004165]"
            >
              {member.name}
            </button>
          </h3>

          {member.goalTitle.trim() ? (
            <p className={`mt-2 font-medium text-[#004165] ${isFeature ? 'font-serif text-lg' : 'text-sm'}`}>
              {member.goalTitle}
            </p>
          ) : member.birthYear ? (
            <p className="mt-1.5 text-xs text-[#526066] tabular-nums">
              Born {member.birthYear}
              {member.role.trim() && turningAge !== null ? ` · Turning ${turningAge} in 2027` : ''}
            </p>
          ) : null}

          {member.goalQuote.trim() && (
            <p
              className={`mt-2 leading-relaxed text-[#526066] ${
                isFeature ? 'max-w-prose font-serif text-sm italic sm:text-base' : 'line-clamp-2 text-xs'
              }`}
            >
              “{member.goalQuote}”
            </p>
          )}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-2 border-t border-[#A9B2B1]/25 pt-4">
            <button
              type="button"
              onClick={() => onSelect(member)}
              className="cursor-pointer text-xs font-semibold text-[#526066] underline decoration-[#A9B2B1]/70 underline-offset-4 transition-colors hover:text-[#004165] hover:decoration-[#004165] whitespace-nowrap shrink-0"
            >
              {member.goalTitle.trim() ? 'View Goal' : 'View Profile'}
            </button>
            <CalendarMenu
              member={member}
              variant="outline"
              align="right"
              onActionFeedback={onActionFeedback}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
