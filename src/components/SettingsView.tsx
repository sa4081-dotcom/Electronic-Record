import { useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileCode2,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { CoverInfo, RegisterData } from '../types';
import { validateImportedData } from '../storage';
import { buildReportText, exportCSV, exportJSON, exportStandaloneHTML } from '../exportUtils';
import { ConfirmDialog } from './ConfirmDialog';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  data: RegisterData;
  onChangeCover: (patch: Partial<CoverInfo>) => void;
  onImportData: (imported: RegisterData) => void;
  onResetAll: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsView({
  data,
  onChangeCover,
  onImportData,
  onResetAll,
  onNotify,
}: SettingsViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validated = validateImportedData(parsed);
        if (!validated) {
          onNotify('ملف غير صالح');
          return;
        }
        onImportData(validated);
      } catch {
        onNotify('ملف غير صالح');
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleCopyFullReport = async () => {
    const classMap = new Map(data.classes.map((c) => [c.id, c.name]));
    const studentMap = new Map(data.students.map((s) => [s.id, s.name]));
    const text = buildReportText({
      cover: data.cover,
      classMap,
      studentMap,
      records: data.records,
      permissions: data.permissions,
    });
    try {
      await navigator.clipboard.writeText(text);
      onNotify('تم نسخ التقرير');
    } catch {
      onNotify('تعذّر النسخ');
    }
  };

  const handleExportHtml = () => {
    const classMap = new Map(data.classes.map((c) => [c.id, c.name]));
    const studentMap = new Map(data.students.map((s) => [s.id, s.name]));
    exportStandaloneHTML({
      cover: data.cover,
      classMap,
      studentMap,
      records: data.records,
      permissions: data.permissions,
    });
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Signature Name Setting */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-4">
        <h2 className="font-serif-ar text-xl font-bold text-[var(--color-gold-deep)]">
          توقيع المعلمة
        </h2>

        <div>
          <label
            htmlFor="setting-signature-name"
            className="block text-xs font-semibold text-[var(--color-ink-muted)] mb-1.5"
          >
            اسم التوقيع (يظهر في الغلاف والتقارير)
          </label>
          <input
            id="setting-signature-name"
            type="text"
            value={data.cover.signatureName}
            placeholder="اسم المعلمة"
            onChange={(e) => onChangeCover({ signatureName: e.target.value })}
            className="w-full min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-4 text-base font-bold text-[var(--color-ink)] focus:border-[var(--color-gold)] focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-[#E6CFCB] bg-gradient-to-b from-[#FCF8F5] to-[#FBF3F4]/60 px-5 py-4 text-center">
          <div className="text-[11px] font-semibold text-[var(--color-gold-deep)]">
            توقيع المعلمة
          </div>
          <div
            className={`mt-1 font-serif-ar text-2xl font-bold ${
              data.cover.signatureName.trim() ? 'text-[#6E5056]' : 'text-[#6E5056]/40'
            }`}
          >
            {data.cover.signatureName.trim() || 'اسم المعلمة'}
          </div>
        </div>
      </section>

      {/* Local Backup & Export */}
      <section className="soft-card rounded-3xl p-5 sm:p-6 space-y-3">
        <h2 className="font-serif-ar text-xl font-bold text-[var(--color-gold-deep)] mb-1">
          الحفظ والتصدير
        </h2>

        <button
          type="button"
          onClick={handleCopyFullReport}
          className="flex w-full items-center justify-between min-h-[52px] rounded-2xl bg-[var(--color-blush-soft)] border border-[#EBD6DA] px-4 text-sm font-bold text-[var(--color-blush-deep)] hover:bg-[#F3E4E7] transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <Copy className="h-4 w-4" />
            <span>نسخ التقرير كنص</span>
          </span>
        </button>

        <button
          type="button"
          onClick={handleExportHtml}
          className="flex w-full items-center justify-between min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-white px-4 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-cream)] transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <FileCode2 className="h-4 w-4 text-[var(--color-gold-deep)]" />
            <span>تصدير التقرير (HTML)</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => exportCSV(data)}
          className="flex w-full items-center justify-between min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-white px-4 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-cream)] transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <FileSpreadsheet className="h-4 w-4 text-[var(--color-sage-deep)]" />
            <span>تصدير Excel (CSV)</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => exportJSON(data)}
          className="flex w-full items-center justify-between min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-white px-4 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-cream)] transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <Download className="h-4 w-4 text-[var(--color-lavender-deep)]" />
            <span>حفظ نسخة احتياطية (JSON)</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-full items-center justify-between min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-white px-4 text-sm font-semibold text-[var(--color-ink)] hover:bg-[var(--color-surface-cream)] transition-colors"
        >
          <span className="inline-flex items-center gap-2.5">
            <Upload className="h-4 w-4 text-[var(--color-lavender-deep)]" />
            <span>استعادة نسخة (JSON)</span>
          </span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />

        <PWAInstallButton variant="settings" />
      </section>

      {/* Reset All Data with Explicit Confirmation */}
      <section className="soft-card rounded-3xl p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="flex w-full items-center justify-center gap-2 min-h-[52px] rounded-2xl bg-[var(--color-peach-soft)] border border-[#EFDCD4] text-sm font-bold text-[var(--color-peach-deep)] hover:bg-[#F3E1DA] transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          <span>مسح جميع البيانات</span>
        </button>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="مسح جميع البيانات؟"
        confirmLabel="مسح"
        destructive
        onConfirm={() => {
          onResetAll();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </div>
  );
}
