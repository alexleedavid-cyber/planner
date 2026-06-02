import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { MonthSelector } from '../components/common/MonthSelector';
import {
  formatHours,
  getCompletionRate,
  getTimeByCategory,
  getTopTimeConsumingTasks,
  getCarriedOverTasks,
} from '../utils/helpers';
import { generateMonthlyFeedback } from '../utils/aiMock';

const CATEGORY_COLORS: Record<string, string> = {
  보고: 'bg-blue-500',
  회의: 'bg-violet-500',
  미팅: 'bg-indigo-500',
  기획: 'bg-amber-500',
  운영: 'bg-emerald-500',
  협업: 'bg-rose-500',
  분석: 'bg-cyan-500',
  제작: 'bg-orange-500',
  기타: 'bg-slate-400',
};

export function MonthlyReportTab() {
  const { tasks } = useApp();

  const totalHours = useMemo(() => {
    return tasks.reduce((sum, t) => sum + (t.actualHours ?? 0), 0);
  }, [tasks]);

  const totalEstimated = useMemo(() => {
    return tasks.reduce((sum, t) => sum + t.estimatedHours, 0);
  }, [tasks]);

  const completionRate = getCompletionRate(tasks);
  const timeByCategory = getTimeByCategory(tasks);
  const topTasks = getTopTimeConsumingTasks(tasks, 5);
  const carriedOver = getCarriedOverTasks(tasks);
  const maxCategoryHours = Math.max(...Object.values(timeByCategory), 1);
  const feedback = generateMonthlyFeedback(tasks, totalHours, completionRate);

  return (
    <div className="space-y-6">
      <MonthSelector />

      {/* 요약 카드 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-slate-500">총 투입 시간</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{formatHours(totalHours)}h</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-slate-500">완료율</p>
          <p className="mt-1 text-2xl font-bold text-emerald-600">{completionRate}%</p>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
            <div
              className="h-2 rounded-full bg-emerald-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-slate-500">예상 vs 실제</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {formatHours(totalEstimated)}h → {formatHours(totalHours)}h
          </p>
          <p className="text-xs text-slate-500">
            {totalHours - totalEstimated >= 0 ? '+' : ''}
            {formatHours(totalHours - totalEstimated)}h 차이
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-sm font-medium text-slate-500">반복 이월 업무</p>
          <p className="mt-1 text-2xl font-bold text-amber-600">{carriedOver.length}건</p>
        </div>
      </div>

      {/* 카테고리별 시간 */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800">카테고리별 시간 비중</h3>
        <div className="mt-4 space-y-3">
          {Object.entries(timeByCategory).map(([cat, hrs]) => (
            <div key={cat} className="flex items-center gap-3">
              <span className="w-16 text-sm text-slate-600">{cat}</span>
              <div className="flex-1">
                <div className="h-6 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-6 rounded-full ${
                      CATEGORY_COLORS[cat] ?? 'bg-slate-400'
                    }`}
                    style={{ width: `${(hrs / maxCategoryHours) * 100}%` }}
                  />
                </div>
              </div>
              <span className="w-12 text-right text-sm font-medium">{formatHours(hrs)}h</span>
              <span className="w-12 text-right text-xs text-slate-500">
                {totalHours > 0 ? Math.round((hrs / totalHours) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
        {Object.keys(timeByCategory).length === 0 && (
          <p className="mt-4 text-center text-sm text-slate-500">
            시간 기록이 없습니다.
          </p>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* 시간 많이 쓴 업무 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-slate-800">시간 많이 쓴 업무 Top 5</h3>
          <ul className="mt-3 space-y-2">
            {topTasks.map((t, i) => (
              <li key={t.id} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">
                  {i + 1}. {t.title}
                </span>
                <span className="font-medium text-slate-900">{formatHours(t.actualHours ?? 0)}h</span>
              </li>
            ))}
          </ul>
          {topTasks.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">기록 없음</p>
          )}
        </div>

        {/* 반복 이월 업무 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="font-semibold text-slate-800">반복적으로 밀린 업무</h3>
          <ul className="mt-3 space-y-2">
            {carriedOver.map((t) => (
              <li key={t.id} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{t.title}</span>
                <span className="text-amber-600">
                  {t.carriedOverFrom}주차 → {t.targetWeek}주차
                </span>
              </li>
            ))}
          </ul>
          {carriedOver.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">없음</p>
          )}
        </div>
      </div>

      {/* 월간 피드백 */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="font-semibold text-slate-800">월간 피드백</h3>
        <p className="mt-2 text-slate-600">{feedback}</p>
      </div>
    </div>
  );
}
