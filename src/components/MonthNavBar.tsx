import { LayoutGrid, List } from 'lucide-react';
import type { MonthGroup, ViewMode } from '../types/member';

interface MonthNavBarProps {
  months: MonthGroup[];
  activeMonth: number;
  viewMode: ViewMode;
  onJumpToMonth: (month: number) => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export function MonthNavBar({
  months,
  activeMonth,
  viewMode,
  onJumpToMonth,
  onChangeViewMode,
}: MonthNavBarProps) {
  return (
    <div className="sticky top-16 z-20 border-b border-[#A9B2B1]/35 bg-[#F9F9F7]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <nav
          aria-label="Jump to month in 2027"
          className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
        >
          {months.map((group) => {
            const isActive = activeMonth === group.month;
            const hasMembers = group.members.length > 0;
            return (
              <button
                key={group.month}
                type="button"
                aria-current={isActive ? 'location' : undefined}
                onClick={() => onJumpToMonth(group.month)}
                className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#004165] text-white'
                    : hasMembers
                      ? 'text-[#1D272E] hover:bg-[#004165]/10 hover:text-[#004165]'
                      : 'text-[#526066]/75 hover:bg-[#A9B2B1]/20 hover:text-[#1D272E]'
                }`}
              >
                <span>{group.shortName}</span>
                {hasMembers && (
                  <span
                    className={`text-[11px] tabular-nums ${
                      isActive ? 'text-[#F2DF74]' : 'text-[#772432]'
                    }`}
                  >
                    {group.members.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div
          role="group"
          aria-label="Layout view"
          className="flex shrink-0 items-center rounded-md border border-[#A9B2B1]/45 bg-white p-0.5"
        >
          <button
            type="button"
            aria-pressed={viewMode === 'grid'}
            onClick={() => onChangeViewMode('grid')}
            className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'grid'
                ? 'bg-[#004165] text-white'
                : 'text-[#526066] hover:text-[#004165]'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Card Grid</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'timeline'}
            onClick={() => onChangeViewMode('timeline')}
            className={`inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'timeline'
                ? 'bg-[#004165] text-white'
                : 'text-[#526066] hover:text-[#004165]'
            }`}
          >
            <List className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Timeline</span>
          </button>
        </div>
      </div>
    </div>
  );
}
