import { Download, Plus } from 'lucide-react';

interface HeaderProps {
  onAddMember: () => void;
  onDownloadClubCalendar: () => void;
  memberCount: number;
}

export function Header({ onAddMember, onDownloadClubCalendar, memberCount }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#A9B2B1]/35 bg-[#F9F9F7]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-serif text-xl font-semibold tracking-tight text-[#004165] whitespace-nowrap shrink-0"
        >
          SpeakUp Scaler
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          <a
            href="#spotlight"
            className="text-sm font-medium text-[#526066] transition-colors hover:text-[#004165] whitespace-nowrap shrink-0"
          >
            Spotlight
          </a>
          <a
            href="#calendar"
            className="text-sm font-medium text-[#526066] transition-colors hover:text-[#004165] whitespace-nowrap shrink-0"
          >
            Calendar
          </a>
          <button
            type="button"
            onClick={onDownloadClubCalendar}
            disabled={memberCount === 0}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#004165] underline decoration-[#A9B2B1] underline-offset-4 transition-colors hover:text-[#772432] hover:decoration-[#772432] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Full 2027 Calendar (.ics)</span>
          </button>
        </nav>

        <button
          type="button"
          onClick={onAddMember}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md bg-[#772432] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5B1A25] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Add Member</span>
        </button>
      </div>
    </header>
  );
}
