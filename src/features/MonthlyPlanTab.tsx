import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { MonthSelector } from '../components/common/MonthSelector';
import { ProjectManageModal } from '../components/common/ProjectManageModal';
import { TaskCard } from '../components/monthly/TaskCard';
import { TaskFormModal } from '../components/monthly/TaskFormModal';
import { MonthlyCalendarView } from '../components/monthly/MonthlyCalendarView';
import { DayTaskPanel } from '../components/monthly/DayTaskPanel';
import type { Task, TaskStatus } from '../types';
import { getCompletionRate, STATUS_LABELS } from '../utils/helpers';

type MonthlyViewMode = 'list' | 'calendar';

const LIST_STATUS_FILTERS: { value: 'all' | TaskStatus; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'completed', label: STATUS_LABELS.completed },
  { value: 'in_progress', label: STATUS_LABELS.in_progress },
  { value: 'not_started', label: STATUS_LABELS.not_started },
  { value: 'on_hold', label: STATUS_LABELS.on_hold },
];

export function MonthlyPlanTab() {
  const { year, month, monthlyGoal, setMonthlyGoal, tasks, deleteTask, generateWeeklyTodos } = useApp();
  const [viewMode, setViewMode] = useState<MonthlyViewMode>('calendar');
  const [listStatusFilter, setListStatusFilter] = useState<'all' | TaskStatus>('all');
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isProjectManageOpen, setIsProjectManageOpen] = useState(false);
  const [addWithDate, setAddWithDate] = useState<string | undefined>();
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [aiWeekTarget, setAiWeekTarget] = useState<1 | 2 | 3 | 4>(1);

  const handleSelectCalendarDate = (dateStr: string) => {
    setSelectedCalendarDate((prev) => (prev === dateStr ? null : dateStr));
  };

  const openAddTaskForDate = (dateStr: string) => {
    setAddWithDate(dateStr);
    setEditingTask(null);
    setIsAddOpen(true);
  };

  const completionRate = getCompletionRate(tasks);

  const filteredListTasks = useMemo(() => {
    if (listStatusFilter === 'all') return tasks;
    return tasks.filter((t) => t.status === listStatusFilter);
  }, [tasks, listStatusFilter]);

  const handleGenerateWeeklyTodos = (week: 1 | 2 | 3 | 4) => {
    const todos = generateWeeklyTodos(week);
    alert(`${week}주차 투두 초안:\n${todos.join('\n')}\n\n(규칙 기반 생성 - 추후 AI API 연결)`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <MonthSelector />
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">완료율</span>
          <span className="rounded-full bg-primary-100 px-3 py-1 text-sm font-medium text-primary-700">
            {completionRate}%
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-700">월간 핵심 목표</label>
        <textarea
          value={monthlyGoal}
          onChange={(e) => setMonthlyGoal(e.target.value)}
          rows={2}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          placeholder="이번 달 핵심 목표를 입력하세요"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">업무 리스트</h3>
          <div className="flex rounded-lg border border-slate-200 p-0.5">
            <button
              onClick={() => {
                setViewMode('list');
                setSelectedCalendarDate(null);
              }}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                viewMode === 'list' ? 'bg-primary-100 text-primary-700' : 'text-slate-600'
              }`}
            >
              리스트 보기
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                viewMode === 'calendar' ? 'bg-primary-100 text-primary-700' : 'text-slate-600'
              }`}
            >
              캘린더 보기
            </button>
          </div>
        </div>
        <div className="flex gap-2">
          <select
            value={aiWeekTarget}
            onChange={(e) => setAiWeekTarget(Number(e.target.value) as 1 | 2 | 3 | 4)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            {[1, 2, 3, 4].map((w) => (
              <option key={w} value={w}>{w}주차</option>
            ))}
          </select>
          <button
            onClick={() => handleGenerateWeeklyTodos(aiWeekTarget)}
            className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm hover:bg-slate-200"
            title="규칙 기반 - 추후 AI API"
          >
            주차별 투두 초안 생성
          </button>
          <button
            onClick={() => setIsProjectManageOpen(true)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            프로젝트 관리
          </button>
          <button
            onClick={() => {
              setAddWithDate(undefined);
              setIsAddOpen(true);
            }}
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            + 업무 추가
          </button>
        </div>
      </div>

      {isProjectManageOpen && (
        <ProjectManageModal onClose={() => setIsProjectManageOpen(false)} />
      )}

      {viewMode === 'list' ? (
        <>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <span className="text-sm font-medium text-slate-600">상태 필터</span>
            {LIST_STATUS_FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                onClick={() => setListStatusFilter(value)}
                className={`rounded-full px-3 py-1 text-sm font-medium transition ${
                  listStatusFilter === value
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredListTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={() => setEditingTask(task)}
                onDelete={() => deleteTask(task.id)}
              />
            ))}
          </div>
          {tasks.length === 0 && (
            <p className="text-center text-slate-500">등록된 업무가 없습니다. 업무를 추가해보세요.</p>
          )}
          {tasks.length > 0 && filteredListTasks.length === 0 && (
            <p className="text-center text-slate-500">선택한 상태에 해당하는 업무가 없습니다.</p>
          )}
        </>
      ) : (
        <div
          className={`grid gap-4 transition-[grid-template-columns] duration-300 ease-out ${
            selectedCalendarDate
              ? 'lg:grid-cols-[minmax(0,1fr)_minmax(280px,380px)] lg:items-start'
              : ''
          }`}
        >
          <MonthlyCalendarView
            year={year}
            month={month}
            tasks={tasks}
            selectedDate={selectedCalendarDate}
            onSelectDate={handleSelectCalendarDate}
            onTaskClick={(t) => setEditingTask(t)}
          />
          {selectedCalendarDate && (
            <DayTaskPanel
              dateStr={selectedCalendarDate}
              onTaskClick={(t) => setEditingTask(t)}
              onAddTask={openAddTaskForDate}
              onClose={() => setSelectedCalendarDate(null)}
            />
          )}
        </div>
      )}

      {(editingTask || isAddOpen) && (
        <TaskFormModal
          task={editingTask}
          initialScheduledDate={isAddOpen ? addWithDate : undefined}
          onClose={() => {
            setEditingTask(null);
            setIsAddOpen(false);
            setAddWithDate(undefined);
          }}
        />
      )}
    </div>
  );
}
