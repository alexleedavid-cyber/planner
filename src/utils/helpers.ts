import type { Task, WeeklyRecord } from '../types';

// 주차에 해당하는 업무 필터
export function getTasksByWeek(tasks: Task[], weekNumber: 1 | 2 | 3 | 4): Task[] {
  return tasks.filter((t) => t.targetWeek === weekNumber);
}

// 날짜(YYYY-MM-DD)에 해당하는 업무 (scheduledDate 우선, 없으면 dueDate로 보조 매칭)
export function getTasksByDate(
  tasks: Task[],
  dateStr: string,
  useDueDateAsFallback = false
): Task[] {
  return tasks.filter((t) => {
    const primary = t.scheduledDate ?? (useDueDateAsFallback ? t.dueDate : null);
    return primary === dateStr;
  });
}

// 특정 주차의 월~금 날짜 배열 (year, month, weekNumber로 계산)
// 주1 = 1일이 포함된 주의 월요일, 주2 = 그 다음주...
export function getWeekDays(year: number, month: number, weekNumber: 1 | 2 | 3 | 4): string[] {
  const first = new Date(year, month - 1, 1);
  const dayOfWeek = first.getDay();
  const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const firstMonday = new Date(year, month - 1, 1 + diffToMon);
  const startDate = new Date(firstMonday);
  startDate.setDate(firstMonday.getDate() + (weekNumber - 1) * 7);
  const days: string[] = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

// 오늘 날짜 YYYY-MM-DD
export function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

// 오늘 요약: 예정/마감/지연
export function getTodayStats(
  tasks: Task[],
  todayStr: string
): { scheduled: number; dueToday: number; overdue: number } {
  const scheduled = tasks.filter(
    (t) => t.status !== 'completed' && t.scheduledDate === todayStr
  ).length;
  const dueToday = tasks.filter(
    (t) => t.status !== 'completed' && t.dueDate === todayStr
  ).length;
  const overdue = tasks.filter(
    (t) => t.status !== 'completed' && t.dueDate < todayStr
  ).length;
  return { scheduled, dueToday, overdue };
}

// 월의 주차 수 계산 (1~4 또는 5)
export function getWeekCount(year: number, month: number): number {
  const lastDay = new Date(year, month, 0).getDate();
  const firstDay = new Date(year, month - 1, 1).getDay();
  const weeks = Math.ceil((lastDay + firstDay) / 7);
  return Math.min(weeks, 5);
}

// 날짜 포맷
export function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

/** 시간(h) 표시용: 소수점 1자리 */
export function formatHours(h: number): string {
  return Number(h.toFixed(1)).toString();
}

// 예상 vs 실제 시간 차이
export function getTimeDiff(estimated: number, actual?: number): {
  diff: number;
  isOver: boolean;
} {
  if (actual === undefined) return { diff: 0, isOver: false };
  const diff = actual - estimated;
  return { diff, isOver: diff > 0 };
}

// 완료율 계산
export function getCompletionRate(tasks: Task[]): number {
  if (tasks.length === 0) return 0;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  return Math.round((completed / tasks.length) * 100);
}

// 카테고리별 시간 합계
export function getTimeByCategory(tasks: Task[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const t of tasks) {
    const hrs = t.actualHours ?? 0;
    map[t.category] = (map[t.category] ?? 0) + hrs;
  }
  return map;
}

// 반복 이월 업무 (carriedOverFrom이 있는 업무)
export function getCarriedOverTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.carriedOverFrom != null);
}

// 실제 시간이 많이 든 업무 순
export function getTopTimeConsumingTasks(tasks: Task[], limit = 5): Task[] {
  return [...tasks]
    .filter((t) => (t.actualHours ?? 0) > 0)
    .sort((a, b) => (b.actualHours ?? 0) - (a.actualHours ?? 0))
    .slice(0, limit);
}

// 주간 기록 찾기 (createOrUpdate 시 사용)
export function findWeeklyRecord(
  records: WeeklyRecord[],
  year: number,
  month: number,
  weekNumber: 1 | 2 | 3 | 4
): WeeklyRecord | undefined {
  return records.find(
    (r) => r.year === year && r.month === month && r.weekNumber === weekNumber
  );
}

// 상태 라벨
export const STATUS_LABELS: Record<string, string> = {
  not_started: '미착수',
  in_progress: '진행중',
  completed: '완료',
  on_hold: '보류',
};

// 우선순위 라벨
export const PRIORITY_LABELS: Record<string, string> = {
  low: '낮음',
  medium: '보통',
  high: '높음',
  critical: '긴급',
};
