import { useMemo, useState } from 'react';
import {
  FolderPlus,
  Hand,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { BehaviorRecord, SchoolClass, Student } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface ClassesViewProps {
  classes: SchoolClass[];
  students: Student[];
  records: BehaviorRecord[];
  selectedClassId: string | null;
  onSelectClass: (id: string) => void;
  onAddClass: (name: string) => void;
  onRenameClass: (id: string, name: string) => void;
  onDeleteClass: (id: string) => void;
  onAddStudents: (classId: string, names: string[]) => void;
  onRenameStudent: (id: string, name: string) => void;
  onDeleteStudent: (id: string) => void;
  onOpenRecordForStudent: (student: Student) => void;
}

export function ClassesView({
  classes,
  students,
  records,
  selectedClassId,
  onSelectClass,
  onAddClass,
  onRenameClass,
  onDeleteClass,
  onAddStudents,
  onRenameStudent,
  onDeleteStudent,
  onOpenRecordForStudent,
}: ClassesViewProps) {
  const [search, setSearch] = useState('');
  const [classModal, setClassModal] = useState<{ mode: 'add' | 'edit'; id?: string; name: string } | null>(null);
  const [studentModal, setStudentModal] = useState<{ mode: 'add' | 'edit'; id?: string; text: string } | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'class' | 'student'; id: string; name: string } | null>(null);

  const activeClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || classes[0] || null,
    [classes, selectedClassId]
  );

  const statsByStudent = useMemo(() => {
    const map = new Map<string, { pos: number; neg: number }>();
    for (const r of records) {
      const prev = map.get(r.studentId) || { pos: 0, neg: 0 };
      if (r.type === 'positive') prev.pos += 1;
      else prev.neg += 1;
      map.set(r.studentId, prev);
    }
    return map;
  }, [records]);

  const classStudents = useMemo(() => {
    if (!activeClass) return [];
    const q = search.trim().toLowerCase();
    return students
      .filter((s) => s.classId === activeClass.id)
      .filter((s) => (!q ? true : s.name.toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  }, [students, activeClass, search]);

  const studentCountsByClass = useMemo(() => {
    const map = new Map<string, number>();
    for (const s of students) {
      map.set(s.classId, (map.get(s.classId) || 0) + 1);
    }
    return map;
  }, [students]);

  const handleSaveClass = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classModal) return;
    const trimmed = classModal.name.trim();
    if (!trimmed) return;
    if (classModal.mode === 'add') onAddClass(trimmed);
    else if (classModal.id) onRenameClass(classModal.id, trimmed);
    setClassModal(null);
  };

  const handleSaveStudents = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentModal || !activeClass) return;
    if (studentModal.mode === 'add') {
      const names = studentModal.text
        .split(/\r?\n/)
        .map((n) => n.trim())
        .filter(Boolean);
      if (names.length === 0) return;
      onAddStudents(activeClass.id, names);
    } else if (studentModal.id) {
      const trimmed = studentModal.text.trim();
      if (!trimmed) return;
      onRenameStudent(studentModal.id, trimmed);
    }
    setStudentModal(null);
  };

  return (
    <div className="space-y-5">
      {/* Class Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {classes.map((cls) => {
            const active = activeClass?.id === cls.id;
            const count = studentCountsByClass.get(cls.id) || 0;
            return (
              <button
                key={cls.id}
                type="button"
                onClick={() => onSelectClass(cls.id)}
                className={`min-h-[46px] px-4 rounded-2xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                  active
                    ? 'bg-[var(--color-blush-soft)] border border-[var(--color-blush)] text-[var(--color-blush-deep)]'
                    : 'bg-white text-[var(--color-ink-secondary)] border border-[var(--color-border-hairline)] hover:bg-[var(--color-surface-cream)]'
                }`}
              >
                <span>{cls.name}</span>
                <span className="tabular-nums text-xs opacity-75">{count}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setClassModal({ mode: 'add', name: '' })}
            className="min-h-[46px] px-4 rounded-2xl border border-dashed border-[var(--color-gold)] bg-transparent text-sm font-semibold text-[var(--color-gold-deep)] hover:bg-[var(--color-gold-soft)] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
          >
            <FolderPlus className="h-4 w-4" />
            <span>فصل جديد</span>
          </button>
        </div>

        {activeClass ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setClassModal({ mode: 'edit', id: activeClass.id, name: activeClass.name })}
              aria-label="تعديل الفصل"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border-hairline)] bg-white text-[var(--color-ink-secondary)] hover:bg-[var(--color-surface-cream)]"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDeleteTarget({ kind: 'class', id: activeClass.id, name: activeClass.name })}
              aria-label="حذف الفصل"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border-hairline)] bg-white text-[var(--color-peach-deep)] hover:bg-[var(--color-peach-soft)]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setStudentModal({ mode: 'add', text: '' })}
              className="min-h-[46px] flex-1 sm:flex-none px-4 rounded-2xl bg-[var(--color-sage)] text-sm font-bold text-white hover:bg-[var(--color-sage-hover)] transition-colors whitespace-nowrap inline-flex items-center justify-center gap-1.5"
            >
              <UserPlus className="h-4 w-4" />
              <span>إضافة طلاب</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Empty State */}
      {!activeClass ? (
        <div className="soft-card rounded-3xl py-16 px-6 flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-blush-soft)] text-[var(--color-blush-deep)] mb-4">
            <Users className="h-7 w-7" />
          </div>
          <h2 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">لا توجد فصول</h2>
          <button
            type="button"
            onClick={() => setClassModal({ mode: 'add', name: '' })}
            className="mt-5 min-h-[50px] px-6 rounded-2xl bg-[var(--color-sage)] text-sm font-bold text-white hover:bg-[var(--color-sage-hover)] inline-flex items-center gap-2"
          >
            <FolderPlus className="h-4 w-4" />
            <span>إضافة فصل</span>
          </button>
        </div>
      ) : (
        <>
          {students.some((s) => s.classId === activeClass.id) ? (
            <div className="relative">
              <Search className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-ink-muted)]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="بحث باسم الطالب"
                className="w-full min-h-[48px] rounded-2xl border border-[var(--color-border-hairline)] bg-white pr-11 pl-4 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-gold)] focus:outline-none"
              />
            </div>
          ) : null}

          {classStudents.length === 0 ? (
            <div className="soft-card rounded-3xl py-14 px-6 flex flex-col items-center text-center">
              <h2 className="font-serif-ar text-lg font-bold text-[var(--color-ink)]">
                {search.trim() ? 'لا توجد نتائج' : 'لا يوجد طلاب في هذا الفصل'}
              </h2>
              {!search.trim() ? (
                <button
                  type="button"
                  onClick={() => setStudentModal({ mode: 'add', text: '' })}
                  className="mt-5 min-h-[50px] px-6 rounded-2xl bg-[var(--color-sage)] text-sm font-bold text-white hover:bg-[var(--color-sage-hover)] inline-flex items-center gap-2"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>إضافة طلاب</span>
                </button>
              ) : null}
            </div>
          ) : (
            <div className="soft-card rounded-3xl divide-y divide-[var(--color-border-soft)] overflow-hidden">
              {classStudents.map((student, idx) => {
                const st = statsByStudent.get(student.id) || { pos: 0, neg: 0 };
                return (
                  <div
                    key={student.id}
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5 even:bg-[var(--color-surface-cream)]/45"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenRecordForStudent(student)}
                      className="flex-1 min-w-[180px] flex items-center gap-3 text-right min-h-[48px]"
                    >
                      <span className="w-7 text-xs font-semibold text-[var(--color-gold-deep)] tabular-nums shrink-0 text-center">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-semibold text-[15px] text-[var(--color-ink)] truncate">
                          {student.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs tabular-nums">
                          <span className="text-[var(--color-sage-deep)] font-semibold">إيجابي {st.pos}</span>
                          <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                          <span className="text-[var(--color-peach-deep)] font-semibold">سلبي {st.neg}</span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 mr-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenRecordForStudent(student)}
                        className="min-h-[44px] px-3.5 rounded-xl bg-[var(--color-sage-soft)] text-[var(--color-sage-deep)] text-xs font-bold hover:bg-[#DFECE4] inline-flex items-center gap-1.5 whitespace-nowrap"
                      >
                        <Hand className="h-3.5 w-3.5" />
                        <span>رصد</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setStudentModal({ mode: 'edit', id: student.id, text: student.name })}
                        aria-label={`تعديل ${student.name}`}
                        className="flex h-11 w-10 items-center justify-center rounded-xl text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-cream)]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget({ kind: 'student', id: student.id, name: student.name })}
                        aria-label={`حذف ${student.name}`}
                        className="flex h-11 w-10 items-center justify-center rounded-xl text-[var(--color-ink-muted)] hover:bg-[var(--color-peach-soft)] hover:text-[var(--color-peach-deep)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Class Add/Edit Modal */}
      {classModal ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3F3D]/30 backdrop-blur-[2px] sm:p-4 animate-fade-in no-print"
          onClick={() => setClassModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveClass}
            className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-white border border-[var(--color-border-hairline)] p-6 shadow-xl animate-sheet-up pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">
                {classModal.mode === 'add' ? 'فصل جديد' : 'تعديل اسم الفصل'}
              </h3>
              <button
                type="button"
                onClick={() => setClassModal(null)}
                aria-label="إغلاق"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-cream)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              required
              value={classModal.name}
              onChange={(e) => setClassModal({ ...classModal, name: e.target.value })}
              placeholder="مثال: روضة أ"
              className="w-full min-h-[50px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-4 text-base font-medium text-[var(--color-ink)] focus:border-[var(--color-gold)] focus:outline-none"
            />
            <button
              type="submit"
              className="mt-5 w-full min-h-[52px] rounded-2xl bg-[var(--color-sage)] text-base font-bold text-white hover:bg-[var(--color-sage-hover)]"
            >
              حفظ
            </button>
          </form>
        </div>
      ) : null}

      {/* Student Add (Bulk) / Edit Modal */}
      {studentModal ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#4A3F3D]/30 backdrop-blur-[2px] sm:p-4 animate-fade-in no-print"
          onClick={() => setStudentModal(null)}
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveStudents}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white border border-[var(--color-border-hairline)] p-6 shadow-xl animate-sheet-up pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">
                {studentModal.mode === 'add' ? 'إضافة طلاب' : 'تعديل اسم الطالب'}
              </h3>
              <button
                type="button"
                onClick={() => setStudentModal(null)}
                aria-label="إغلاق"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-cream)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {studentModal.mode === 'add' ? (
              <textarea
                rows={6}
                autoFocus
                required
                value={studentModal.text}
                onChange={(e) => setStudentModal({ ...studentModal, text: e.target.value })}
                placeholder="اسم في كل سطر"
                className="w-full rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] p-3.5 text-base leading-relaxed text-[var(--color-ink)] focus:border-[var(--color-gold)] focus:outline-none resize-none"
              />
            ) : (
              <input
                type="text"
                autoFocus
                required
                value={studentModal.text}
                onChange={(e) => setStudentModal({ ...studentModal, text: e.target.value })}
                placeholder="اسم الطالب"
                className="w-full min-h-[50px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-4 text-base font-medium text-[var(--color-ink)] focus:border-[var(--color-gold)] focus:outline-none"
              />
            )}
            <button
              type="submit"
              className="mt-5 w-full min-h-[52px] rounded-2xl bg-[var(--color-sage)] text-base font-bold text-white hover:bg-[var(--color-sage-hover)]"
            >
              حفظ
            </button>
          </form>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'class' ? 'حذف الفصل؟' : 'حذف الطالب؟'}
        message={deleteTarget?.name}
        confirmLabel="حذف"
        destructive
        onConfirm={() => {
          if (!deleteTarget) return;
          if (deleteTarget.kind === 'class') onDeleteClass(deleteTarget.id);
          else onDeleteStudent(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
