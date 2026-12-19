import { useMemo, useState } from 'react';
import { Clock3, Plus, Trash2, Users } from 'lucide-react';
import { PermissionRecord, PermissionType, SchoolClass, Student } from '../types';
import { PERMISSION_TYPES, formatArabicDate, getCurrentTimeHHMM, getTodayISO } from '../storage';
import { ConfirmDialog } from './ConfirmDialog';

interface PermissionsViewProps {
  classes: SchoolClass[];
  students: Student[];
  permissions: PermissionRecord[];
  defaultYear: string;
  defaultSemester: string;
  onAddPermission: (payload: {
    studentId: string;
    classId: string;
    type: PermissionType;
    reason: string;
    date: string;
    time: string;
  }) => void;
  onDeletePermission: (id: string) => void;
  onGoToClasses: () => void;
}

export function PermissionsView({
  classes,
  students,
  permissions,
  defaultYear,
  defaultSemester,
  onAddPermission,
  onDeletePermission,
  onGoToClasses,
}: PermissionsViewProps) {
  const [formClassId, setFormClassId] = useState<string>(classes[0]?.id || '');
  const [formStudentId, setFormStudentId] = useState<string>('');
  const [permType, setPermType] = useState<PermissionType>('استئذان');
  const [reason, setReason] = useState('');
  const [date, setDate] = useState(getTodayISO());

  // Organization filters: Day, Month, Semester, Academic Year
  const [filterDay, setFilterDay] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterSemester, setFilterSemester] = useState('all');
  const [filterYear, setFilterYear] = useState('all');
  const [pendingDelete, setPendingDelete] = useState<PermissionRecord | null>(null);

  const classMap = useMemo(() => new Map(classes.map((c) => [c.id, c.name])), [classes]);
  const studentMap = useMemo(() => new Map(students.map((s) => [s.id, s.name])), [students]);

  const effectiveClassId = classes.some((c) => c.id === formClassId) ? formClassId : classes[0]?.id || '';
  const classStudents = useMemo(
    () =>
      students
        .filter((s) => s.classId === effectiveClassId)
        .sort((a, b) => a.name.localeCompare(b.name, 'ar')),
    [students, effectiveClassId]
  );
  const effectiveStudentId = classStudents.some((s) => s.id === formStudentId)
    ? formStudentId
    : classStudents[0]?.id || '';

  const yearOptions = useMemo(() => {
    const set = new Set<string>([defaultYear]);
    permissions.forEach((p) => {
      if (p.academicYear) set.add(p.academicYear);
    });
    return Array.from(set).filter(Boolean);
  }, [permissions, defaultYear]);

  const semesterOptions = useMemo(() => {
    const set = new Set<string>(['الأول', 'الثاني', 'الثالث', defaultSemester]);
    permissions.forEach((p) => {
      if (p.semester) set.add(p.semester);
    });
    return Array.from(set).filter(Boolean);
  }, [permissions, defaultSemester]);

  const filtered = useMemo(() => {
    return permissions
      .filter((p) => (!filterDay ? true : p.date === filterDay))
      .filter((p) => (!filterMonth ? true : p.date.startsWith(filterMonth)))
      .filter((p) => (filterSemester === 'all' ? true : p.semester === filterSemester))
      .filter((p) => (filterYear === 'all' ? true : p.academicYear === filterYear))
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }, [permissions, filterDay, filterMonth, filterSemester, filterYear]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, PermissionRecord[]>();
    for (const p of filtered) {
      const list = map.get(p.date) || [];
      list.push(p);
      map.set(p.date, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveClassId || !effectiveStudentId) return;
    onAddPermission({
      studentId: effectiveStudentId,
      classId: effectiveClassId,
      type: permType,
      reason: reason.trim(),
      date: date || getTodayISO(),
      time: getCurrentTimeHHMM(),
    });
    setReason('');
  };

  if (classes.length === 0) {
    return (
      <div className="soft-card rounded-3xl py-16 px-6 flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-lavender-soft)] text-[var(--color-lavender-deep)] mb-4">
          <Users className="h-7 w-7" />
        </div>
        <h2 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">لا توجد فصول</h2>
        <button
          type="button"
          onClick={onGoToClasses}
          className="mt-5 min-h-[50px] px-6 rounded-2xl bg-[var(--color-lavender)] text-sm font-bold text-white hover:bg-[var(--color-lavender-hover)]"
        >
          إدارة الفصول والطلاب
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add Permission Form */}
      <form onSubmit={handleSubmit} className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-serif-ar text-xl font-bold text-[var(--color-lavender-deep)]">
          تسجيل استئذان جديد
        </h2>

        <div className="grid grid-cols-3 gap-2">
          {PERMISSION_TYPES.map((t) => {
            const active = permType === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setPermType(t)}
                className={`min-h-[48px] rounded-2xl text-sm font-bold transition-colors ${
                  active
                    ? 'bg-[var(--color-lavender)] text-white shadow-xs'
                    : 'bg-[var(--color-lavender-soft)] text-[var(--color-lavender-deep)] hover:bg-[#E8E0F2]'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[var(--color-gold-deep)] mb-1">
              الفصل
            </label>
            <select
              value={effectiveClassId}
              onChange={(e) => setFormClassId(e.target.value)}
              className="w-full min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3.5 text-sm font-semibold text-[var(--color-ink)] focus:border-[var(--color-lavender)] focus:outline-none"
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--color-gold-deep)] mb-1">
              الطالب
            </label>
            <select
              value={effectiveStudentId}
              onChange={(e) => setFormStudentId(e.target.value)}
              className="w-full min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3.5 text-sm font-semibold text-[var(--color-ink)] focus:border-[var(--color-lavender)] focus:outline-none"
            >
              {classStudents.length === 0 ? (
                <option value="">—</option>
              ) : (
                classStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[var(--color-gold-deep)] mb-1">
              السبب
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="السبب"
              className="w-full min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3.5 text-base text-[var(--color-ink)] focus:border-[var(--color-lavender)] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--color-gold-deep)] mb-1">
              التاريخ
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-3 text-sm font-semibold text-[var(--color-ink)] tabular-nums focus:border-[var(--color-lavender)] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!effectiveStudentId}
          className="w-full min-h-[52px] rounded-2xl bg-[var(--color-lavender)] text-base font-bold text-white hover:bg-[var(--color-lavender-hover)] disabled:opacity-45 inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>حفظ</span>
        </button>
      </form>

      {/* Organization Filters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-[var(--color-ink-muted)] mb-1">اليوم</label>
          <input
            type="date"
            value={filterDay}
            onChange={(e) => setFilterDay(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-white px-2.5 text-xs font-semibold text-[var(--color-ink)] tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--color-ink-muted)] mb-1">الشهر</label>
          <input
            type="month"
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-white px-2.5 text-xs font-semibold text-[var(--color-ink)] tabular-nums"
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-[var(--color-ink-muted)] mb-1">الفصل الدراسي</label>
          <select
            value={filterSemester}
            onChange={(e) => setFilterSemester(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-white px-2.5 text-xs font-semibold text-[var(--color-ink)]"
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
          <label className="block text-[11px] font-semibold text-[var(--color-ink-muted)] mb-1">العام الدراسي</label>
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-[var(--color-border-hairline)] bg-white px-2.5 text-xs font-semibold text-[var(--color-ink)]"
          >
            <option value="all">الكل</option>
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grouped Permissions List */}
      {groupedByDate.length === 0 ? (
        <div className="soft-card rounded-3xl py-12 px-6 text-center text-sm font-medium text-[var(--color-ink-muted)]">
          لا توجد أذونات مسجلة
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, items]) => (
            <div key={dateKey}>
              <div className="flex items-center justify-between px-1 mb-2">
                <h3 className="text-sm font-bold text-[var(--color-gold-deep)]">
                  {formatArabicDate(dateKey)}
                </h3>
                <span className="text-xs font-semibold text-[var(--color-ink-muted)] tabular-nums">
                  {items.length}
                </span>
              </div>
              <div className="soft-card rounded-3xl divide-y divide-[var(--color-border-soft)] overflow-hidden">
                {items.map((perm) => (
                  <div
                    key={perm.id}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5 even:bg-[var(--color-surface-cream)]/45"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-semibold text-[15px] text-[var(--color-ink)]">
                          {studentMap.get(perm.studentId) || '—'}
                        </span>
                        <span className="text-xs text-[var(--color-ink-muted)]">
                          {classMap.get(perm.classId) || '—'}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 flex-wrap text-sm">
                        <span className="font-semibold text-[var(--color-lavender-deep)]">
                          {perm.type}
                        </span>
                        {perm.reason ? (
                          <>
                            <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                            <span className="text-[var(--color-ink-secondary)]">{perm.reason}</span>
                          </>
                        ) : null}
                        <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--color-ink-muted)] tabular-nums">
                          <Clock3 className="h-3 w-3" />
                          {perm.time}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPendingDelete(perm)}
                      aria-label="حذف الإذن"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[var(--color-ink-muted)] hover:bg-[var(--color-peach-soft)] hover:text-[var(--color-peach-deep)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="حذف الإذن؟"
        message={
          pendingDelete ? `${studentMap.get(pendingDelete.studentId) || ''} · ${pendingDelete.type}` : ''
        }
        confirmLabel="حذف"
        destructive
        onConfirm={() => {
          if (pendingDelete) onDeletePermission(pendingDelete.id);
          setPendingDelete(null);
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
