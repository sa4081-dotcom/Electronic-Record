import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  CalendarClock,
  Hand,
  Home,
  Settings,
  Users,
} from 'lucide-react';
import {
  AppView,
  BehaviorRecord,
  BehaviorType,
  CoverInfo,
  PermissionRecord,
  PermissionType,
  RegisterData,
  Student,
} from './types';
import {
  createEmptyData,
  createId,
  getCurrentTimeHHMM,
  getTodayISO,
  loadRegisterData,
  saveRegisterData,
} from './storage';
import { CoverPage } from './components/CoverPage';
import { DashboardView } from './components/DashboardView';
import { ClassesView } from './components/ClassesView';
import { OneTapRecordView } from './components/OneTapRecordView';
import { PermissionsView } from './components/PermissionsView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { DeveloperFooter } from './components/DeveloperFooter';

interface ToastState {
  message: string;
  undoRecordId?: string;
}

const MOBILE_NAV: { id: AppView; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'الرئيسية', icon: Home },
  { id: 'classes', label: 'الفصول', icon: Users },
  { id: 'record', label: 'رصد', icon: Hand },
  { id: 'permissions', label: 'استئذان', icon: CalendarClock },
  { id: 'reports', label: 'التقارير', icon: BarChart3 },
];

const DESKTOP_NAV: { id: AppView; label: string }[] = [
  { id: 'dashboard', label: 'الرئيسية' },
  { id: 'classes', label: 'الفصول' },
  { id: 'record', label: 'تسجيل سلوك' },
  { id: 'permissions', label: 'الاستئذان' },
  { id: 'reports', label: 'التقارير' },
  { id: 'settings', label: 'الإعدادات' },
];

export default function App() {
  const [data, setData] = useState<RegisterData>(() => loadRegisterData());
  const [view, setView] = useState<AppView>('cover');
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveRegisterData(data);
  }, [data]);

  useEffect(() => {
    if (!selectedClassId && data.classes.length > 0) {
      setSelectedClassId(data.classes[0].id);
    } else if (selectedClassId && !data.classes.some((c) => c.id === selectedClassId)) {
      setSelectedClassId(data.classes[0]?.id || null);
    }
  }, [data.classes, selectedClassId]);

  const showToast = useCallback((message: string, undoRecordId?: string) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ message, undoRecordId });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, undoRecordId ? 4200 : 2400);
  }, []);

  const handleChangeCover = useCallback((patch: Partial<CoverInfo>) => {
    setData((prev) => ({ ...prev, cover: { ...prev.cover, ...patch } }));
  }, []);

  const handleAddClass = useCallback(
    (name: string) => {
      const id = createId('cls');
      setData((prev) => ({
        ...prev,
        classes: [...prev.classes, { id, name, createdAt: new Date().toISOString() }],
      }));
      setSelectedClassId(id);
      showToast('تمت إضافة الفصل');
    },
    [showToast]
  );

  const handleRenameClass = useCallback(
    (id: string, name: string) => {
      setData((prev) => ({
        ...prev,
        classes: prev.classes.map((c) => (c.id === id ? { ...c, name } : c)),
      }));
      showToast('تم التعديل');
    },
    [showToast]
  );

  const handleDeleteClass = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        classes: prev.classes.filter((c) => c.id !== id),
        students: prev.students.filter((s) => s.classId !== id),
        records: prev.records.filter((r) => r.classId !== id),
        permissions: prev.permissions.filter((p) => p.classId !== id),
      }));
      showToast('تم حذف الفصل');
    },
    [showToast]
  );

  const handleAddStudents = useCallback(
    (classId: string, names: string[]) => {
      const now = new Date().toISOString();
      const newStudents: Student[] = names.map((name) => ({
        id: createId('stu'),
        classId,
        name,
        createdAt: now,
      }));
      setData((prev) => ({
        ...prev,
        students: [...prev.students, ...newStudents],
      }));
      showToast(newStudents.length === 1 ? 'تمت إضافة الطالب' : `تمت إضافة ${newStudents.length} طلاب`);
    },
    [showToast]
  );

  const handleRenameStudent = useCallback(
    (id: string, name: string) => {
      setData((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === id ? { ...s, name } : s)),
      }));
      showToast('تم التعديل');
    },
    [showToast]
  );

  const handleDeleteStudent = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        students: prev.students.filter((s) => s.id !== id),
        records: prev.records.filter((r) => r.studentId !== id),
        permissions: prev.permissions.filter((p) => p.studentId !== id),
      }));
      showToast('تم حذف الطالب');
    },
    [showToast]
  );

  const handleOpenRecordForStudent = useCallback((student: Student) => {
    setSelectedClassId(student.classId);
    setSelectedStudentId(student.id);
    setView('record');
  }, []);

  const handleInstantRecord = useCallback(
    (payload: {
      studentId: string;
      classId: string;
      type: BehaviorType;
      label: string;
      note: string;
      audioDataUrl?: string;
    }) => {
      const recordId = createId('rec');
      const newRecord: BehaviorRecord = {
        id: recordId,
        studentId: payload.studentId,
        classId: payload.classId,
        type: payload.type,
        label: payload.label,
        note: payload.note,
        audioDataUrl: payload.audioDataUrl,
        date: getTodayISO(),
        time: getCurrentTimeHHMM(),
        academicYear: data.cover.academicYear,
        semester: data.cover.semester,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        records: [newRecord, ...prev.records],
      }));
      showToast(`تم تسجيل: ${payload.label}`, recordId);
    },
    [data.cover.academicYear, data.cover.semester, showToast]
  );

  const handleUndoRecord = useCallback((recordId: string) => {
    setData((prev) => ({
      ...prev,
      records: prev.records.filter((r) => r.id !== recordId),
    }));
    setToast(null);
  }, []);

  const handleDeleteRecord = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        records: prev.records.filter((r) => r.id !== id),
      }));
      showToast('تم الحذف');
    },
    [showToast]
  );

  const handleAddPermission = useCallback(
    (payload: {
      studentId: string;
      classId: string;
      type: PermissionType;
      reason: string;
      date: string;
      time: string;
    }) => {
      const perm: PermissionRecord = {
        id: createId('perm'),
        studentId: payload.studentId,
        classId: payload.classId,
        type: payload.type,
        reason: payload.reason,
        date: payload.date,
        time: payload.time,
        academicYear: data.cover.academicYear,
        semester: data.cover.semester,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({
        ...prev,
        permissions: [perm, ...prev.permissions],
      }));
      showToast(`تم تسجيل: ${payload.type}`);
    },
    [data.cover.academicYear, data.cover.semester, showToast]
  );

  const handleDeletePermission = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        permissions: prev.permissions.filter((p) => p.id !== id),
      }));
      showToast('تم الحذف');
    },
    [showToast]
  );

  const handleImportData = useCallback(
    (imported: RegisterData) => {
      setData(imported);
      setSelectedClassId(imported.classes[0]?.id || null);
      setSelectedStudentId(null);
      showToast('تمت استعادة البيانات');
    },
    [showToast]
  );

  const handleResetAll = useCallback(() => {
    const fresh = createEmptyData();
    setData(fresh);
    setSelectedClassId(null);
    setSelectedStudentId(null);
    setView('cover');
    showToast('تم المسح');
  }, [showToast]);

  const activeTitle =
    view === 'dashboard'
      ? 'الرئيسية'
      : view === 'classes'
      ? 'الفصول والطلاب'
      : view === 'record'
      ? 'تسجيل السلوك'
      : view === 'permissions'
      ? 'سجل الاستئذان'
      : view === 'reports'
      ? 'التقارير'
      : 'الإعدادات';

  return (
    <div className="min-h-[100dvh] print:min-h-0 bg-[var(--color-canvas)] text-[var(--color-ink)]">
      {view === 'cover' ? (
        <CoverPage
          cover={data.cover}
          classCount={data.classes.length}
          studentCount={data.students.length}
          recordCount={data.records.length}
          permissionCount={data.permissions.length}
          onChangeCover={handleChangeCover}
          onEnter={() => setView('dashboard')}
        />
      ) : (
        <div className="min-h-[100dvh] print:min-h-0 flex flex-col">
          {/* Calm Top Bar */}
          <header className="no-print sticky top-0 z-30 border-b border-[var(--color-border-hairline)] bg-[var(--color-surface)]/95 backdrop-blur-md pt-safe">
            <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-4 md:gap-8 px-4 sm:px-6">
              {/* Zone 1: Wordmark */}
              <button
                type="button"
                onClick={() => setView('cover')}
                className="font-serif-ar text-lg sm:text-xl font-bold text-[#0F4C8C] whitespace-nowrap shrink-0"
              >
                سجل سلوك إلكتروني
              </button>

              {/* Zone 2: Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-5 text-sm font-semibold">
                {DESKTOP_NAV.map((item) => {
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setView(item.id)}
                      className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#5BA8E8] text-[#1D6FD1]'
                          : 'border-transparent text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Zone 3: Cover / Settings quick buttons */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setView('cover')}
                  className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--color-blush-soft)] px-4 text-xs font-bold text-[var(--color-blush-deep)] hover:bg-[#F2DFE3] transition-colors whitespace-nowrap shrink-0"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>الغلاف</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView('cover')}
                  aria-label="الغلاف"
                  className="md:hidden flex h-10 w-10 items-center justify-center rounded-xl text-[var(--color-blush-deep)] bg-[var(--color-blush-soft)]"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('settings')}
                  aria-label="الإعدادات"
                  className={`md:hidden flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                    view === 'settings'
                      ? 'bg-[var(--color-gold-soft)] text-[var(--color-gold-deep)]'
                      : 'text-[var(--color-ink-secondary)] bg-[var(--color-surface-cream)]'
                  }`}
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-24 md:pb-12">
            <h1 className="no-print font-serif-ar text-2xl sm:text-3xl font-bold text-[#0F4C8C] mb-5">
              {activeTitle}
            </h1>

            {view === 'dashboard' ? (
              <DashboardView data={data} onNavigate={setView} />
            ) : null}

            {view === 'classes' ? (
              <ClassesView
                classes={data.classes}
                students={data.students}
                records={data.records}
                selectedClassId={selectedClassId}
                onSelectClass={setSelectedClassId}
                onAddClass={handleAddClass}
                onRenameClass={handleRenameClass}
                onDeleteClass={handleDeleteClass}
                onAddStudents={handleAddStudents}
                onRenameStudent={handleRenameStudent}
                onDeleteStudent={handleDeleteStudent}
                onOpenRecordForStudent={handleOpenRecordForStudent}
              />
            ) : null}

            {view === 'record' ? (
              <OneTapRecordView
                classes={data.classes}
                students={data.students}
                presets={data.presets}
                selectedClassId={selectedClassId}
                selectedStudentId={selectedStudentId}
                onSelectClass={(id) => {
                  setSelectedClassId(id);
                  setSelectedStudentId(null);
                }}
                onSelectStudent={setSelectedStudentId}
                onGoToClasses={() => setView('classes')}
                onInstantRecord={handleInstantRecord}
                onNotify={(msg) => showToast(msg)}
              />
            ) : null}

            {view === 'permissions' ? (
              <PermissionsView
                classes={data.classes}
                students={data.students}
                permissions={data.permissions}
                defaultYear={data.cover.academicYear}
                defaultSemester={data.cover.semester}
                onAddPermission={handleAddPermission}
                onDeletePermission={handleDeletePermission}
                onGoToClasses={() => setView('classes')}
              />
            ) : null}

            {view === 'reports' ? (
              <ReportsView
                data={data}
                onDeleteRecord={handleDeleteRecord}
                onDeletePermission={handleDeletePermission}
                onNotify={(msg) => showToast(msg)}
              />
            ) : null}

            {view === 'settings' ? (
              <SettingsView
                data={data}
                onChangeCover={handleChangeCover}
                onImportData={handleImportData}
                onResetAll={handleResetAll}
                onNotify={(msg) => showToast(msg)}
              />
            ) : null}

            {view !== 'reports' ? (
              <div className="mt-10 pt-5 border-t border-[var(--color-border-soft)]">
                <DeveloperFooter />
              </div>
            ) : null}
          </main>

          {/* Thumb-Zone Mobile Bottom Tab Bar */}
          <nav
            aria-label="التنقل الرئيسي"
            className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--color-border-hairline)] bg-[var(--color-surface)]/95 backdrop-blur-md pb-safe"
          >
            <div className="grid grid-cols-5 h-16 items-center">
              {MOBILE_NAV.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                      active ? 'text-[#1D6FD1]' : 'text-[var(--color-ink-muted)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.3 : 1.8} />
                    <span className="mt-1 text-[11px] font-semibold whitespace-nowrap">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Subtle Toast with Undo */}
      {toast ? (
        <div
          className="no-print fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 rounded-2xl bg-[#5C4946] px-5 py-3 text-sm font-semibold text-white shadow-lg animate-sheet-up whitespace-nowrap"
          role="status"
          aria-live="polite"
        >
          <span>{toast.message}</span>
          {toast.undoRecordId ? (
            <button
              type="button"
              onClick={() => handleUndoRecord(toast.undoRecordId!)}
              className="text-[#F1DEC0] font-bold hover:underline"
            >
              تراجع
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
