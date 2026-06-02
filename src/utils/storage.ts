import type { Task, WeeklyRecord } from '../types';
import { STORAGE_KEYS, getMonthKey } from './storageKeys';

// --- 월간 목표
export function loadMonthlyGoals(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MONTHLY_GOALS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveMonthlyGoal(year: number, month: number, goal: string): void {
  const all = loadMonthlyGoals();
  const key = getMonthKey(year, month);
  if (goal) all[key] = goal;
  else delete all[key];
  localStorage.setItem(STORAGE_KEYS.MONTHLY_GOALS, JSON.stringify(all));
}

export function loadMonthlyGoal(year: number, month: number): string {
  return loadMonthlyGoals()[getMonthKey(year, month)] ?? '';
}

// --- 업무 (연/월별)
export function loadAllTasks(): Record<string, Task[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TASKS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function loadTasksForMonth(year: number, month: number): Task[] {
  const key = getMonthKey(year, month);
  const tasks = loadAllTasks()[key];
  const list = Array.isArray(tasks) ? tasks : [];
  return list.map((t) => ({
    ...t,
    year: t.year ?? year,
    month: t.month ?? month,
  }));
}

export function saveTasksForMonth(year: number, month: number, tasks: Task[]): void {
  const all = loadAllTasks();
  const key = getMonthKey(year, month);
  if (tasks.length) all[key] = tasks;
  else delete all[key];
  localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(all));
}

// --- 주간 기록 (연/월별)
export function loadAllWeeklyRecords(): Record<string, WeeklyRecord[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WEEKLY_RECORDS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function loadWeeklyRecordsForMonth(
  year: number,
  month: number
): WeeklyRecord[] {
  const key = getMonthKey(year, month);
  const records = loadAllWeeklyRecords()[key];
  const list = Array.isArray(records) ? records : [];
  return list.map((r, i) => ({
    ...r,
    id: r.id ?? `wr-${r.year}-${r.month}-${r.weekNumber}-${i}`,
  }));
}

export function saveWeeklyRecordsForMonth(
  year: number,
  month: number,
  records: WeeklyRecord[]
): void {
  const all = loadAllWeeklyRecords();
  const key = getMonthKey(year, month);
  if (records.length) all[key] = records;
  else delete all[key];
  localStorage.setItem(STORAGE_KEYS.WEEKLY_RECORDS, JSON.stringify(all));
}

// --- 저장된 프로젝트 목록
export function loadProjects(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: string[]): void {
  localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
}

// --- 전체 데이터 (백업/복원용)
export interface BackupData {
  monthlyGoals: Record<string, string>;
  tasks: Record<string, Task[]>;
  weeklyRecords: Record<string, WeeklyRecord[]>;
  projects?: string[];
  exportedAt: string;
}

export function exportBackup(): BackupData {
  return {
    monthlyGoals: loadMonthlyGoals(),
    tasks: loadAllTasks(),
    weeklyRecords: loadAllWeeklyRecords(),
    projects: loadProjects(),
    exportedAt: new Date().toISOString(),
  };
}

export function importBackup(data: BackupData): void {
  if (data.monthlyGoals && typeof data.monthlyGoals === 'object')
    localStorage.setItem(
      STORAGE_KEYS.MONTHLY_GOALS,
      JSON.stringify(data.monthlyGoals)
    );
  if (data.tasks && typeof data.tasks === 'object')
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(data.tasks));
  if (data.weeklyRecords && typeof data.weeklyRecords === 'object')
    localStorage.setItem(
      STORAGE_KEYS.WEEKLY_RECORDS,
      JSON.stringify(data.weeklyRecords)
    );
  if (data.projects && Array.isArray(data.projects))
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(data.projects));
}
