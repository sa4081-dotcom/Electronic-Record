export type BehaviorType = 'positive' | 'negative';

export type PermissionType = 'إذن خروج' | 'تأخر' | 'استئذان';

export type AppView =
  | 'cover'
  | 'dashboard'
  | 'classes'
  | 'record'
  | 'permissions'
  | 'reports'
  | 'settings';

export interface CoverInfo {
  directorate: string; // الإدارة
  school: string; // المدرسة
  teacher: string; // المعلم
  principal: string; // المدير
  academicYear: string; // العام الدراسي
  semester: string; // الفصل الدراسي
  signatureName: string; // توقيع المعلمة (فارغ افتراضياً)
}

export interface SchoolClass {
  id: string;
  name: string;
  createdAt: string;
}

export interface Student {
  id: string;
  classId: string;
  name: string;
  createdAt: string;
}

export interface BehaviorPreset {
  id: string;
  type: BehaviorType;
  label: string;
}

export interface BehaviorRecord {
  id: string;
  studentId: string;
  classId: string;
  type: BehaviorType;
  label: string;
  note: string;
  audioDataUrl?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  academicYear: string;
  semester: string;
  createdAt: string;
}

export interface PermissionRecord {
  id: string;
  studentId: string;
  classId: string;
  type: PermissionType;
  reason: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  academicYear: string;
  semester: string;
  createdAt: string;
}

export interface RegisterData {
  version: number;
  cover: CoverInfo;
  classes: SchoolClass[];
  students: Student[];
  records: BehaviorRecord[];
  permissions: PermissionRecord[];
  presets: BehaviorPreset[];
}
