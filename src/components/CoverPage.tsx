import { ArrowLeft, Printer } from 'lucide-react';
import { CoverInfo } from '../types';
import { SEMESTERS } from '../storage';
import { CornerOrnament } from './CornerOrnament';
import { PWAInstallButton } from './PWAInstallButton';

interface CoverPageProps {
  cover: CoverInfo;
  classCount: number;
  studentCount: number;
  recordCount: number;
  permissionCount: number;
  onChangeCover: (patch: Partial<CoverInfo>) => void;
  onEnter: () => void;
}

export function CoverPage({
  cover,
  classCount,
  studentCount,
  recordCount,
  permissionCount,
  onChangeCover,
  onEnter,
}: CoverPageProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col justify-center px-4 py-6 sm:px-8 sm:py-10 pt-safe pb-safe">
      <div className="w-full max-w-2xl mx-auto">
        <div className="report-frame relative overflow-hidden rounded-[28px] bg-[var(--color-surface)] border border-[#DFC9BE] shadow-[0_12px_40px_rgba(115,100,97,0.07)] p-6 sm:p-11">
          {/* Delicate inner gold hairline frame */}
          <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[var(--color-gold)]/30" />

          {/* Ultra-light botanical corner ornaments */}
          <CornerOrnament position="top-right" />
          <CornerOrnament position="top-left" />
          <CornerOrnament position="bottom-right" />
          <CornerOrnament position="bottom-left" />

          <div className="relative z-10">
            {/* Soft Blush & Champagne Header */}
            <div className="rounded-2xl bg-gradient-to-l from-[#F9EFF1] via-[#FBF4F0] to-[#F9F2E6] border border-[#EDDADF] px-5 py-7 sm:py-8 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/85 border border-[var(--color-gold)]/30 shadow-xs">
                <svg
                  className="h-8 w-8 text-[var(--color-blush-deep)]"
                  viewBox="0 0 48 48"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect x="10" y="7" width="28" height="34" rx="4" stroke="currentColor" strokeWidth="2.2" />
                  <line x1="17" y1="7" x2="17" y2="41" stroke="#C4A46A" strokeWidth="2.2" />
                  <path d="M22 18h10M22 24h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.45" />
                  <path d="M22.5 31.5l2.8 2.8 5.2-5.2" stroke="#6B94BA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <h1 className="font-serif-ar text-3xl sm:text-4xl font-bold text-[#7A545C]">
                سجل سلوك إلكتروني
              </h1>
              <div className="mx-auto mt-3 h-px w-24 bg-[var(--color-gold)]/60" />
            </div>

            {/* Editable Fields */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 px-1">
              <CoverField
                id="cover-directorate"
                label="الإدارة"
                value={cover.directorate}
                placeholder="—"
                onChange={(value) => onChangeCover({ directorate: value })}
              />
              <CoverField
                id="cover-school"
                label="المدرسة"
                value={cover.school}
                placeholder="—"
                onChange={(value) => onChangeCover({ school: value })}
              />
              <CoverField
                id="cover-teacher"
                label="المعلم"
                value={cover.teacher}
                placeholder="—"
                onChange={(value) => onChangeCover({ teacher: value })}
              />
              <CoverField
                id="cover-principal"
                label="المدير"
                value={cover.principal}
                placeholder="—"
                onChange={(value) => onChangeCover({ principal: value })}
              />
              <CoverField
                id="cover-year"
                label="العام الدراسي"
                value={cover.academicYear}
                placeholder="1447 / 1448 هـ"
                onChange={(value) => onChangeCover({ academicYear: value })}
              />

              <div className="flex flex-col">
                <label className="text-xs font-semibold text-[var(--color-gold-deep)] mb-1.5">
                  الفصل الدراسي
                </label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[var(--color-surface-cream)] border border-[var(--color-border-soft)]">
                  {SEMESTERS.map((sem) => {
                    const active = cover.semester === sem;
                    return (
                      <button
                        key={sem}
                        type="button"
                        onClick={() => onChangeCover({ semester: sem })}
                        className={`min-h-[42px] rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-[var(--color-blush-deep)] shadow-xs'
                            : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                        }`}
                      >
                        {sem}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Teacher Signature Box */}
            <div className="mt-9 pt-6 border-t border-[var(--color-border-soft)] flex flex-col items-center">
              <div className="w-full max-w-md rounded-2xl border border-[#E5CECA] bg-gradient-to-b from-[#FCF8F5] to-[#FBF3F4]/60 px-6 py-5 text-center print-break-avoid">
                <label
                  htmlFor="cover-signature"
                  className="block text-xs font-semibold text-[var(--color-gold-deep)] tracking-wide"
                >
                  توقيع المعلمة
                </label>
                <input
                  id="cover-signature"
                  type="text"
                  value={cover.signatureName}
                  placeholder="اسم المعلمة"
                  onChange={(e) => onChangeCover({ signatureName: e.target.value })}
                  className="mt-2 w-full bg-transparent text-center font-serif-ar text-2xl sm:text-3xl font-bold text-[#6E5056] placeholder:text-[#6E5056]/40 focus:outline-none"
                />
                <div className="mx-auto mt-5 w-48 border-b border-dashed border-[var(--color-gold)]/55" />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 text-xs sm:text-sm text-[var(--color-ink-muted)] tabular-nums">
                <span>{classCount} فصول</span>
                <span aria-hidden="true">·</span>
                <span>{studentCount} طالب</span>
                <span aria-hidden="true">·</span>
                <span>{recordCount} رصد</span>
                <span aria-hidden="true">·</span>
                <span>{permissionCount} استئذان</span>
              </div>

              <div className="no-print mt-6 w-full flex flex-col gap-3">
                <button
                  type="button"
                  onClick={onEnter}
                  className="w-full min-h-[54px] rounded-2xl bg-[var(--color-sky)] px-6 text-base font-bold text-white shadow-sm hover:bg-[var(--color-sky-hover)] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5"
                >
                  <span>الدخول إلى السجل</span>
                  <ArrowLeft className="h-5 w-5" />
                </button>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-surface)] px-5 text-sm font-semibold text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-cream)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Printer className="h-4 w-4 text-[var(--color-gold-deep)]" />
                    <span>طباعة الغلاف</span>
                  </button>
                  <PWAInstallButton variant="cover" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <footer className="no-print mt-4 text-center text-[11px] leading-relaxed text-[var(--color-ink-muted)]">
          <div>إعداد المطور سليمان محمودي</div>
          <div>Developed by Sulaiman Mahmoudi · sa4081@gmail.com</div>
        </footer>
      </div>
    </div>
  );
}

interface CoverFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}

function CoverField({ id, label, value, placeholder, onChange }: CoverFieldProps) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="text-xs font-semibold text-[var(--color-gold-deep)] mb-1">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[48px] w-full border-b border-[var(--color-border-hairline)] bg-transparent px-1 py-2 text-base font-semibold text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)]/55 focus:border-[var(--color-gold)] focus:outline-none transition-colors"
      />
    </div>
  );
}
