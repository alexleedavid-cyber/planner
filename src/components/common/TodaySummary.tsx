import { useApp } from '../../context/AppContext';
import { getTodayStats, getTodayStr } from '../../utils/helpers';

export function TodaySummary() {
  const { tasks, year, month } = useApp();
  const todayStr = getTodayStr();
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  if (year !== currentYear || month !== currentMonth) {
    return null;
  }

  const { scheduled, dueToday, overdue } = getTodayStats(tasks, todayStr);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-semibold text-slate-700">오늘 해야 할 일</h3>
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary-100 px-2.5 py-1 text-sm font-medium text-primary-700">
            예정 {scheduled}건
          </span>
          <span className="text-xs text-slate-500">오늘 수행 예정</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-medium text-amber-700">
            마감 {dueToday}건
          </span>
          <span className="text-xs text-slate-500">오늘 마감</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-red-100 px-2.5 py-1 text-sm font-medium text-red-700">
            지연 {overdue}건
          </span>
          <span className="text-xs text-slate-500">마감 지난 업무</span>
        </div>
      </div>
    </div>
  );
}
