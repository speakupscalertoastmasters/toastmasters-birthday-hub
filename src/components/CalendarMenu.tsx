import { useEffect, useId, useRef, useState } from 'react';
import { CalendarPlus, Check, ChevronDown, Download, ExternalLink } from 'lucide-react';
import type { ClubMember } from '../types/member';
import { buildGoogleCalendarUrl, generateSingleIcs, slugifyFilename, YEAR_TARGET } from '../utils/calendar';
import { triggerBlobDownload } from '../utils/download';

interface CalendarMenuProps {
  member: ClubMember;
  variant?: 'primary' | 'outline' | 'subtle';
  align?: 'left' | 'right';
  placement?: 'down' | 'up';
  label?: string;
  onActionFeedback?: (message: string) => void;
}

export function CalendarMenu({
  member,
  variant = 'outline',
  align = 'right',
  placement = 'down',
  label = 'Add to Calendar',
  onActionFeedback,
}: CalendarMenuProps) {
  const [open, setOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const googleUrl = buildGoogleCalendarUrl(member);

  function handleDownloadIcs() {
    const ics = generateSingleIcs(member);
    const filename = `${slugifyFilename(member.name)}-${YEAR_TARGET}-birthday.ics`;
    triggerBlobDownload(ics, filename, 'text/calendar;charset=utf-8');
    setDownloaded(true);
    onActionFeedback?.(`Downloaded .ics reminder for ${member.name}.`);
    window.setTimeout(() => {
      setDownloaded(false);
      setOpen(false);
    }, 900);
  }

  const buttonStyles =
    variant === 'primary'
      ? 'bg-[#772432] text-white hover:bg-[#5B1A25] border border-transparent'
      : variant === 'subtle'
        ? 'bg-transparent text-[#004165] hover:bg-[#004165]/5 border border-transparent px-2.5'
        : 'bg-white text-[#004165] hover:bg-[#004165] hover:text-white border border-[#004165]/25';

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-label={`Add ${member.name}'s birthday to calendar`}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${buttonStyles}`}
      >
        <CalendarPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
            placement === 'up' ? (open ? '' : 'rotate-180') : open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={`Calendar options for ${member.name}`}
          className={`absolute z-40 w-64 rounded-lg border border-[#A9B2B1]/50 bg-white p-1.5 shadow-lg ${
            placement === 'up' ? 'bottom-full mb-2' : 'mt-2'
          } ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          <a
            role="menuitem"
            href={googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              onActionFeedback?.(`Opening Google Calendar for ${member.name}.`);
              setOpen(false);
            }}
            className="flex w-full items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[#F9F9F7]"
          >
            <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-[#004165]" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[#1D272E]">
                Add to Google Calendar
              </span>
              <span className="mt-0.5 block text-[11px] text-[#526066]">
                All-day 2027 event, repeats yearly
              </span>
            </span>
          </a>

          <div className="my-1 border-t border-[#A9B2B1]/25" />

          <button
            type="button"
            role="menuitem"
            onClick={handleDownloadIcs}
            className="flex w-full cursor-pointer items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[#F9F9F7]"
          >
            {downloaded ? (
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#004165]" aria-hidden="true" />
            ) : (
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-[#772432]" aria-hidden="true" />
            )}
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-[#1D272E]">
                {downloaded ? 'Saved .ics File' : 'Download .ics File'}
              </span>
              <span className="mt-0.5 block text-[11px] text-[#526066]">
                Apple Calendar, Outlook &amp; mobile
              </span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
