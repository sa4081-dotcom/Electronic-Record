import { useEffect, useMemo, useRef, useState } from 'react';
import { Mic, Square, Trash2, Users } from 'lucide-react';
import { BehaviorPreset, BehaviorType, SchoolClass, Student } from '../types';

interface OneTapRecordViewProps {
  classes: SchoolClass[];
  students: Student[];
  presets: BehaviorPreset[];
  selectedClassId: string | null;
  selectedStudentId: string | null;
  onSelectClass: (id: string) => void;
  onSelectStudent: (id: string) => void;
  onGoToClasses: () => void;
  onInstantRecord: (payload: {
    studentId: string;
    classId: string;
    type: BehaviorType;
    label: string;
    note: string;
    audioDataUrl?: string;
  }) => void;
  onNotify: (msg: string) => void;
}

export function OneTapRecordView({
  classes,
  students,
  presets,
  selectedClassId,
  selectedStudentId,
  onSelectClass,
  onSelectStudent,
  onGoToClasses,
  onInstantRecord,
  onNotify,
}: OneTapRecordViewProps) {
  const [note, setNote] = useState('');
  const [audioDataUrl, setAudioDataUrl] = useState<string | undefined>(undefined);
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const activeClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || classes[0] || null,
    [classes, selectedClassId]
  );

  const classStudents = useMemo(() => {
    if (!activeClass) return [];
    return students
      .filter((s) => s.classId === activeClass.id)
      .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  }, [students, activeClass]);

  const activeStudent = useMemo(
    () => classStudents.find((s) => s.id === selectedStudentId) || classStudents[0] || null,
    [classStudents, selectedStudentId]
  );

  const positivePresets = useMemo(
    () => presets.filter((p) => p.type === 'positive'),
    [presets]
  );
  const negativePresets = useMemo(
    () => presets.filter((p) => p.type === 'negative'),
    [presets]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const toggleRecording = async () => {
    if (isRecording) {
      stopRecording();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      onNotify('التسجيل الصوتي غير مدعوم');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferredTypes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];
      const mimeType = preferredTypes.find((t) => MediaRecorder.isTypeSupported?.(t)) || '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setAudioDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecSeconds(0);
      timerRef.current = window.setInterval(() => {
        setRecSeconds((s) => {
          if (s >= 29) {
            stopRecording();
            return 30;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      onNotify('تعذّر الوصول للميكروفون');
    }
  };

  const handleTap = (preset: BehaviorPreset) => {
    if (!activeClass || !activeStudent) return;
    if (isRecording) stopRecording();

    onInstantRecord({
      studentId: activeStudent.id,
      classId: activeClass.id,
      type: preset.type,
      label: preset.label,
      note: note.trim(),
      audioDataUrl,
    });

    setNote('');
    setAudioDataUrl(undefined);
    setRecSeconds(0);
  };

  if (classes.length === 0) {
    return (
      <div className="soft-card rounded-3xl py-16 px-6 flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-blush-soft)] text-[var(--color-blush-deep)] mb-4">
          <Users className="h-7 w-7" />
        </div>
        <h2 className="font-serif-ar text-xl font-bold text-[var(--color-ink)]">لا توجد فصول</h2>
        <button
          type="button"
          onClick={onGoToClasses}
          className="mt-5 min-h-[50px] px-6 rounded-2xl bg-[var(--color-sage)] text-sm font-bold text-white hover:bg-[var(--color-sage-hover)]"
        >
          إدارة الفصول والطلاب
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Step 1: Select Class */}
      <section className="soft-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[var(--color-gold-deep)] mb-2">
            الفصل
          </label>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {classes.map((cls) => {
              const active = activeClass?.id === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => onSelectClass(cls.id)}
                  className={`min-h-[46px] px-4 rounded-2xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[var(--color-blush-soft)] border border-[var(--color-blush)] text-[var(--color-blush-deep)]'
                      : 'bg-[var(--color-surface-cream)] text-[var(--color-ink-secondary)] hover:bg-[var(--color-beige)]'
                  }`}
                >
                  {cls.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Select Student */}
        <div>
          <label className="block text-xs font-semibold text-[var(--color-gold-deep)] mb-2">
            الطالب
          </label>
          {classStudents.length === 0 ? (
            <button
              type="button"
              onClick={onGoToClasses}
              className="min-h-[48px] px-4 rounded-2xl bg-[var(--color-surface-cream)] text-sm font-semibold text-[var(--color-ink-secondary)]"
            >
              إضافة طلاب
            </button>
          ) : (
            <select
              value={activeStudent?.id || ''}
              onChange={(e) => onSelectStudent(e.target.value)}
              className="w-full min-h-[52px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-4 text-base font-bold text-[var(--color-ink)] focus:border-[var(--color-gold)] focus:outline-none"
            >
              {classStudents.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </section>

      {activeStudent ? (
        <>
          {/* Optional Note + Voice Note */}
          <section className="soft-card rounded-3xl p-4 sm:p-5 space-y-3">
            <div className="flex items-stretch gap-2.5">
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="ملاحظة اختيارية"
                className="flex-1 min-h-[50px] rounded-2xl border border-[var(--color-border-hairline)] bg-[var(--color-canvas)] px-4 text-base text-[var(--color-ink)] placeholder:text-[var(--color-ink-muted)] focus:border-[var(--color-gold)] focus:outline-none"
              />
              <button
                type="button"
                onClick={toggleRecording}
                aria-label={isRecording ? 'إيقاف التسجيل' : 'ملاحظة صوتية'}
                className={`min-h-[50px] min-w-[56px] px-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-1.5 shrink-0 transition-colors ${
                  isRecording
                    ? 'bg-[var(--color-peach)] text-white'
                    : 'bg-[var(--color-lavender-soft)] border border-[#DDD4EB] text-[var(--color-lavender-deep)] hover:bg-[#EAE3F3]'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square className="h-4 w-4 fill-current" />
                    <span className="tabular-nums text-xs">{recSeconds}ث</span>
                  </>
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>
            </div>

            {audioDataUrl ? (
              <div className="flex items-center gap-2 pt-1">
                <audio controls src={audioDataUrl} className="flex-1 h-10" />
                <button
                  type="button"
                  onClick={() => setAudioDataUrl(undefined)}
                  aria-label="حذف التسجيل الصوتي"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-peach-soft)] text-[var(--color-peach-deep)] hover:bg-[#F3DFD7]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : null}
          </section>

          {/* Positive One-Tap Buttons (Calm Sage Green) */}
          <section className="soft-card rounded-3xl p-4 sm:p-5">
            <h2 className="font-serif-ar text-xl font-bold text-[var(--color-sage-deep)] mb-3">
              سلوك إيجابي
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {positivePresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleTap(preset)}
                  className="min-h-[64px] rounded-2xl bg-[var(--color-sage)] px-3 py-3 text-sm sm:text-[15px] font-bold text-white shadow-xs hover:bg-[var(--color-sage-hover)] active:scale-[0.97] transition-all text-center leading-snug"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          {/* Negative One-Tap Buttons (Dusty Rose / Calm Peach) */}
          <section className="soft-card rounded-3xl p-4 sm:p-5">
            <h2 className="font-serif-ar text-xl font-bold text-[var(--color-peach-deep)] mb-3">
              سلوك سلبي
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {negativePresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleTap(preset)}
                  className="min-h-[64px] rounded-2xl bg-[var(--color-peach)] px-3 py-3 text-sm sm:text-[15px] font-bold text-white shadow-xs hover:bg-[var(--color-peach-hover)] active:scale-[0.97] transition-all text-center leading-snug"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
