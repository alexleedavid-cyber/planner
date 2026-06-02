/**
 * localStorage 키 구조 (유지보수용 명확 분리)
 * 버전 접두사로 추후 스키마 변경 시 마이그레이션 가능
 */
const PREFIX = 'planner_v1';

export const STORAGE_KEYS = {
  /** 월간 목표: { "year-month": "goal text" } */
  MONTHLY_GOALS: `${PREFIX}_monthlyGoals`,
  /** 업무: { "year-month": Task[] } */
  TASKS: `${PREFIX}_tasks`,
  /** 주간 기록: { "year-month": WeeklyRecord[] } */
  WEEKLY_RECORDS: `${PREFIX}_weeklyRecords`,
  /** 저장된 프로젝트 목록: string[] */
  PROJECTS: `${PREFIX}_projects`,
} as const;

export function getMonthKey(year: number, month: number): string {
  return `${year}-${month}`;
}
