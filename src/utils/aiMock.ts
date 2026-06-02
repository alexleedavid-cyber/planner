import type { WeeklyRecord, Task } from '../types';
import { getTasksByWeek } from './helpers';

/**
 * AI API Mock - 규칙 기반 자동 생성
 * 추후 OpenAI API 등으로 교체하기 쉽게 분리
 */

// 주간 팀미팅 요약 초안 생성 (규칙 기반)
export function generateMeetingSummaryDraft(
  weeklyRecord: WeeklyRecord,
  tasks: Task[],
  weekNumber: 1 | 2 | 3 | 4
): string {
  const weekTasks = getTasksByWeek(tasks, weekNumber);
  const completedTasks = weekTasks.filter((t) => t.status === 'completed');
  const incompleteTasks = weekTasks.filter(
    (t) => t.status === 'in_progress' || t.status === 'not_started'
  );

  const sections: string[] = [];

  // 이번 주 진척사항
  sections.push('## 이번 주 진척사항');
  if (weeklyRecord.completedThisWeek.length > 0) {
    sections.push(
      weeklyRecord.completedThisWeek.map((c, i) => `${i + 1}. ${c}`).join('\n')
    );
  } else if (completedTasks.length > 0) {
    sections.push(completedTasks.map((t, i) => `${i + 1}. ${t.title}`).join('\n'));
  } else {
    sections.push('- (완료 항목 없음)');
  }

  // 미완료
  sections.push('\n## 미완료/이슈');
  if (weeklyRecord.incompleteThisWeek.length > 0) {
    sections.push(
      weeklyRecord.incompleteThisWeek.map((c, i) => `${i + 1}. ${c}`).join('\n')
    );
  } else if (incompleteTasks.length > 0) {
    sections.push(incompleteTasks.map((t, i) => `${i + 1}. ${t.title}`).join('\n'));
  } else {
    sections.push('- (없음)');
  }

  // 이슈
  if (weeklyRecord.issues.length > 0) {
    sections.push('\n**이슈:**');
    sections.push(weeklyRecord.issues.map((i) => `- ${i}`).join('\n'));
  }

  // 도움 필요
  if (weeklyRecord.helpNeeded.length > 0) {
    sections.push('\n**도움 필요:**');
    sections.push(weeklyRecord.helpNeeded.map((h) => `- ${h}`).join('\n'));
  }

  // 다음 주 계획
  sections.push('\n## 다음 주 계획');
  if (weeklyRecord.nextWeekPlan.length > 0) {
    sections.push(
      weeklyRecord.nextWeekPlan.map((n, i) => `${i + 1}. ${n}`).join('\n')
    );
  } else {
    sections.push('- (계획 없음)');
  }

  return sections.join('\n');
}

// 주차별 투두 초안 생성 (월간 계획 기반)
export function generateWeeklyTodoDraft(
  tasks: Task[],
  weekNumber: 1 | 2 | 3 | 4
): string[] {
  const weekTasks = getTasksByWeek(tasks, weekNumber);
  return weekTasks
    .filter((t) => t.status !== 'completed')
    .map((t) => t.title)
    .slice(0, 10);
}

// 월간 피드백 문장 생성 (규칙 기반)
export function generateMonthlyFeedback(
  _tasks: Task[],
  totalHours: number,
  completionRate: number
): string {
  const lines: string[] = [];
  if (completionRate >= 80) {
    lines.push('목표 대비 높은 완료율을 달성했습니다.');
  } else if (completionRate >= 50) {
    lines.push('일부 업무가 이월되었습니다. 우선순위 조정이 필요할 수 있습니다.');
  } else {
    lines.push('완료율이 낮습니다. 업무량 또는 일정 재검토를 권장합니다.');
  }
  if (totalHours > 0) {
    lines.push(`총 ${totalHours}시간을 투입했습니다.`);
  }
  return lines.join(' ');
}
