import { useMemo } from 'react';
import { BarChart3, Clock3, Hand, PlusCircle } from 'lucide-react';
import { AppView, BehaviorRecord, PermissionRecord, RegisterData } from '../types';
import { getTodayISO } from '../storage';

interface DashboardViewProps {
  data: RegisterData;
  onNavigate: (view: AppView) => void;
}

type FeedItem =
  | { kind: 'behavior'; id: string; createdAt: string; record: BehaviorRecord }
  | { kind: 'permission'; id: string; createdAt: string; permission: PermissionRecord };

export function DashboardView({ data, onNavigate }: DashboardViewProps) {
  const today = getTodayISO();
  const classMap = useMemo(() => new Map(data.classes.map((c) => [c.id, c.name])), [data.classes]);
  const studentMap = useMemo(() => new Map(data.students.map((s) => [s.id, s.name])), [data.students]);

  const todayStats = useMemo(() => {
    const pos = data.records.filter((r) => r.date === today && r.type === 'positive').length;
    const neg = data.records.filter((r) => r.date === today && r.type === 'negative').length;
    const perm = data.permissions.filter((p) => p.date === today).length;
    return { pos, neg, perm };
  }, [data.records, data.permissions, today]);

  const latestFeed = useMemo<FeedItem[]>(() => {
    const items: FeedItem[] = [
      ...data.records.map((record) => ({
        kind: 'behavior' as const,
        id: record.id,
        createdAt: record.createdAt,
        record,
      })),
      ...data.permissions.map((permission) => ({
        kind: 'permission' as const,
        id: permission.id,
        createdAt: permission.createdAt,
        permission,
      })),
    ];
    return items
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 12);
  }, [data.records, data.permissions]);

  return (
    <div className="space-y-6">
      {/* Today Summary Cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="soft-card rounded-3xl p-4 sm:p-6 bg-gradient-to-b from-white to-[#F2F7F4]">
          <div className="text-xs sm:text-sm font-semibold text-[var(--color-sage-deep)]">
            إيجابي اليوم
          </div>
          <div className="mt-2 font-serif-ar text-3xl sm:text-4xl font-bold text-[var(--color-sage-deep)] tabular-nums">
            {todayStats.pos}
          </div>
        </div>

        <div className="soft-card rounded-3xl p-4 sm:p-6 bg-gradient-to-b from-white to-[#FAF2EF]">
          <div className="text-xs sm:text-sm font-semibold text-[var(--color-peach-deep)]">
            سلبي اليوم
          </div>
          <div className="mt-2 font-serif-ar text-3xl sm:text-4xl font-bold text-[var(--color-peach-deep)] tabular-nums">
            {todayStats.neg}
          </div>
        </div>

        <div className="soft-card rounded-3xl p-4 sm:p-6 bg-gradient-to-b from-white to-[#F5F2F8]">
          <div className="text-xs sm:text-sm font-semibold text-[var(--color-lavender-deep)]">
            الأذونات اليوم
          </div>
          <div className="mt-2 font-serif-ar text-3xl sm:text-4xl font-bold text-[var(--color-lavender-deep)] tabular-nums">
            {todayStats.perm}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('record')}
          className="min-h-[54px] rounded-2xl bg-[var(--color-sage)] px-5 text-sm sm:text-base font-bold text-white shadow-xs hover:bg-[var(--color-sage-hover)] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <Hand className="h-5 w-5" />
          <span>تسجيل سلوك</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('permissions')}
          className="min-h-[54px] rounded-2xl bg-[var(--color-lavender-soft)] border border-[#DDD4EB] px-5 text-sm sm:text-base font-bold text-[var(--color-lavender-deep)] hover:bg-[#EAE3F3] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <PlusCircle className="h-5 w-5" />
          <span>تسجيل استئذان</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="min-h-[54px] rounded-2xl bg-[var(--color-blush-soft)] border border-[#EBD6DA] px-5 text-sm sm:text-base font-bold text-[var(--color-blush-deep)] hover:bg-[#F3E4E7] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
        >
          <BarChart3 className="h-5 w-5" />
          <span>التقارير</span>
        </button>
      </div>

      {/* Latest Entries */}
      <section className="soft-card rounded-3xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-border-soft)] bg-gradient-to-l from-[#FCF8F5] to-white">
          <h2 className="font-serif-ar text-xl font-bold text-[var(--color-gold-deep)]">
            آخر التسجيلات
          </h2>
          <span className="text-xs font-semibold text-[var(--color-ink-muted)] tabular-nums">
            {latestFeed.length}
          </span>
        </div>

        {latestFeed.length === 0 ? (
          <div className="py-12 px-6 text-center text-sm font-medium text-[var(--color-ink-muted)]">
            لا توجد تسجيلات
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border-soft)]">
            {latestFeed.map((item) => {
              if (item.kind === 'behavior') {
                const r = item.record;
                const isPos = r.type === 'positive';
                return (
                  <div
                    key={item.id}
                    className="px-5 py-4 even:bg-[var(--color-surface-cream)]/50 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="font-semibold text-[15px] text-[var(--color-ink)]">
                            {studentMap.get(r.studentId) || '—'}
                          </span>
                          <span className="text-xs text-[var(--color-ink-muted)]">
                            {classMap.get(r.classId) || '—'}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 flex-wrap text-sm">
                          <span
                            className={`font-semibold ${
                              isPos ? 'text-[var(--color-sage-deep)]' : 'text-[var(--color-peach-deep)]'
                            }`}
                          >
                            {isPos ? 'إيجابي' : 'سلبي'}
                          </span>
                          <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                          <span className="text-[var(--color-ink-secondary)]">{r.label}</span>
                          {r.note ? (
                            <>
                              <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                              <span className="text-xs text-[var(--color-ink-muted)]">{r.note}</span>
                            </>
                          ) : null}
                        </div>
                      </div>
                      <div className="shrink-0 flex items-center gap-1 text-xs text-[var(--color-ink-muted)] tabular-nums">
                        <Clock3 className="h-3.5 w-3.5" />
                        <span>{r.date}</span>
                        <span>{r.time}</span>
                      </div>
                    </div>
                    {r.audioDataUrl ? (
                      <audio controls src={r.audioDataUrl} className="w-full h-9 max-w-xs" preload="metadata" />
                    ) : null}
                  </div>
                );
              }

              const p = item.permission;
              return (
                <div
                  key={item.id}
                  className="px-5 py-4 even:bg-[var(--color-surface-cream)]/50 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-semibold text-[15px] text-[var(--color-ink)]">
                        {studentMap.get(p.studentId) || '—'}
                      </span>
                      <span className="text-xs text-[var(--color-ink-muted)]">
                        {classMap.get(p.classId) || '—'}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 flex-wrap text-sm">
                      <span className="font-semibold text-[var(--color-lavender-deep)]">
                        {p.type}
                      </span>
                      {p.reason ? (
                        <>
                          <span aria-hidden="true" className="text-[var(--color-ink-muted)]">·</span>
                          <span className="text-[var(--color-ink-secondary)]">{p.reason}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-xs text-[var(--color-ink-muted)] tabular-nums">
                    <Clock3 className="h-3.5 w-3.5" />
                    <span>{p.date}</span>
                    <span>{p.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
