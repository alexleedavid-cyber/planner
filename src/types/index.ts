// 업무 상태
export type TaskStatus = 'not_started' | 'in_progress' | 'completed' | 'on_hold';

// 업무 중요도
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

// 기본 카테고리 (확장 가능 - 추후 DB/사용자 정의 카테고리 연동)
export const DEFAULT_CATEGORIES = [
  '보고',
  '회의',
  '미팅',
  '기획',
  '운영',
  '협업',
  '분석',
  '제작',
  '기타',
] as const;

export type DefaultCategory = (typeof DEFAULT_CATEGORIES)[number];

export type Category = DefaultCategory | string;

/** 업무 반복 유형 (추가·수정 폼과 동일) */
export type TaskRecurrence = 'none' | 'weekly' | 'monthly';

// 업무 (Task) - year, month는 연/월별 저장·백업용
export interface Task {
  id: string;
  year: number;
  month: number;
  title: string;
  category: Category;
  project: string;
  targetWeek: 1 | 2 | 3 | 4;
  scheduledDate?: string; // YYYY-MM-DD - 실제 수행 예정일
  dueDate: string; // YYYY-MM-DD - 마감일
  priority: TaskPriority;
  estimatedHours: number;
  actualHours?: number;
  status: TaskStatus;
  memo?: string;
  actualStartDate?: string;
  actualEndDate?: string; // 실제 완료일
  carriedOverFrom?: number; // 이전 주차 번호 (반복 이월 분석용)
  /** 한 번에 만든 반복 묶음 식별 (선택) */
  recurrenceGroupId?: string;
  /** 이 업무에 설정된 반복 방식 (표시·수정용) */
  recurrence?: TaskRecurrence;
  /** 매월 반복 시 생성에 쓴 개월 수 (선택) */
  recurrenceMonthlyRepeatMonths?: number;
}

// 주간 기록
export interface WeeklyRecord {
  id: string;
  weekNumber: 1 | 2 | 3 | 4;
  year: number;
  month: number;
  weeklyGoal: string;
  coreTodos: string[];
  completedThisWeek: string[];
  incompleteThisWeek: string[];
  nextWeekPlan: string[];
  issues: string[];
  helpNeeded: string[];
  collaborationRequests: string[];
  carryOverItems: string[];
  meetingSummaryDraft: string;
}

// 월간 계획 (상위 구조)
export interface MonthlyPlan {
  year: number;
  month: number;
  monthlyGoal: string;
  tasks: Task[];
}

// 앱 전체 상태 (추후 DB/상태관리로 확장)
export interface AppState {
  monthlyPlan: MonthlyPlan;
  weeklyRecords: WeeklyRecord[];
  categories: string[]; // 확장 가능 - 사용자 추가 카테고리
}
