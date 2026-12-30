import { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';
import type { ClubMember } from '../types/member';
import {
  formatBirthday,
  formatFullDob,
  formatWeekday2027,
  getTurningAge2027,
} from '../utils/calendar';
import { CalendarMenu } from './CalendarMenu';
import { GoalImageFrame } from './GoalImageFrame';

interface MemberModalProps {
  member: ClubMember | null;
  onClose: () => void;
  onEdit: (member: ClubMember) => void;
  onDelete: (memberId: string) => void;
  onActionFeedback: (message: string) => void;
}

export function MemberModal({
  member,
  onClose,
  onEdit,
  onDelete,
  onActionFeedback,
}: MemberModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
  }, [member?.id]);

  useEffect(() => {
    if (!member) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [member, onClose]);

  if (!member) return null;

  const turningAge = getTurningAge2027(member.birthYear);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1D272E]/60 p-4 backdrop-blur-[2px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-[#A9B2B1]/50 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close member profile"
          className="absolute top-3 right-3 z-20 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[#1D272E] shadow-sm transition-colors hover:bg-[#004165] hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <GoalImageFrame
          src={member.goalImageUrl}
          alt={`${member.name}${member.goalTitle ? ` — ${member.goalTitle}` : ''}`}
          memberName={member.name}
          goalTitle={member.goalTitle}
          birthMonth={member.birthMonth}
          birthDay={member.birthDay}
          className="aspect-[4/3] w-full sm:aspect-[16/9]"
        />

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#526066]">
            <span className="font-semibold text-[#772432] tabular-nums">
              {formatBirthday(member.birthMonth, member.birthDay)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatWeekday2027(member.birthMonth, member.birthDay)}</span>
            {turningAge !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Turning {turningAge}</span>
              </>
            )}
            {member.role.trim() && (
              <>
                <span aria-hidden="true">·</span>
                <span>{member.role}</span>
              </>
            )}
          </div>

          <h2
            id="member-modal-title"
            className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1D272E] sm:text-4xl"
          >
            {member.name}
          </h2>

          {member.birthYear && (
            <p className="mt-2 text-sm text-[#526066] tabular-nums">
              Date of birth: {formatFullDob(member.birthMonth, member.birthDay, member.birthYear)}
            </p>
          )}

          <div className="mt-6 border-t border-[#A9B2B1]/30 pt-5">
            {member.goalTitle.trim() ? (
              <>
                <p className="text-xs font-medium text-[#526066]">2027 Goal Poster</p>
                <p className="mt-1.5 font-serif text-xl font-medium text-[#004165] sm:text-2xl">
                  {member.goalTitle}
                </p>
                {member.goalQuote.trim() && (
                  <blockquote className="mt-3 max-w-prose font-serif text-base leading-relaxed text-[#526066] italic">
                    “{member.goalQuote}”
                  </blockquote>
                )}
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-serif text-base text-[#526066] italic">
                  No role, 2027 goal, or custom goal image added yet.
                </p>
                <button
                  type="button"
                  onClick={() => onEdit(member)}
                  className="cursor-pointer text-xs font-semibold text-[#004165] underline decoration-[#A9B2B1] underline-offset-4 transition-colors hover:text-[#772432] hover:decoration-[#772432] whitespace-nowrap shrink-0"
                >
                  Add details
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#A9B2B1]/30 pt-5">
            <CalendarMenu
              member={member}
              variant="primary"
              align="left"
              placement="up"
              onActionFeedback={onActionFeedback}
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEdit(member)}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#A9B2B1]/50 bg-white px-3.5 py-2 text-xs font-semibold text-[#1D272E] transition-colors hover:border-[#004165] hover:text-[#004165] whitespace-nowrap shrink-0"
              >
                <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Edit</span>
              </button>

              {confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onDelete(member.id)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-md bg-[#772432] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B1A25] whitespace-nowrap shrink-0"
                  >
                    Confirm Remove
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center rounded-md px-2.5 py-2 text-xs font-medium text-[#526066] hover:text-[#1D272E]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  aria-label={`Remove ${member.name}`}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-transparent px-3 py-2 text-xs font-semibold text-[#772432] transition-colors hover:bg-[#772432]/10 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
