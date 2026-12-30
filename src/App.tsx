import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Download } from 'lucide-react';
import { Header } from './components/Header';
import { MemberCard } from './components/MemberCard';
import { MemberDrawer } from './components/MemberDrawer';
import { MemberModal } from './components/MemberModal';
import { MemberTimelineRow } from './components/MemberTimelineRow';
import { MonthNavBar } from './components/MonthNavBar';
import { SpotlightHero } from './components/SpotlightHero';
import { CLUB_MEMBERS } from './data/clubMembers';
import type { ClubMember, MemberFormValues, ViewMode } from './types/member';
import {
  CLUB_NAME,
  generateClubIcs,
  getNextUpcomingBirthday,
  groupMembersByMonth,
  pad2,
  slugifyFilename,
  sortMembersChronologically,
  STORAGE_KEY,
  validateAndNormalizeMembers,
  YEAR_TARGET,
} from './utils/calendar';
import { triggerBlobDownload } from './utils/download';

const LEGACY_KEYS = [
  'speakup_scaler_tm_2027_members_v1',
  'speakup_scaler_tm_2027_members_v2',
  'speakup_scaler_tm_2027_members_v3',
  'speakup_scaler_tm_2027_members_v4',
];

function loadInitialMembers(): ClubMember[] {
  if (typeof window === 'undefined') return CLUB_MEMBERS;
  try {
    for (const key of LEGACY_KEYS) {
      window.localStorage.removeItem(key);
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return CLUB_MEMBERS;
    const parsed: unknown = JSON.parse(raw);
    const validated = validateAndNormalizeMembers(parsed);
    return validated.ok ? validated.members : CLUB_MEMBERS;
  } catch {
    return CLUB_MEMBERS;
  }
}

export default function App() {
  const [members, setMembers] = useState<ClubMember[]>(loadInitialMembers);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerDefaultMonth, setDrawerDefaultMonth] = useState<number>(1);
  const [editingMember, setEditingMember] = useState<ClubMember | null>(null);
  const [activeMonth, setActiveMonth] = useState<number>(1);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const sectionRefs = useRef<Record<number, HTMLElement | null>>({});

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
    } catch {
      showNotice('Storage is full—try a smaller image file before refreshing.');
    }
  }, [members]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  function showNotice(message: string) {
    setNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 3200);
  }

  const upcoming = useMemo(() => getNextUpcomingBirthday(members), [members]);
  const monthGroups = useMemo(() => groupMembersByMonth(members), [members]);
  const activeMonthCount = useMemo(
    () => monthGroups.filter((group) => group.members.length > 0).length,
    [monthGroups]
  );

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? null,
    [members, selectedMemberId]
  );

  // Track the visible month section as the reader scrolls through 2027.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const monthAttr = Number(visible[0].target.getAttribute('data-month'));
          if (monthAttr >= 1 && monthAttr <= 12) {
            setActiveMonth(monthAttr);
          }
        }
      },
      {
        rootMargin: '-140px 0px -60% 0px',
        threshold: 0,
      }
    );

    for (let m = 1; m <= 12; m += 1) {
      const node = sectionRefs.current[m];
      if (node) observer.observe(node);
    }

    return () => observer.disconnect();
  }, [viewMode, members.length]);

  function handleJumpToMonth(month: number) {
    setActiveMonth(month);
    const el = sectionRefs.current[month];
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function handleOpenAddDrawer(defaultMonth = 1) {
    setEditingMember(null);
    setDrawerDefaultMonth(defaultMonth);
    setDrawerOpen(true);
  }

  function handleOpenEditDrawer(member: ClubMember) {
    setSelectedMemberId(null);
    setEditingMember(member);
    setDrawerOpen(true);
  }

  function handleSaveMember(values: MemberFormValues, existingId?: string) {
    if (existingId) {
      setMembers((prev) =>
        sortMembersChronologically(
          prev.map((m) => (m.id === existingId ? { ...values, id: existingId } : m))
        )
      );
      showNotice(`Updated ${values.name}.`);
    } else {
      const baseSlug = `${slugifyFilename(values.name)}-${pad2(values.birthMonth)}-${pad2(values.birthDay)}`;
      const newId = members.some((m) => m.id === baseSlug)
        ? `${baseSlug}-${Date.now().toString(36)}`
        : baseSlug;
      setMembers((prev) => sortMembersChronologically([...prev, { ...values, id: newId }]));
      setActiveMonth(values.birthMonth);
      showNotice(`Added ${values.name} to the 2027 calendar.`);
    }
    setDrawerOpen(false);
    setEditingMember(null);
  }

  function handleDeleteMember(memberId: string) {
    const target = members.find((m) => m.id === memberId);
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
    setSelectedMemberId(null);
    if (target) {
      showNotice(`Removed ${target.name} from the 2027 calendar.`);
    }
  }

  function handleImportMembers(imported: ClubMember[]) {
    setMembers(sortMembersChronologically(imported));
    showNotice(`Imported ${imported.length} members.`);
  }

  function handleDownloadClubCalendar() {
    if (members.length === 0) return;
    const ics = generateClubIcs(members);
    triggerBlobDownload(
      ics,
      `speakup-scaler-toastmasters-${YEAR_TARGET}-birthdays.ics`,
      'text/calendar;charset=utf-8'
    );
    showNotice(`Downloaded full ${YEAR_TARGET} club calendar (${members.length} birthdays).`);
  }

  return (
    <div id="top" className="min-h-screen bg-[#F9F9F7] text-[#1D272E]">
      <Header
        onAddMember={() => handleOpenAddDrawer(1)}
        onDownloadClubCalendar={handleDownloadClubCalendar}
        memberCount={members.length}
      />

      <main>
        <SpotlightHero
          upcoming={upcoming}
          totalMembers={members.length}
          activeMonthCount={activeMonthCount}
          onSelectMember={(member) => setSelectedMemberId(member.id)}
          onEditMember={handleOpenEditDrawer}
          onAddMember={() => handleOpenAddDrawer(1)}
          onDownloadClubCalendar={handleDownloadClubCalendar}
          onActionFeedback={showNotice}
        />

        <div id="calendar">
          <MonthNavBar
            months={monthGroups}
            activeMonth={activeMonth}
            viewMode={viewMode}
            onJumpToMonth={handleJumpToMonth}
            onChangeViewMode={setViewMode}
          />

          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <div className="space-y-12 sm:space-y-14">
              {monthGroups.map((group) => {
                const isPopulated = group.members.length > 0;
                return (
                  <section
                    key={group.month}
                    id={`month-${group.month}`}
                    data-month={group.month}
                    ref={(el) => {
                      sectionRefs.current[group.month] = el;
                    }}
                    aria-labelledby={`month-heading-${group.month}`}
                    className="scroll-mt-32"
                  >
                    <div className="mb-6 flex items-baseline justify-between gap-4 border-b border-[#A9B2B1]/45 pb-3">
                      <div className="flex items-baseline gap-3">
                        <span className="text-xs font-medium text-[#526066] tabular-nums">
                          {pad2(group.month)}
                        </span>
                        <h2
                          id={`month-heading-${group.month}`}
                          className="font-serif text-2xl font-semibold tracking-tight text-[#004165] sm:text-3xl"
                        >
                          {group.name} {YEAR_TARGET}
                        </h2>
                      </div>

                      <span className="text-xs text-[#526066] tabular-nums whitespace-nowrap shrink-0">
                        {isPopulated
                          ? `${group.members.length} ${group.members.length === 1 ? 'birthday' : 'birthdays'}`
                          : 'Open month'}
                      </span>
                    </div>

                    {isPopulated ? (
                      viewMode === 'grid' ? (
                        group.members.length === 1 ? (
                          <MemberCard
                            member={group.members[0]}
                            layout="feature"
                            isNextUpcoming={upcoming?.member.id === group.members[0].id}
                            onSelect={(m) => setSelectedMemberId(m.id)}
                            onActionFeedback={showNotice}
                          />
                        ) : (
                          <div
                            className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
                              group.members.length >= 3 ? 'lg:grid-cols-3' : ''
                            }`}
                          >
                            {group.members.map((member) => (
                              <MemberCard
                                key={member.id}
                                member={member}
                                isNextUpcoming={upcoming?.member.id === member.id}
                                onSelect={(m) => setSelectedMemberId(m.id)}
                                onActionFeedback={showNotice}
                              />
                            ))}
                          </div>
                        )
                      ) : (
                        <div className="rounded-lg border border-[#A9B2B1]/40 bg-white px-4 sm:px-6">
                          {group.members.map((member) => (
                            <MemberTimelineRow
                              key={member.id}
                              member={member}
                              isNextUpcoming={upcoming?.member.id === member.id}
                              onSelect={(m) => setSelectedMemberId(m.id)}
                              onActionFeedback={showNotice}
                            />
                          ))}
                        </div>
                      )
                    ) : (
                      <div className="flex flex-col items-start justify-between gap-2 py-4 text-sm text-[#526066] sm:flex-row sm:items-center">
                        <p className="font-serif text-base italic text-[#526066]">
                          No birthdays logged for this month yet
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenAddDrawer(group.month)}
                          className="cursor-pointer text-xs font-semibold text-[#004165] underline decoration-[#A9B2B1] underline-offset-4 transition-colors hover:text-[#772432] hover:decoration-[#772432] whitespace-nowrap shrink-0"
                        >
                          Add a member
                        </button>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-8 border-t border-[#A9B2B1]/35 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-serif text-lg font-semibold text-[#004165]">{CLUB_NAME}</p>
            <p className="mt-0.5 text-xs text-[#526066]">
              2027 Birthday &amp; Goals Hub · Celebrating every voice and milestone all year.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadClubCalendar}
            disabled={members.length === 0}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#004165]/25 bg-[#F9F9F7] px-4 py-2 text-xs font-semibold text-[#004165] transition-colors hover:bg-[#004165] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Download Full 2027 Club Calendar (.ics)</span>
          </button>
        </div>
      </footer>

      <MemberModal
        member={selectedMember}
        onClose={() => setSelectedMemberId(null)}
        onEdit={handleOpenEditDrawer}
        onDelete={handleDeleteMember}
        onActionFeedback={showNotice}
      />

      <MemberDrawer
        isOpen={drawerOpen}
        editingMember={editingMember}
        defaultMonth={drawerDefaultMonth}
        members={members}
        onClose={() => {
          setDrawerOpen(false);
          setEditingMember(null);
        }}
        onSaveMember={handleSaveMember}
        onImportMembers={handleImportMembers}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex max-w-sm items-center gap-2.5 rounded-md border border-[#004165]/25 bg-white px-4 py-3 text-xs font-medium text-[#1D272E] shadow-lg"
        >
          <Calendar className="h-4 w-4 shrink-0 text-[#772432]" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}
    </div>
  );
}
