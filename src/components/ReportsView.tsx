import { useMemo, useState } from 'react';
import { Copy, FileCode2, FileSpreadsheet, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { BehaviorRecord, PermissionRecord, RegisterData } from '../types';

import { buildReportText, exportCSV, exportStandaloneHTML } from '../exportUtils';
import { CornerOrnament } from './CornerOrnament';
import { ConfirmDialog } from './ConfirmDialog';

interface ReportsViewProps {
  data: RegisterData;
  onDeleteRecord: (id: string) => void;
  onDeletePermission: (id: string) => void;
  onNotify: (msg: string) => void;
}

type KindFilter = 'all' | 'positive' | 'negative' | 'permission';

export function ReportsView({
  data,
  onDeleteRecord,
  onDeletePermission,
  onNotify,
}: ReportsViewProps) {
  const [classFilter, setClassFilter] = useState('all');
  const [studentFilter, setStudentFilter] = useState('all');
  const [dayFilter, setDayFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [semesterFilter, setSemesterFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [deleteTarget, setDeleteTarget] = useState<
    | { kind: 'behavior'; item: BehaviorRecord }
    | { kind: 'permission'; item: PermissionRecord }
    | null
  >(null);

  const classMap = useMemo(() => new Map(data.classes.map((c) => [c.id, c.name])), [data.classes]);
  const studentMap = useMemo(() => new Map(data.students.map((s) => [s.id, s.name])), [data.students]);

  const studentOptions = useMemo(() => {
    const list =
      classFilter === 'all'
        ? data.students
        : data.students.filter((s) => s.classId === classFilter);
    return [...list].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  }, [data.students, classFilter]);

  const yearOptions = useMemo(() => {
    const set = new Set<string>([data.cover.academicYear]);
    data.records.forEach((r) => r.academicYear && set.add(r.academicYear));
    data.permissions.forEach((p) => p.academicYear && set.add(p.academicYear));
    return Array.from(set).filter(Boolean);
  }, [data.records, data.permissions, data.cover.academicYear]);

  const semesterOptions = useMemo(() => {
    const set = new Set<string>(['الأول', 'الثاني', 'الثالث', data.cover.semester]);
    data.records.forEach((r) => r.semester && set.add(r.semester));
    data.permissions.forEach((p) => p.semester && set.add(p.semester));
    return Array.from(set).filter(Boolean);
  }, [data.records, data.permissions, data.cover.semester]);

  const filteredRecords = useMemo(() => {
    if (kindFilter === 'permission') return [];
    return data.records
      .filter((r) => (classFilter === 'all' ? true : r.classId === classFilter))
      .filter((r) => (studentFilter === 'all' ? true : r.studentId === studentFilter))
      .filter((r) => (!dayFilter ? true : r.date === dayFilter))
      .filter((r) => (!monthFilter ? true : r.date.startsWith(monthFilter)))
      .filter((r) => (semesterFilter === 'all' ? true : r.semester === semesterFilter))
      .filter((r) => (yearFilter === 'all' ? true : r.academicYear === yearFilter))
      .filter((r) => (kindFilter === 'all' ? true : r.type === kindFilter))
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }, [data.records, classFilter, studentFilter, dayFilter, monthFilter, semesterFilter, yearFilter, kindFilter]);

  const filteredPermissions = useMemo(() => {
    if (kindFilter === 'positive' || kindFilter === 'negative') return [];
    return data.permissions
      .filter((p) => (classFilter === 'all' ? true : p.classId === classFilter))
      .filter((p) => (studentFilter === 'all' ? true : p.studentId === studentFilter))
      .filter((p) => (!dayFilter ? true : p.date === dayFilter))
      .filter((p) => (!monthFilter ? true : p.date.startsWith(monthFilter)))
      .filter((p) => (semesterFilter === 'all' ? true : p.semester === semesterFilter))
      .filter((p) => (yearFilter === 'all' ? true : p.academicYear === yearFilter))
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }, [data.permissions, classFilter, studentFilter, dayFilter, monthFilter, semesterFilter, yearFilter, kindFilter]);

  const posCount = filteredRecords.filter((r) => r.type === 'positive').length;
  const negCount = filteredRecords.filter((r) => r.type === 'negative').length;
  const permCount = filteredPermissions.length;
  const signatureName = data.cover.signatureName.trim();

  const hasFilters =
    classFilter !== 'all' ||
    studentFilter !== 'all' ||
    Boolean(dayFilter) ||
    Boolean(monthFilter) ||
    semesterFilter !== 'all' ||
    yearFilter !== 'all' ||
    kindFilter !== 'all';

  const resetFilters = () => {
    setClassFilter('all');
    setStudentFilter('all');
    setDayFilter('');
    setMonthFilter('');
    setSemesterFilter('all');
    setYearFilter('all');
    setKindFilter('all');
  };

  const handleCopyText = async () => {
    const summaryParts: string[] = [];
    if (classFilter !== 'all') summaryParts.push(`الفصل: ${classMap.get(classFilter) || ''}`);
    if (studentFilter !== 'all') summaryParts.push(`الطالب: ${studentMap.get(studentFilter) || ''}`);
    if (dayFilter) summaryParts.push(`اليوم: ${dayFilter}`);
    if (monthFilter) summaryParts.push(`الشهر: ${monthFilter}`);
    if (semesterFilter !== 'all') summaryParts.push(`الفصل الدراسي: ${semesterFilter}`);
    if (yearFilter !== 'all') summaryParts.push(`العام الدراسي: ${yearFilter}`);

    const text = buildReportText({
      cover: data.cover,
      classMap,
      studentMap,
      records: filteredRecords,
      permissions: filteredPermissions,
      filterSummary: summaryParts.join(' · '),
    });

    try {
      await navigator.clipboard.writeText(text);
      onNotify('تم نسخ التقرير');
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      onNotify('تم نسخ التقرير');
    }
  };

  const handleExportHtml = () => {
    exportStandaloneHTML({
      cover: data.cover,
      classMap,
      studentMap,
      records: filteredRecords,
      permissions: filteredPermissions,
    });
  };

  return (
    <div className="space-y-5">
      {/* Filters (Hidden on print) */}
      <div className="no-print soft-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              الفصل
            </label>
            <select
              value={classFilter}
              onChange={(e) => {
                setClassFilter(e.target.value);
                setStudentFilter('all');
              }}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              <option value="all">الكل</option>
              {data.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              الطالب
            </label>
            <select
              value={studentFilter}
              onChange={(e) => setStudentFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              <option value="all">الكل</option>
              {studentOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              نوع السلوك
            </label>
            <select
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value as KindFilter)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              <option value="all">الكل</option>
              <option value="positive">إيجابي</option>
              <option value="negative">سلبي</option>
              <option value="permission">استئذان</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              اليوم
            </label>
            <input
              type="date"
              value={dayFilter}
              onChange={(e) => setDayFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-2.5 text-xs font-semibold text-[var(--color-ink)] tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              الشهر
            </label>
            <input
              type="month"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-2.5 text-xs font-semibold text-[var(--color-ink)] tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              الفصل الدراسي
            </label>
            <select
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              <option value="all">الكل</option>
              {semesterOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[var(--color-gold-deep)] mb-1">
              العام الدراسي
            </label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3 text-sm font-semibold text-[var(--color-ink)]"
            >
              <option value="all">الكل</option>
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {hasFilters ? (
            <div className="flex items-end">
              <button
                type="button"
                onClick={resetFilters}
                className="w-full min-h-[44px] rounded-xl bg-[var(--color-surface-cream)] text-sm font-semibold text-[var(--color-ink-secondary)] hover:bg-[var(--color-beige)] inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>الكل</span>
              </button>
            </div>
          ) : null}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[var(--color-border-soft)]">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] px-5 rounded-2xl bg-[var(--color-blush-deep)] text-sm font-bold text-white hover:bg-[#8C5763] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة التقرير</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="min-h-[48px] px-4 rounded-2xl bg-[var(--color-sage-soft)] border border-[#D4E4DA] text-sm font-bold text-[var(--color-sage-deep)] hover:bg-[#E1EFE6] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Copy className="h-4 w-4" />
            <span>نسخ كنص</span>
          </button>

          <button
            type="button"
            onClick={handleExportHtml}
            className="min-h-[48px] px-4 rounded-2xl border border-[var(--color-border-hairline)] bg-white text-sm font-semibold text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-cream)] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <FileCode2 className="h-4 w-4 text-[var(--color-gold-deep)]" />
            <span>تصدير HTML</span>
          </button>

          <button
            type="button"
            onClick={() => exportCSV(data)}
            className="min-h-[48px] px-4 rounded-2xl border border-[var(--color-border-hairline)] bg-white text-sm font-semibold text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-cream)] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4 text-[var(--color-sage-deep)]" />
            <span>CSV / Excel</span>
          </button>
        </div>
      </div>

      {/* Ornate Feminine Printable Report Frame */}
      <article className="report-frame relative overflow-hidden rounded-[28px] bg-white border-[1.5px] border-[#DFC9BE] shadow-[0_10px_36px_rgba(115,100,97,0.06)] p-5 sm:p-9">
        {/* Thin inner champagne gold border */}
        <div className="pointer-events-none absolute inset-2.5 rounded-[20px] border border-[var(--color-gold)]/35" />

        {/* Subtle botanical corner ornaments ONLY in corners */}
        <CornerOrnament position="top-right" />
        <CornerOrnament position="top-left" />
        <CornerOrnament position="bottom-right" />
        <CornerOrnament position="bottom-left" />

        <div className="relative z-10 space-y-6">
          {/* Soft Powder Pink & Champagne Header */}
          <header className="rounded-2xl bg-gradient-to-l from-[#F9EFF1] via-[#FBF4F0] to-[#F9F2E6] border border-[#EDDADF] px-5 py-6 text-center print-break-avoid">
            <h2 className="font-serif-ar text-2xl sm:text-3xl font-bold text-[#7A545C]">
              تقرير سجل السلوك الإلكتروني
            </h2>
            <div className="mx-auto my-3 h-px w-20 bg-[var(--color-gold)]/65" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs sm:text-sm text-[var(--color-ink-secondary)]">
              <div>الإدارة: <strong className="text-[var(--color-ink)]">{data.cover.directorate || '—'}</strong></div>
              <div>المدرسة: <strong className="text-[var(--color-ink)]">{data.cover.school || '—'}</strong></div>
              <div>المعلم: <strong className="text-[var(--color-ink)]">{data.cover.teacher || '—'}</strong></div>
              <div>المدير: <strong className="text-[var(--color-ink)]">{data.cover.principal || '—'}</strong></div>
              <div>العام الدراسي: <strong className="text-[var(--color-ink)]">{data.cover.academicYear || '—'}</strong></div>
              <div>الفصل الدراسي: <strong className="text-[var(--color-ink)]">{data.cover.semester || '—'}</strong></div>
            </div>
          </header>

          {/* Soft Summary Strip */}
          <div className="grid grid-cols-3 gap-3 print-break-avoid">
            <div className="rounded-2xl border border-[#DCE8E0] bg-[var(--color-sage-soft)] p-3.5 text-center">
              <div className="text-xs font-semibold text-[var(--color-sage-deep)]">إيجابي</div>
              <div className="mt-1 font-serif-ar text-2xl sm:text-3xl font-bold text-[var(--color-sage-deep)] tabular-nums">
                {posCount}
              </div>
            </div>
            <div className="rounded-2xl border border-[#EFDCD4] bg-[var(--color-peach-soft)] p-3.5 text-center">
              <div className="text-xs font-semibold text-[var(--color-peach-deep)]">سلبي</div>
              <div className="mt-1 font-serif-ar text-2xl sm:text-3xl font-bold text-[var(--color-peach-deep)] tabular-nums">
                {negCount}
              </div>
            </div>
            <div className="rounded-2xl border border-[#E2DAED] bg-[var(--color-lavender-soft)] p-3.5 text-center">
              <div className="text-xs font-semibold text-[var(--color-lavender-deep)]">استئذان</div>
              <div className="mt-1 font-serif-ar text-2xl sm:text-3xl font-bold text-[var(--color-lavender-deep)] tabular-nums">
                {permCount}
              </div>
            </div>
          </div>

          {/* Behavior Records Table */}
          {kindFilter !== 'permission' ? (
            <section>
              <div className="flex items-center gap-3 mb-3">
                <h3 className="font-serif-ar text-xl font-bold text-[var(--color-gold-deep)] whitespace-nowrap">
                  سجل السلوك
                </h3>
                <div className="h-px flex-1 bg-gradient-to-l from-[#E8DDD4] to-transparent" />
              </div>

              <div className="overflow-x-auto rounded-2xl border border-[#ECE2DA]">
                <table className="w-full text-sm tabular-nums">
                  <thead>
                    <tr className="bg-[var(--color-blush-soft)] text-[#76535B]">
                      <th className="py-3 px-3 text-right font-bold whitespace-nowrap">التاريخ والوقت</th>
                      <th className="py-3 px-3 text-right font-bold whitespace-nowrap">الطالب</th>
                      <th className="py-3 px-3 text-right font-bold whitespace-nowrap">الفصل</th>
                      <th className="py-3 px-3 text-right font-bold whitespace-nowrap">النوع</th>
                      <th className="py-3 px-3 text-right font-bold whitespace-nowrap">السلوك</th>
                      <th className="py-3 px-3 text-right font-bold whitespace-nowrap">ملاحظة</th>
                      <th className="no-print py-3 px-2 w-11" aria-label="إجراءات" />
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-[var(--color-ink-muted)]">
                          لا توجد سجلات
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((r) => (
                        <tr
                          key={r.id}
                          className="border-t border-[#F0E7DF] odd:bg-white even:bg-[#FAF4EE] print-break-avoid"
                        >
                          <td className="py-2.5 px-3 whitespace-nowrap text-[var(--color-ink-secondary)]">
                            <span>{r.date}</span>{' '}
                            <span className="text-xs text-[var(--color-ink-muted)]">{r.time}</span>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-[var(--color-ink)] whitespace-nowrap">
                            {studentMap.get(r.studentId) || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--color-ink-secondary)] whitespace-nowrap">
                            {classMap.get(r.classId) || '—'}
                          </td>
                          <td
                            className={`py-2.5 px-3 font-semibold whitespace-nowrap ${
                              r.type === 'positive'
                                ? 'text-[var(--color-sage-deep)]'
                                : 'text-[var(--color-peach-deep)]'
                            }`}
                          >
                            {r.type === 'positive' ? 'إيجابي' : 'سلبي'}
                          </td>
                          <td className="py-2.5 px-3 text-[var(--color-ink)]">{r.label}</td>
                          <td className="py-2.5 px-3 text-[var(--color-ink-secondary)] text-xs">
                            <div>{r.note || '—'}</div>
                            {r.audioDataUrl ? (
                              <audio
                                controls
                                src={r.audioDataUrl}
                                className="no-print mt-1 h-8 w-44"
                                preload="metadata"
                              />
                            ) : null}
                          </td>
                          <td className="no-print py-2 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ kind: 'behavior', item: r })}
                              aria-label="حذف السجل"
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-peach-soft)] hover:text-[var(--color-peach-deep)]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {/* Permissions Table */}
          {kindFilter === 'all' || kindFilter === 'permission' ? (
            filteredPermissions.length > 0 || kindFilter === 'permission' ? (
              <section>
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="font-serif-ar text-xl font-bold text-[var(--color-gold-deep)] whitespace-nowrap">
                    سجل الاستئذان
                  </h3>
                  <div className="h-px flex-1 bg-gradient-to-l from-[#E8DDD4] to-transparent" />
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#ECE2DA]">
                  <table className="w-full text-sm tabular-nums">
                    <thead>
                      <tr className="bg-[var(--color-lavender-soft)] text-[var(--color-lavender-deep)]">
                        <th className="py-3 px-3 text-right font-bold whitespace-nowrap">التاريخ والوقت</th>
                        <th className="py-3 px-3 text-right font-bold whitespace-nowrap">الطالب</th>
                        <th className="py-3 px-3 text-right font-bold whitespace-nowrap">الفصل</th>
                        <th className="py-3 px-3 text-right font-bold whitespace-nowrap">النوع</th>
                        <th className="py-3 px-3 text-right font-bold whitespace-nowrap">السبب</th>
                        <th className="no-print py-3 px-2 w-11" aria-label="إجراءات" />
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPermissions.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-[var(--color-ink-muted)]">
                            لا توجد أذونات
                          </td>
                        </tr>
                      ) : (
                        filteredPermissions.map((p) => (
                          <tr
                            key={p.id}
                            className="border-t border-[#F0E7DF] odd:bg-white even:bg-[#FAF4EE] print-break-avoid"
                          >
                            <td className="py-2.5 px-3 whitespace-nowrap text-[var(--color-ink-secondary)]">
                              <span>{p.date}</span>{' '}
                              <span className="text-xs text-[var(--color-ink-muted)]">{p.time}</span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[var(--color-ink)] whitespace-nowrap">
                              {studentMap.get(p.studentId) || '—'}
                            </td>
                            <td className="py-2.5 px-3 text-[var(--color-ink-secondary)] whitespace-nowrap">
                              {classMap.get(p.classId) || '—'}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-[var(--color-lavender-deep)] whitespace-nowrap">
                              {p.type}
                            </td>
                            <td className="py-2.5 px-3 text-[var(--color-ink)]">{p.reason || '—'}</td>
                            <td className="no-print py-2 px-2 text-center">
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ kind: 'permission', item: p })}
                                aria-label="حذف الإذن"
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-ink-muted)] hover:bg-[var(--color-peach-soft)] hover:text-[var(--color-peach-deep)]"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ) : null
          ) : null}

          {/* Framed Teacher Signature Box */}
          <footer className="pt-4 print-break-avoid">
            <div className="mx-auto max-w-sm rounded-2xl border border-[#DFC9BE] bg-gradient-to-b from-[#FCF8F5] to-[#FBF3F4]/60 px-6 py-5 text-center">
              <div className="text-xs font-semibold text-[var(--color-gold-deep)]">
                توقيع المعلمة
              </div>
              <div
                className={`mt-1.5 font-serif-ar text-2xl sm:text-3xl font-bold ${
                  signatureName ? 'text-[#6E5056]' : 'text-[#6E5056]/40'
                }`}
              >
                {signatureName || 'اسم المعلمة'}
              </div>
              <div className="mx-auto mt-6 w-40 border-b border-dashed border-[var(--color-gold)]/55" />
            </div>
          </footer>
        </div>
      </article>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'behavior' ? 'حذف السجل؟' : 'حذف الإذن؟'}
        message={
          deleteTarget
            ? deleteTarget.kind === 'behavior'
              ? `${studentMap.get(deleteTarget.item.studentId) || ''} · ${deleteTarget.item.label}`
              : `${studentMap.get(deleteTarget.item.studentId) || ''} · ${deleteTarget.item.type}`
            : ''
        }
        confirmLabel="حذف"
        destructive
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteTarget.kind === 'behavior') onDeleteRecord(deleteTarget.item.id);
          else onDeletePermission(deleteTarget.item.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
