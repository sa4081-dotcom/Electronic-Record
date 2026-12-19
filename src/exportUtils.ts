import { BehaviorRecord, PermissionRecord, RegisterData } from './types';
import { getTodayISO } from './storage';

function escapeCSV(val: string | number): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHTML(val: string | number): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ReportExportPayload {
  cover: RegisterData['cover'];
  classMap: Map<string, string>;
  studentMap: Map<string, string>;
  records: BehaviorRecord[];
  permissions: PermissionRecord[];
  filterSummary?: string;
}

export function buildReportText(payload: ReportExportPayload): string {
  const { cover, classMap, studentMap, records, permissions, filterSummary } = payload;
  const posCount = records.filter((r) => r.type === 'positive').length;
  const negCount = records.filter((r) => r.type === 'negative').length;
  const permCount = permissions.length;

  const lines: string[] = [
    '— سجل سلوك إلكتروني —',
    '',
    `الإدارة: ${cover.directorate || '—'}`,
    `المدرسة: ${cover.school || '—'}`,
    `المعلم: ${cover.teacher || '—'}`,
    `المدير: ${cover.principal || '—'}`,
    `العام الدراسي: ${cover.academicYear || '—'}`,
    `الفصل الدراسي: ${cover.semester || '—'}`,
  ];

  if (filterSummary) {
    lines.push(`النطاق: ${filterSummary}`);
  }

  lines.push(
    '',
    `ملخص التقرير:`,
    `إيجابي: ${posCount} | سلبي: ${negCount} | استئذان: ${permCount}`,
    ''
  );

  if (records.length > 0) {
    lines.push('سجل السلوك:');
    records.forEach((r, i) => {
      const kind = r.type === 'positive' ? 'إيجابي' : 'سلبي';
      const student = studentMap.get(r.studentId) || '—';
      const cls = classMap.get(r.classId) || '—';
      const notePart = r.note ? ` — ملاحظة: ${r.note}` : '';
      lines.push(`${i + 1}. ${student} (${cls}) | ${kind}: ${r.label} | ${r.date} ${r.time}${notePart}`);
    });
    lines.push('');
  }

  if (permissions.length > 0) {
    lines.push('سجل الاستئذان:');
    permissions.forEach((p, i) => {
      const student = studentMap.get(p.studentId) || '—';
      const cls = classMap.get(p.classId) || '—';
      const reasonPart = p.reason ? ` — السبب: ${p.reason}` : '';
      lines.push(`${i + 1}. ${student} (${cls}) | ${p.type} | ${p.date} ${p.time}${reasonPart}`);
    });
    lines.push('');
  }

  lines.push(
    `توقيع المعلمة: ${cover.signatureName.trim() || '....................'}`,
    '',
    'إعداد المطور سليمان المحمودي',
    'Developed by Sulaiman Al-Mahmoudi',
    'sa4081@gmail.com'
  );
  return lines.join('\n');
}

export function exportJSON(data: RegisterData) {
  const filename = `سجل-السلوك-${getTodayISO()}.json`;
  triggerDownload(JSON.stringify(data, null, 2), filename, 'application/json;charset=utf-8');
}

export function exportCSV(data: RegisterData) {
  const classMap = new Map(data.classes.map((c) => [c.id, c.name]));
  const studentMap = new Map(data.students.map((s) => [s.id, s.name]));

  const headers = ['الفئة', 'التاريخ', 'الوقت', 'العام الدراسي', 'الفصل الدراسي', 'الفصل', 'الطالب', 'الوصف', 'ملاحظة / سبب'];
  const behaviorRows = data.records.map((r) => [
    escapeCSV(r.type === 'positive' ? 'سلوك إيجابي' : 'سلوك سلبي'),
    escapeCSV(r.date),
    escapeCSV(r.time),
    escapeCSV(r.academicYear),
    escapeCSV(r.semester),
    escapeCSV(classMap.get(r.classId) || ''),
    escapeCSV(studentMap.get(r.studentId) || ''),
    escapeCSV(r.label),
    escapeCSV(r.note),
  ]);
  const permRows = data.permissions.map((p) => [
    escapeCSV(p.type),
    escapeCSV(p.date),
    escapeCSV(p.time),
    escapeCSV(p.academicYear),
    escapeCSV(p.semester),
    escapeCSV(classMap.get(p.classId) || ''),
    escapeCSV(studentMap.get(p.studentId) || ''),
    escapeCSV(p.type),
    escapeCSV(p.reason),
  ]);

  const csv =
    '\uFEFF' +
    [headers.map(escapeCSV).join(','), ...behaviorRows.map((r) => r.join(',')), ...permRows.map((r) => r.join(','))].join(
      '\r\n'
    );
  const filename = `سجل-السلوك-${getTodayISO()}.csv`;
  triggerDownload(csv, filename, 'text/csv;charset=utf-8');
}

export function exportStandaloneHTML(payload: ReportExportPayload) {
  const { cover, classMap, studentMap, records, permissions } = payload;
  const posCount = records.filter((r) => r.type === 'positive').length;
  const negCount = records.filter((r) => r.type === 'negative').length;
  const permCount = permissions.length;

  const cornerSvg = `<svg width="46" height="46" viewBox="0 0 46 46" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4C18 4 30 14 34 28M4 4C4 18 14 30 28 34" stroke="#C4A46A" stroke-width="1" stroke-opacity="0.6"/><path d="M12 12C17 9 22 11 23 16C18 19 13 17 12 12Z" fill="#E4C2C7" fill-opacity="0.55"/><path d="M12 12C9 17 11 22 16 23C19 18 17 13 12 12Z" fill="#E4C2C7" fill-opacity="0.45"/><circle cx="11" cy="11" r="2.2" fill="#C4A46A" fill-opacity="0.7"/></svg>`;

  const behaviorRowsHtml = records
    .map(
      (r) => `
      <tr>
        <td>${escapeHTML(r.date)} <span style="color:#9C8D89;font-size:12px;">${escapeHTML(r.time)}</span></td>
        <td style="font-weight:600;">${escapeHTML(studentMap.get(r.studentId) || '—')}</td>
        <td>${escapeHTML(classMap.get(r.classId) || '—')}</td>
        <td style="font-weight:600;color:${r.type === 'positive' ? '#0F4C8C' : '#9B5F51'};">${
        r.type === 'positive' ? 'إيجابي' : 'سلبي'
      }</td>
        <td>${escapeHTML(r.label)}</td>
        <td>${escapeHTML(r.note || '—')}</td>
      </tr>`
    )
    .join('');

  const permRowsHtml = permissions
    .map(
      (p) => `
      <tr>
        <td>${escapeHTML(p.date)} <span style="color:#9C8D89;font-size:12px;">${escapeHTML(p.time)}</span></td>
        <td style="font-weight:600;">${escapeHTML(studentMap.get(p.studentId) || '—')}</td>
        <td>${escapeHTML(classMap.get(p.classId) || '—')}</td>
        <td style="font-weight:600;color:#6C5D88;">${escapeHTML(p.type)}</td>
        <td>${escapeHTML(p.reason || '—')}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>تقرير سجل السلوك - ${escapeHTML(cover.school || getTodayISO())}</title>
<style>
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { font-family: system-ui, -apple-system, "Segoe UI", Tahoma, Arial, sans-serif; margin: 0; background: #FAF6F1; color: #4A3F3D; line-height: 1.6; }
  .wrap { max-width: 900px; margin: 0 auto; padding: 24px 16px 48px; }
  .print-btn { margin-bottom: 16px; background: #1D6FD1; color: #FFF; border: 0; padding: 12px 24px; border-radius: 12px; font-size: 15px; font-weight: 600; cursor: pointer; }
  .report { position: relative; background: #FFFFFF; border: 1.5px solid #DFC9BE; border-radius: 20px; padding: 30px 26px; overflow: hidden; }
  .inner-frame { position: absolute; inset: 8px; border: 1px solid rgba(196,164,106,0.35); border-radius: 14px; pointer-events: none; }
  .corner { position: absolute; pointer-events: none; opacity: 0.9; }
  .c-tr { top: 8px; right: 8px; transform: scaleX(-1); }
  .c-tl { top: 8px; left: 8px; }
  .c-br { bottom: 8px; right: 8px; transform: scale(-1, -1); }
  .c-bl { bottom: 8px; left: 8px; transform: scaleY(-1); }
  .hero { background: linear-gradient(135deg, #EAF3FF 0%, #F9EFF1 55%, #FAF3E8 100%); border: 1px solid #C8DCF5; border-radius: 14px; padding: 22px 20px; text-align: center; margin-bottom: 22px; }
  .hero h1 { margin: 0; font-size: 26px; color: #0F4C8C; font-family: Georgia, serif; }
  .gold-line { width: 72px; height: 2px; background: linear-gradient(90deg, #5BA8E8, #C4A46A); margin: 12px auto; opacity: 0.85; border-radius: 2px; }
  .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 8px 16px; font-size: 13px; color: #6B5B57; }
  .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 22px; }
  .stat { border-radius: 12px; padding: 12px; text-align: center; border: 1px solid #EAE0D7; }
  .stat strong { display: block; font-size: 22px; margin-top: 2px; }
  h2 { font-family: Georgia, serif; font-size: 18px; color: #0F4C8C; border-bottom: 1.5px solid #5BA8E8; padding-bottom: 6px; margin: 22px 0 12px; }
  table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
  th { background: #F9EFF1; color: #75535B; padding: 10px 8px; text-align: right; border-bottom: 1px solid #E7D4D8; }
  td { padding: 9px 8px; border-bottom: 1px solid #F0E6DD; text-align: right; }
  tbody tr:nth-child(even) { background: #FAF4EE; }
  .sig-box { margin-top: 28px; border: 1px solid #CFE0F5; background: #EAF3FF; border-radius: 14px; padding: 18px 24px; max-width: 340px; text-align: center; }
  .sig-name { font-family: Georgia, serif; font-size: 24px; color: #6B5357; margin-top: 6px; }
  @media print { body { background: #FFF; } .print-btn { display: none; } .wrap { padding: 0; max-width: 100%; } }
</style>
</head>
<body>
<div class="wrap">
  <button class="print-btn" onclick="window.print()">طباعة التقرير</button>
  <div class="report">
    <div class="inner-frame"></div>
    <div class="corner c-tr">${cornerSvg}</div>
    <div class="corner c-tl">${cornerSvg}</div>
    <div class="corner c-br">${cornerSvg}</div>
    <div class="corner c-bl">${cornerSvg}</div>
    <div class="hero">
      <h1>تقرير سجل السلوك الإلكتروني</h1>
      <div class="gold-line"></div>
      <div class="meta">
        <div>الإدارة: <strong>${escapeHTML(cover.directorate || '—')}</strong></div>
        <div>المدرسة: <strong>${escapeHTML(cover.school || '—')}</strong></div>
        <div>المعلم: <strong>${escapeHTML(cover.teacher || '—')}</strong></div>
        <div>المدير: <strong>${escapeHTML(cover.principal || '—')}</strong></div>
        <div>العام الدراسي: <strong>${escapeHTML(cover.academicYear || '—')}</strong></div>
        <div>الفصل الدراسي: <strong>${escapeHTML(cover.semester || '—')}</strong></div>
      </div>
    </div>
    <div class="stats">
      <div class="stat" style="background:#EAF3FF;color:#0F4C8C;border-color:#5BA8E8;">إيجابي<strong>${posCount}</strong></div>
      <div class="stat" style="background:#F9F0EC;color:#9B5F51;">سلبي<strong>${negCount}</strong></div>
      <div class="stat" style="background:#F3EFF7;color:#6C5D88;">استئذان<strong>${permCount}</strong></div>
    </div>
    <h2>سجل السلوك</h2>
    <table>
      <thead><tr><th>التاريخ والوقت</th><th>الطالب</th><th>الفصل</th><th>النوع</th><th>السلوك</th><th>ملاحظة</th></tr></thead>
      <tbody>${behaviorRowsHtml || '<tr><td colspan="6" style="text-align:center;color:#9C8D89;">لا توجد بيانات</td></tr>'}</tbody>
    </table>
    ${
      permissions.length > 0
        ? `<h2>سجل الاستئذان</h2>
    <table>
      <thead><tr><th>التاريخ والوقت</th><th>الطالب</th><th>الفصل</th><th>النوع</th><th>السبب</th></tr></thead>
      <tbody>${permRowsHtml}</tbody>
    </table>`
        : ''
    }
    <div class="sig-box">
      <div style="font-size:13px;color:#8A7773;">توقيع المعلمة:</div>
      <div class="sig-name">${escapeHTML(cover.signatureName.trim() || 'اسم المعلمة')}</div>
    </div>
    <div style="margin-top:24px;padding-top:14px;border-top:1px solid #EFE6DE;text-align:center;font-size:12px;line-height:1.7;color:#4A3F3D;">
      <div style="font-weight:600;">إعداد المطور سليمان المحمودي</div>
      <div>Developed by Sulaiman Al-Mahmoudi</div>
      <div dir="ltr" style="color:#0F4C8C;font-weight:500;">sa4081@gmail.com</div>
    </div>
  </div>
</div>
</body>
</html>`;

  const filename = `تقرير-سجل-السلوك-${getTodayISO()}.html`;
  triggerDownload(html, filename, 'text/html;charset=utf-8');
}
