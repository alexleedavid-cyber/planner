import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react';
import type { Task, WeeklyRecord } from '../types';
import { DEFAULT_CATEGORIES } from '../types';
import { findWeeklyRecord } from '../utils/helpers';
import {
  generateMeetingSummaryDraft as genMeetingDraft,
  generateWeeklyTodoDraft,
} from '../utils/aiMock';
import {
  type BackupData,
  exportBackup,
  importBackup,
  loadMonthlyGoal,
  loadProjects,
  loadTasksForMonth,
  loadWeeklyRecordsForMonth,
  saveMonthlyGoal,
  saveProjects,
  saveTasksForMonth,
  saveWeeklyRecordsForMonth,
} from '../utils/storage';
import {
  expandRecurrencePlan,
  type RecurrenceMode,
} from '../utils/recurrence';

type AppContextType = {
  year: number;
  month: number;
  setYearMonth: (year: number, month: number) => void;
  monthlyGoal: string;
  setMonthlyGoal: (v: string) => void;
  tasks: Task[];
  setTasks: (t: Task[] | ((prev: Task[]) => Task[])) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  addTask: (
    task: Omit<Task, 'id' | 'year' | 'month'>,
    options?: { recurrence?: RecurrenceMode; monthlyRepeatMonths?: number }
  ) => void;
  deleteTask: (id: string) => void;
  weeklyRecords: WeeklyRecord[];
  updateWeeklyRecord: (
    weekNumber: 1 | 2 | 3 | 4,
    updates: Partial<WeeklyRecord>
  ) => void;
  getOrCreateWeeklyRecord: (weekNumber: 1 | 2 | 3 | 4) => WeeklyRecord;
  categories: string[];
  addCategory: (c: string) => void;
  projects: string[];
  addProject: (name: string) => void;
  removeProject: (name: string) => void;
  generateMeetingSummary: (weekNumber: 1 | 2 | 3 | 4) => string;
  generateWeeklyTodos: (weekNumber: 1 | 2 | 3 | 4) => string[];
  exportBackup: () => BackupData;
  restoreBackup: (data: BackupData) => void;
};

const AppContext = createContext<AppContextType | null>(null);

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth() + 1;

export function AppProvider({ children }: { children: ReactNode }) {
  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);
  const [monthlyGoal, setMonthlyGoal] = useState(() =>
    loadMonthlyGoal(currentYear, currentMonth)
  );
  const [tasks, setTasks] = useState<Task[]>(() =>
    loadTasksForMonth(currentYear, currentMonth)
  );
  const [weeklyRecords, setWeeklyRecords] = useState<WeeklyRecord[]>(() =>
    loadWeeklyRecordsForMonth(currentYear, currentMonth)
  );
  const [categories, setCategories] = useState<string[]>([...DEFAULT_CATEGORIES]);
  const [projects, setProjects] = useState<string[]>(() => loadProjects());

  useEffect(() => {
    saveMonthlyGoal(year, month, monthlyGoal);
  }, [year, month, monthlyGoal]);

  useEffect(() => {
    saveTasksForMonth(year, month, tasks);
  }, [year, month, tasks]);

  useEffect(() => {
    saveWeeklyRecordsForMonth(year, month, weeklyRecords);
  }, [year, month, weeklyRecords]);

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  const setYearMonth = useCallback(
    (y: number, m: number) => {
      if (y === year && m === month) return;
      saveMonthlyGoal(year, month, monthlyGoal);
      saveTasksForMonth(year, month, tasks);
      saveWeeklyRecordsForMonth(year, month, weeklyRecords);
      setYear(y);
      setMonth(m);
      setMonthlyGoal(loadMonthlyGoal(y, m));
      setTasks(loadTasksForMonth(y, m));
      setWeeklyRecords(loadWeeklyRecordsForMonth(y, m));
    },
    [year, month, monthlyGoal, tasks, weeklyRecords]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...updates } : t))
      );
    },
    []
  );

  const addTask = useCallback(
    (
      base: Omit<Task, 'id' | 'year' | 'month'>,
      options?: { recurrence?: RecurrenceMode; monthlyRepeatMonths?: number }
    ) => {
      const recurrence = options?.recurrence ?? 'none';
      const monthlyRepeatMonths = Math.min(
        24,
        Math.max(1, options?.monthlyRepeatMonths ?? 12)
      );
      const anchor = base.scheduledDate || base.dueDate;
      if (recurrence !== 'none' && !anchor) return;

      const instances = expandRecurrencePlan(
        base,
        year,
        month,
        recurrence,
        monthlyRepeatMonths
      );
      const groupId =
        recurrence !== 'none' && instances.length > 1
          ? globalThis.crypto?.randomUUID?.() ?? `rg-${Date.now()}`
          : undefined;

      const byKey = new Map<string, Task[]>();
      const now = Date.now();
      let idx = 0;
      for (const inst of instances) {
        const t: Task = {
          ...base,
          id: `task-${now}-${idx++}-${Math.random().toString(36).slice(2, 9)}`,
          year: inst.year,
          month: inst.month,
          scheduledDate: inst.scheduledDate,
          dueDate: inst.dueDate,
          targetWeek: inst.targetWeek,
          ...(groupId ? { recurrenceGroupId: groupId } : {}),
        };
        const key = `${t.year}-${t.month}`;
        const list = byKey.get(key) ?? [];
        list.push(t);
        byKey.set(key, list);
      }

      for (const [key, newTasks] of byKey) {
        const [y, m] = key.split('-').map(Number);
        const existing = loadTasksForMonth(y, m);
        saveTasksForMonth(y, m, [...existing, ...newTasks]);
      }

      setTasks(loadTasksForMonth(year, month));
    },
    [year, month]
  );

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const getOrCreateWeeklyRecord = useCallback(
    (weekNumber: 1 | 2 | 3 | 4): WeeklyRecord => {
      let rec = findWeeklyRecord(weeklyRecords, year, month, weekNumber);
      if (!rec) {
        rec = {
          id: `wr-${year}-${month}-${weekNumber}-${Date.now()}`,
          weekNumber,
          year,
          month,
          weeklyGoal: '',
          coreTodos: [],
          completedThisWeek: [],
          incompleteThisWeek: [],
          nextWeekPlan: [],
          issues: [],
          helpNeeded: [],
          collaborationRequests: [],
          carryOverItems: [],
          meetingSummaryDraft: '',
        };
        setWeeklyRecords((prev) => [...prev, rec!]);
      }
      return rec;
    },
    [weeklyRecords, year, month]
  );

  const updateWeeklyRecord = useCallback(
    (weekNumber: 1 | 2 | 3 | 4, updates: Partial<WeeklyRecord>) => {
      setWeeklyRecords((prev) => {
        const idx = prev.findIndex(
          (r) =>
            r.year === year && r.month === month && r.weekNumber === weekNumber
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], ...updates };
          return next;
        }
        const newRec: WeeklyRecord = {
          id: `wr-${year}-${month}-${weekNumber}-${Date.now()}`,
          weekNumber,
          year,
          month,
          weeklyGoal: '',
          coreTodos: [],
          completedThisWeek: [],
          incompleteThisWeek: [],
          nextWeekPlan: [],
          issues: [],
          helpNeeded: [],
          collaborationRequests: [],
          carryOverItems: [],
          meetingSummaryDraft: '',
          ...updates,
        };
        return [...prev, newRec];
      });
    },
    [year, month]
  );

  const generateMeetingSummary = useCallback(
    (weekNumber: 1 | 2 | 3 | 4) => {
      const rec = getOrCreateWeeklyRecord(weekNumber);
      return genMeetingDraft(rec, tasks, weekNumber);
    },
    [tasks, getOrCreateWeeklyRecord]
  );

  const generateWeeklyTodos = useCallback(
    (weekNumber: 1 | 2 | 3 | 4) => {
      return generateWeeklyTodoDraft(tasks, weekNumber);
    },
    [tasks]
  );

  const addCategory = useCallback((c: string) => {
    if (!c.trim()) return;
    setCategories((prev) => (prev.includes(c) ? prev : [...prev, c]));
  }, []);

  const addProject = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setProjects((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
  }, []);

  const removeProject = useCallback((name: string) => {
    setProjects((prev) => prev.filter((p) => p !== name));
  }, []);

  const handleExportBackup = useCallback(() => exportBackup(), []);
  const handleRestoreBackup = useCallback(
    (data: BackupData) => {
      importBackup(data);
      setMonthlyGoal(loadMonthlyGoal(year, month));
      setTasks(loadTasksForMonth(year, month));
      setWeeklyRecords(loadWeeklyRecordsForMonth(year, month));
      setProjects(loadProjects());
    },
    [year, month]
  );

  return (
    <AppContext.Provider
      value={{
        year,
        month,
        setYearMonth,
        monthlyGoal,
        setMonthlyGoal,
        tasks,
        setTasks,
        updateTask,
        addTask,
        deleteTask,
        weeklyRecords,
        updateWeeklyRecord,
        getOrCreateWeeklyRecord,
        categories,
        addCategory,
        projects,
        addProject,
        removeProject,
        generateMeetingSummary,
        generateWeeklyTodos,
        exportBackup: handleExportBackup,
        restoreBackup: handleRestoreBackup,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
