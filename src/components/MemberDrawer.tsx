import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import type { ClubMember, MemberFormValues } from '../types/member';
import {
  CLUB_ROLE_SUGGESTIONS,
  getDaysInMonth,
  isSafeImageUrl,
  isValidBirthDate,
  MONTH_NAMES,
  validateAndNormalizeMembers,
  YEAR_TARGET,
} from '../utils/calendar';
import { triggerBlobDownload } from '../utils/download';
import { GoalImageFrame } from './GoalImageFrame';

interface MemberDrawerProps {
  isOpen: boolean;
  editingMember: ClubMember | null;
  defaultMonth?: number;
  members: ClubMember[];
  onClose: () => void;
  onSaveMember: (values: MemberFormValues, existingId?: string) => void;
  onImportMembers: (imported: ClubMember[]) => void;
}

const EMPTY_FORM: MemberFormValues = {
  name: '',
  birthMonth: 1,
  birthDay: 1,
  birthYear: undefined,
  role: '',
  goalTitle: '',
  goalQuote: '',
  goalImageUrl: '',
};

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

function resizeImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Could not read the selected image file.'));
        return;
      }
      if (file.type === 'image/svg+xml' || file.size < 250_000) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const maxWidth = 1200;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export function MemberDrawer({
  isOpen,
  editingMember,
  defaultMonth = 1,
  members,
  onClose,
  onSaveMember,
  onImportMembers,
}: MemberDrawerProps) {
  const [form, setForm] = useState<MemberFormValues>(EMPTY_FORM);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dataNotice, setDataNotice] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null
  );
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const imageUploadRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setDataNotice(null);
    if (editingMember) {
      setForm({
        name: editingMember.name,
        birthMonth: editingMember.birthMonth,
        birthDay: editingMember.birthDay,
        birthYear: editingMember.birthYear,
        role: editingMember.role,
        goalTitle: editingMember.goalTitle,
        goalQuote: editingMember.goalQuote,
        goalImageUrl: editingMember.goalImageUrl,
      });
    } else {
      const safeMonth = defaultMonth >= 1 && defaultMonth <= 12 ? defaultMonth : 1;
      setForm({ ...EMPTY_FORM, birthMonth: safeMonth, birthDay: 1 });
    }
  }, [isOpen, editingMember, defaultMonth]);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxDayForMonth = getDaysInMonth(form.birthMonth, YEAR_TARGET);
  const dayOptions = Array.from({ length: maxDayForMonth }, (_, idx) => idx + 1);

  function handleMonthChange(nextMonth: number) {
    const maxDay = getDaysInMonth(nextMonth, YEAR_TARGET);
    setForm((prev) => ({
      ...prev,
      birthMonth: nextMonth,
      birthDay: Math.min(prev.birthDay, maxDay),
    }));
  }

  async function handleImageFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please choose a valid image file (JPG, PNG, WebP, or GIF).');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg('Image file is larger than 8 MB. Please select a smaller image.');
      return;
    }
    try {
      const dataUrl = await resizeImageFileToDataUrl(file);
      setForm((prev) => ({ ...prev, goalImageUrl: dataUrl }));
      setErrorMsg(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load image file.');
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedRole = form.role.trim();
    const trimmedGoal = form.goalTitle.trim();
    const trimmedQuote = form.goalQuote.trim();
    const trimmedImage = form.goalImageUrl.trim();

    if (!trimmedName) {
      setErrorMsg('Please enter the member’s full name.');
      return;
    }
    if (!isValidBirthDate(form.birthMonth, form.birthDay)) {
      setErrorMsg(`Please enter a valid ${YEAR_TARGET} birthday date.`);
      return;
    }
    if (
      form.birthYear !== undefined &&
      (!Number.isInteger(form.birthYear) || form.birthYear < 1900 || form.birthYear > YEAR_TARGET)
    ) {
      setErrorMsg(`Please enter a valid birth year between 1900 and ${YEAR_TARGET}.`);
      return;
    }
    if (!isSafeImageUrl(trimmedImage)) {
      setErrorMsg('Please enter a valid https:// image URL or upload an image file.');
      return;
    }

    onSaveMember(
      {
        name: trimmedName,
        birthMonth: form.birthMonth,
        birthDay: form.birthDay,
        birthYear: form.birthYear,
        role: trimmedRole,
        goalTitle: trimmedGoal,
        goalQuote: trimmedQuote,
        goalImageUrl: trimmedImage,
      },
      editingMember?.id
    );
  }

  function handleExportJson() {
    const payload = JSON.stringify(
      {
        club: 'SpeakUp Scaler Toastmasters',
        year: YEAR_TARGET,
        exportedAt: new Date().toISOString(),
        members,
      },
      null,
      2
    );
    triggerBlobDownload(
      payload,
      `speakup-scaler-${YEAR_TARGET}-members.json`,
      'application/json;charset=utf-8'
    );
    setDataNotice({
      kind: 'success',
      text: `Exported ${members.length} member${members.length === 1 ? '' : 's'} as JSON.`,
    });
  }

  function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setDataNotice({ kind: 'error', text: 'Failed to read the selected JSON file.' });
    };
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result ?? ''));
        const validated = validateAndNormalizeMembers(parsed);
        if (!validated.ok) {
          setDataNotice({ kind: 'error', text: validated.error });
          return;
        }
        onImportMembers(validated.members);
        setDataNotice({
          kind: 'success',
          text: `Imported ${validated.members.length} member${validated.members.length === 1 ? '' : 's'} into the 2027 calendar.`,
        });
      } catch {
        setDataNotice({
          kind: 'error',
          text: 'The selected file is not valid JSON.',
        });
      }
    };
    reader.readAsText(file);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1D272E]/50 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="member-drawer-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#A9B2B1]/45 bg-[#F9F9F7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#A9B2B1]/35 bg-[#F9F9F7] px-6 py-4">
          <h2 id="member-drawer-title" className="font-serif text-2xl font-semibold text-[#004165]">
            {editingMember ? 'Edit Member' : 'Add Member'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member drawer"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#526066] transition-colors hover:bg-[#A9B2B1]/20 hover:text-[#1D272E]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6" noValidate>
          {errorMsg && (
            <p
              role="alert"
              className="rounded-md border border-[#772432]/30 bg-[#772432]/5 px-3.5 py-2.5 text-xs font-medium text-[#772432]"
            >
              {errorMsg}
            </p>
          )}

          <div>
            <label htmlFor="member-name" className="block text-xs font-semibold text-[#1D272E]">
              Full Name
            </label>
            <input
              id="member-name"
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Enter full name"
              className="mt-1.5 w-full rounded-md border border-[#A9B2B1]/60 bg-white px-3.5 py-2.5 text-sm text-[#1D272E] placeholder:text-[#A9B2B1] focus:border-[#004165]"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="birth-month" className="block text-xs font-semibold text-[#1D272E]">
                Month
              </label>
              <select
                id="birth-month"
                value={form.birthMonth}
                onChange={(e) => handleMonthChange(Number(e.target.value))}
                className="mt-1.5 w-full rounded-md border border-[#A9B2B1]/60 bg-white px-2.5 py-2.5 text-sm text-[#1D272E] focus:border-[#004165]"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="birth-day" className="block text-xs font-semibold text-[#1D272E]">
                Day
              </label>
              <select
                id="birth-day"
                value={form.birthDay}
                onChange={(e) => setForm((prev) => ({ ...prev, birthDay: Number(e.target.value) }))}
                className="mt-1.5 w-full rounded-md border border-[#A9B2B1]/60 bg-white px-2.5 py-2.5 text-sm text-[#1D272E] tabular-nums focus:border-[#004165]"
              >
                {dayOptions.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="birth-year" className="block text-xs font-semibold text-[#1D272E]">
                Year (opt.)
              </label>
              <input
                id="birth-year"
                type="number"
                min={1900}
                max={YEAR_TARGET}
                value={form.birthYear ?? ''}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    birthYear: e.target.value ? Number(e.target.value) : undefined,
                  }))
                }
                placeholder="YYYY"
                className="mt-1.5 w-full rounded-md border border-[#A9B2B1]/60 bg-white px-2.5 py-2.5 text-sm text-[#1D272E] tabular-nums placeholder:text-[#A9B2B1] focus:border-[#004165]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="member-role" className="block text-xs font-semibold text-[#1D272E]">
              Club Role / Title (Optional)
            </label>
            <input
              id="member-role"
              type="text"
              list="tm-club-roles"
              value={form.role}
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
              placeholder="e.g., VP Education, Toastmaster"
              className="mt-1.5 w-full rounded-md border border-[#A9B2B1]/60 bg-white px-3.5 py-2.5 text-sm text-[#1D272E] placeholder:text-[#A9B2B1] focus:border-[#004165]"
            />
            <datalist id="tm-club-roles">
              {CLUB_ROLE_SUGGESTIONS.map((role) => (
                <option key={role} value={role} />
              ))}
            </datalist>
          </div>

          <div>
            <label htmlFor="goal-title" className="block text-xs font-semibold text-[#1D272E]">
              2027 Goal Title (Optional)
            </label>
            <input
              id="goal-title"
              type="text"
              value={form.goalTitle}
              onChange={(e) => setForm((prev) => ({ ...prev, goalTitle: e.target.value }))}
              placeholder="Enter 2027 goal title"
              className="mt-1.5 w-full rounded-md border border-[#A9B2B1]/60 bg-white px-3.5 py-2.5 text-sm text-[#1D272E] placeholder:text-[#A9B2B1] focus:border-[#004165]"
            />
          </div>

          <div>
            <label htmlFor="goal-quote" className="block text-xs font-semibold text-[#1D272E]">
              2027 Goal Note or Quote
            </label>
            <textarea
              id="goal-quote"
              rows={3}
              value={form.goalQuote}
              onChange={(e) => setForm((prev) => ({ ...prev, goalQuote: e.target.value }))}
              placeholder="A brief reflection or motivation for 2027..."
              className="mt-1.5 w-full resize-y rounded-md border border-[#A9B2B1]/60 bg-white px-3.5 py-2.5 text-sm text-[#1D272E] placeholder:text-[#A9B2B1] focus:border-[#004165]"
            />
          </div>

          <div className="space-y-3 border-t border-[#A9B2B1]/30 pt-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="goal-image-url" className="block text-xs font-semibold text-[#1D272E]">
                Custom Goal Image (Optional)
              </label>
              {form.goalImageUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, goalImageUrl: '' }))}
                  className="cursor-pointer text-xs font-medium text-[#772432] hover:underline"
                >
                  Clear image
                </button>
              )}
            </div>

            <GoalImageFrame
              src={form.goalImageUrl}
              alt="Preview of member goal card"
              memberName={form.name || 'New Member'}
              goalTitle={form.goalTitle || '2027 Speaking Goal'}
              birthMonth={form.birthMonth}
              birthDay={form.birthDay}
              className="aspect-[4/3] w-full rounded-md border border-[#A9B2B1]/40"
            />

            <div className="flex items-center gap-2">
              <input
                ref={imageUploadRef}
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="sr-only"
                aria-label="Upload custom goal image"
              />
              <button
                type="button"
                onClick={() => imageUploadRef.current?.click()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#004165]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#004165] transition-colors hover:bg-[#004165] hover:text-white whitespace-nowrap shrink-0"
              >
                <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Upload Image</span>
              </button>
              <span className="text-xs text-[#526066]">or paste a direct URL below</span>
            </div>

            <input
              id="goal-image-url"
              type="url"
              value={form.goalImageUrl.startsWith('data:') ? '' : form.goalImageUrl}
              onChange={(e) => setForm((prev) => ({ ...prev, goalImageUrl: e.target.value }))}
              placeholder={
                form.goalImageUrl.startsWith('data:')
                  ? 'Uploaded image attached (paste URL to replace)'
                  : 'https://example.com/goal-poster.jpg'
              }
              className="w-full rounded-md border border-[#A9B2B1]/60 bg-white px-3.5 py-2 text-xs text-[#1D272E] placeholder:text-[#A9B2B1] focus:border-[#004165]"
            />
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center rounded-md bg-[#772432] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#5B1A25]"
            >
              {editingMember ? 'Save Changes' : 'Add to 2027 Calendar'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-md border border-[#A9B2B1]/60 bg-white px-4 py-2.5 text-sm font-medium text-[#526066] transition-colors hover:text-[#1D272E]"
            >
              Cancel
            </button>
          </div>
        </form>

        <section
          aria-label="Master birthday list backup"
          className="mt-auto border-t border-[#A9B2B1]/40 bg-white px-6 py-5"
        >
          <h3 className="font-serif text-lg font-semibold text-[#004165]">Officer Data Tools</h3>
          <p className="mt-1 text-xs leading-relaxed text-[#526066]">
            Changes save automatically in this browser. Export JSON to share or back up the master
            club roster.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#004165]/30 bg-white px-3 py-2 text-xs font-semibold text-[#004165] transition-colors hover:bg-[#004165] hover:text-white whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Export Data (JSON)</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="sr-only"
              aria-label="Import members JSON file"
            />
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-md border border-[#A9B2B1]/60 bg-white px-3 py-2 text-xs font-semibold text-[#1D272E] transition-colors hover:border-[#004165] hover:text-[#004165] whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Import Data (JSON)</span>
            </button>
          </div>

          {dataNotice && (
            <p
              role={dataNotice.kind === 'error' ? 'alert' : 'status'}
              className={`mt-3 text-xs font-medium ${
                dataNotice.kind === 'error' ? 'text-[#772432]' : 'text-[#004165]'
              }`}
            >
              {dataNotice.text}
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
