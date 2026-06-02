import type { Task, TaskRecurrence } from '../types';

export type RecurrenceMode = TaskRecurrence;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toYMD(y: number, m: number, day: number): string {
  return `${y}-${pad2(m)}-${pad2(day)}`;
}

function getPlannerWeekMonday(year: number, month: number, weekNumber: 1 | 2 | 3 | 4): Date {
  const first = new Date(year, month - 1, 1);
  const dayOfWeek = first.getDay();
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const firstMonday = new Date(year, month - 1, 1 + diffToMon);
  const d = new Date(firstMonday);
  d.setDate(firstMonday.getDate() + (weekNumber - 1) * 7);
  return d;
}

/** 날짜 문자열이 속한 목표 주차(1~4) */
export function dateStrToTargetWeek(
  year: number,
  month: number,
  dateStr: string
): 1 | 2 | 3 | 4 {
  for (let w = 1; w <= 4; w++) {
    const mon = getPlannerWeekMonday(year, month, w as 1 | 2 | 3 | 4);
    const end = new Date(mon);
    end.setDate(mon.getDate() + 6);
    const startStr = toYMD(mon.getFullYear(), mon.getMonth() + 1, mon.getDate());
    const endStr = toYMD(end.getFullYear(), end.getMonth() + 1, end.getDate());
    if (dateStr >= startStr && dateStr <= endStr) {
      return w as 1 | 2 | 3 | 4;
    }
  }
  return 4;
}

function daysBetween(scheduledOrAnchor: string, due: string): number {
  const t1 = new Date(scheduledOrAnchor + 'T12:00:00').getTime();
  const t2 = new Date(due + 'T12:00:00').getTime();
  return Math.round((t2 - t1) / 86400000);
}

export function addDays(iso: string, n: number): string {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return toYMD(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

/** 기준일이 속한 달이면 그날 이후(포함)만, 아니면 해당 달의 동일 요일 전체 */
export function getWeeklyOccurrencesInMonth(
  year: number,
  month: number,
  anchorISO: string
): string[] {
  const anchor = new Date(anchorISO + 'T12:00:00');
  const targetDow = anchor.getDay();
  const lastDay = new Date(year, month, 0).getDate();
  const anchorInMonth =
    anchor.getFullYear() === year && anchor.getMonth() === month - 1;
  const anchorDateStr = anchorISO.slice(0, 10);
  const out: string[] = [];
  for (let d = 1; d <= lastDay; d++) {
    const dt = new Date(year, month - 1, d);
    if (dt.getDay() !== targetDow) continue;
    const s = toYMD(year, month, d);
    if (anchorInMonth && s < anchorDateStr) continue;
    out.push(s);
  }
  return out;
}

/** 같은 일자(없으면 말일)로 이후 monthCount개월 */
export function getMonthlyOccurrenceDates(anchorISO: string, monthCount: number): string[] {
  const [ys, ms, ds] = anchorISO.split('-').map(Number);
  const out: string[] = [];
  for (let i = 0; i < monthCount; i++) {
    const firstOf = new Date(ys, ms - 1 + i, 1);
    const y = firstOf.getFullYear();
    const m = firstOf.getMonth() + 1;
    const lastDay = new Date(y, m, 0).getDate();
    const day = Math.min(ds, lastDay);
    out.push(toYMD(y, m, day));
  }
  return out;
}

export type RecurrenceInstance = {
  year: number;
  month: number;
  scheduledDate?: string;
  dueDate: string;
  targetWeek: 1 | 2 | 3 | 4;
};

export function expandRecurrencePlan(
  base: Omit<Task, 'id' | 'year' | 'month'>,
  viewYear: number,
  viewMonth: number,
  mode: RecurrenceMode,
  monthlyCount: number
): RecurrenceInstance[] {
  const anchor = base.scheduledDate || base.dueDate;
  const offsetDays =
    anchor != null && base.dueDate
      ? daysBetween(base.scheduledDate || base.dueDate, base.dueDate)
      : 0;

  if (mode === 'none' || !anchor) {
    return [
      {
        year: viewYear,
        month: viewMonth,
        scheduledDate: base.scheduledDate,
        dueDate: base.dueDate,
        targetWeek: base.targetWeek,
      },
    ];
  }

  if (mode === 'weekly') {
    const dates = getWeeklyOccurrencesInMonth(viewYear, viewMonth, anchor);
    return dates.map((d) => ({
      year: viewYear,
      month: viewMonth,
      scheduledDate: d,
      dueDate: addDays(d, offsetDays),
      targetWeek: dateStrToTargetWeek(viewYear, viewMonth, d),
    }));
  }

  const dateStrs = getMonthlyOccurrenceDates(anchor, Math.max(1, monthlyCount));
  return dateStrs.map((d) => {
    const y = Number(d.slice(0, 4));
    const m = Number(d.slice(5, 7));
    return {
      year: y,
      month: m,
      scheduledDate: d,
      dueDate: addDays(d, offsetDays),
      targetWeek: dateStrToTargetWeek(y, m, d),
    };
  });
}
