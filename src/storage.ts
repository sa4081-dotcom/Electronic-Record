import { BehaviorPreset, PermissionType, RegisterData } from './types';

export const STORAGE_KEY = 'behavior_register_v2';
const LEGACY_KEY = 'behavior_register_v1';

export const DEFAULT_PRESETS: BehaviorPreset[] = [
  // Positive (Calm sky blue buttons)
  { id: 'p-1', type: 'positive', label: 'مشاركة ممتازة' },
  { id: 'p-2', type: 'positive', label: 'التزام بالتعليمات' },
  { id: 'p-3', type: 'positive', label: 'تعاون مع الزملاء' },
  { id: 'p-4', type: 'positive', label: 'إنجاز الواجب' },
  { id: 'p-5', type: 'positive', label: 'نظافة وترتيب' },
  { id: 'p-6', type: 'positive', label: 'تحسن ملحوظ' },
  // Negative (Dusty rose / calm peach buttons)
  { id: 'n-1', type: 'negative', label: 'تشويش' },
  { id: 'n-2', type: 'negative', label: 'تأخر' },
  { id: 'n-3', type: 'negative', label: 'عدم إحضار الأدوات' },
  { id: 'n-4', type: 'negative', label: 'عدم حل الواجب' },
  { id: 'n-5', type: 'negative', label: 'عدم الانتباه' },
  { id: 'n-6', type: 'negative', label: 'سلوك غير لائق' },
];

export const SEMESTERS = ['الأول', 'الثاني'];
export const PERMISSION_TYPES: PermissionType[] = ['إذن خروج', 'تأخر', 'استئذان'];

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyData(): RegisterData {
  return {
    version: 2,
    cover: {
      directorate: '',
      school: '',
      teacher: '',
      principal: '',
      academicYear: '1447 / 1448 هـ',
      semester: 'الأول',
      signatureName: '',
    },
    classes: [],
    students: [],
    records: [],
    permissions: [],
    presets: DEFAULT_PRESETS,
  };
}

export function loadRegisterData(): RegisterData {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createEmptyData();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem(LEGACY_KEY);
    if (!raw) return createEmptyData();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return createEmptyData();
    }
    const obj = parsed as Partial<RegisterData>;
    const base = createEmptyData();
    const rawCover: Partial<RegisterData['cover']> =
      obj.cover && typeof obj.cover === 'object' && !Array.isArray(obj.cover) ? obj.cover : {};
    const cover = {
      directorate: typeof rawCover.directorate === 'string' ? rawCover.directorate : base.cover.directorate,
      school: typeof rawCover.school === 'string' ? rawCover.school : base.cover.school,
      teacher: typeof rawCover.teacher === 'string' ? rawCover.teacher : base.cover.teacher,
      principal: typeof rawCover.principal === 'string' ? rawCover.principal : base.cover.principal,
      academicYear: typeof rawCover.academicYear === 'string' ? rawCover.academicYear : base.cover.academicYear,
      semester: rawCover.semester === 'الثاني' ? 'الثاني' : 'الأول',
      signatureName:
        typeof rawCover.signatureName === 'string' && rawCover.signatureName.trim() !== 'سليمان علي'
          ? rawCover.signatureName
          : '',
    };

    const classes = Array.isArray(obj.classes)
      ? obj.classes.filter((c) => c && typeof c === 'object' && typeof c.id === 'string' && typeof c.name === 'string')
      : [];

    const students = Array.isArray(obj.students)
      ? obj.students.filter(
          (s) =>
            s &&
            typeof s === 'object' &&
            typeof s.id === 'string' &&
            typeof s.classId === 'string' &&
            typeof s.name === 'string'
        )
      : [];

    const records = Array.isArray(obj.records)
      ? obj.records
          .filter(
            (r) =>
              r &&
              typeof r === 'object' &&
              typeof r.id === 'string' &&
              typeof r.studentId === 'string' &&
              typeof r.classId === 'string'
          )
          .map((r) => ({
            id: r.id,
            studentId: r.studentId,
            classId: r.classId,
            type: r.type === 'negative' ? ('negative' as const) : ('positive' as const),
            label: typeof r.label === 'string' ? r.label : '',
            note: typeof r.note === 'string' ? r.note : '',
            audioDataUrl: typeof r.audioDataUrl === 'string' ? r.audioDataUrl : undefined,
            date: typeof r.date === 'string' && r.date ? r.date : getTodayISO(),
            time: typeof r.time === 'string' && r.time ? r.time : '08:00',
            academicYear: typeof r.academicYear === 'string' && r.academicYear ? r.academicYear : cover.academicYear,
            semester: r.semester === 'الثاني' ? 'الثاني' : 'الأول',
            createdAt: typeof r.createdAt === 'string' && r.createdAt ? r.createdAt : new Date().toISOString(),
          }))
      : [];

    const permissions = Array.isArray(obj.permissions)
      ? obj.permissions
          .filter(
            (p) =>
              p &&
              typeof p === 'object' &&
              typeof p.id === 'string' &&
              typeof p.studentId === 'string' &&
              typeof p.classId === 'string'
          )
          .map((p) => ({
            ...p,
            semester: p.semester === 'الثاني' ? 'الثاني' : 'الأول',
          }))
      : [];

    return {
      version: 2,
      cover,
      classes,
      students,
      records,
      permissions,
      presets: DEFAULT_PRESETS,
    };
  } catch {
    return createEmptyData();
  }
}

export function saveRegisterData(data: RegisterData): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function validateImportedData(raw: unknown): RegisterData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<RegisterData>;
  if (!obj.cover && !obj.classes && !obj.students && !obj.records && !obj.permissions) return null;
  const base = createEmptyData();
  const cover = {
    directorate: typeof obj.cover?.directorate === 'string' ? obj.cover.directorate : base.cover.directorate,
    school: typeof obj.cover?.school === 'string' ? obj.cover.school : base.cover.school,
    teacher: typeof obj.cover?.teacher === 'string' ? obj.cover.teacher : base.cover.teacher,
    principal: typeof obj.cover?.principal === 'string' ? obj.cover.principal : base.cover.principal,
    academicYear: typeof obj.cover?.academicYear === 'string' ? obj.cover.academicYear : base.cover.academicYear,
    semester: obj.cover?.semester === 'الثاني' ? 'الثاني' : 'الأول',
    signatureName:
      typeof obj.cover?.signatureName === 'string' && obj.cover.signatureName.trim() !== 'سليمان علي'
        ? obj.cover.signatureName
        : '',
  };

  return {
    version: 2,
    cover,
    classes: Array.isArray(obj.classes)
      ? obj.classes.filter((c) => c && typeof c.id === 'string' && typeof c.name === 'string')
      : [],
    students: Array.isArray(obj.students)
      ? obj.students.filter(
          (s) => s && typeof s.id === 'string' && typeof s.classId === 'string' && typeof s.name === 'string'
        )
      : [],
    records: Array.isArray(obj.records)
      ? obj.records
          .filter(
            (r) =>
              r &&
              typeof r.id === 'string' &&
              typeof r.studentId === 'string' &&
              typeof r.classId === 'string' &&
              (r.type === 'positive' || r.type === 'negative')
          )
          .map((r) => ({
            ...r,
            note: r.note || '',
            date: r.date || getTodayISO(),
            time: r.time || '08:00',
            academicYear: r.academicYear || cover.academicYear,
            semester: r.semester || cover.semester,
            createdAt: r.createdAt || new Date().toISOString(),
          }))
      : [],
    permissions: Array.isArray(obj.permissions)
      ? obj.permissions.filter(
          (p) =>
            p &&
            typeof p.id === 'string' &&
            typeof p.studentId === 'string' &&
            typeof p.classId === 'string'
        )
      : [],
    presets: DEFAULT_PRESETS,
  };
}

export function formatArabicDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function formatArabicMonth(ym: string): string {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym;
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  try {
    return new Intl.DateTimeFormat('ar-SA', {
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return ym;
  }
}
