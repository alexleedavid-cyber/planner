import { useState, useEffect } from 'react';
import type { Task, TaskStatus, TaskPriority } from '../../types';
import { DEFAULT_CATEGORIES } from '../../types';
import { useApp } from '../../context/AppContext';
import { PRIORITY_LABELS, STATUS_LABELS } from '../../utils/helpers';
import type { RecurrenceMode } from '../../utils/recurrence';

type TaskFormModalProps = {
  task?: Task | null;
  initialScheduledDate?: string;
  /** 주차별 실행에서 추가할 때 선택 중인 주차로 미리 설정 */
  initialTargetWeek?: 1 | 2 | 3 | 4;
  onClose: () => void;
};

const STATUS_OPTIONS: TaskStatus[] = ['not_started', 'in_progress', 'completed', 'on_hold'];
const PRIORITY_OPTIONS: TaskPriority[] = ['low', 'medium', 'high', 'critical'];

type TimeUnit = 'min' | 'hr';

export function TaskFormModal({ task, initialScheduledDate, initialTargetWeek, onClose }: TaskFormModalProps) {
  const { addTask, updateTask, categories, projects, addProject } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(DEFAULT_CATEGORIES[0]);
  const [project, setProject] = useState('');
  const [targetWeek, setTargetWeek] = useState<1 | 2 | 3 | 4>(1);
  const [scheduledDate, setScheduledDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [estimatedValue, setEstimatedValue] = useState<number>(0);
  const [estimatedUnit, setEstimatedUnit] = useState<TimeUnit>('hr');
  const [actualValue, setActualValue] = useState<number | ''>('');
  const [actualUnit, setActualUnit] = useState<TimeUnit>('hr');
  const [status, setStatus] = useState<TaskStatus>('not_started');
  const [memo, setMemo] = useState('');
  const [actualStartDate, setActualStartDate] = useState('');
  const [actualEndDate, setActualEndDate] = useState('');
  const [recurrence, setRecurrence] = useState<RecurrenceMode>('none');
  const [monthlyRepeatMonths, setMonthlyRepeatMonths] = useState(12);
  const [recurrenceError, setRecurrenceError] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setCategory(task.category);
      setProject(task.project);
      setTargetWeek(task.targetWeek);
      setScheduledDate(task.scheduledDate ?? '');
      setDueDate(task.dueDate);
      setPriority(task.priority);
      setEstimatedValue(task.estimatedHours);
      setEstimatedUnit('hr');
      setActualValue(task.actualHours ?? '');
      setActualUnit('hr');
      setStatus(task.status);
      setMemo(task.memo ?? '');
      setActualStartDate(task.actualStartDate ?? '');
      setActualEndDate(task.actualEndDate ?? '');
      setRecurrence(task.recurrence ?? 'none');
      setMonthlyRepeatMonths(task.recurrenceMonthlyRepeatMonths ?? 12);
      setRecurrenceError('');
    } else {
      if (initialScheduledDate) {
        setScheduledDate(initialScheduledDate);
        setDueDate(initialScheduledDate);
      }
      if (initialTargetWeek) setTargetWeek(initialTargetWeek);
      setRecurrence('none');
      setMonthlyRepeatMonths(12);
      setRecurrenceError('');
    }
  }, [task, initialScheduledDate, initialTargetWeek]);

  const toHours = (value: number, unit: TimeUnit) =>
    unit === 'min' ? value / 60 : value;

  const addProjectToList = () => {
    const name = project.trim();
    if (!name) return;
    if (projects.includes(name)) return; // 이미 있으면 무시
    addProject(name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const anchor = scheduledDate || dueDate;
    if (recurrence !== 'none' && !anchor) {
      setRecurrenceError('매주/매월 반복은 실행 예정일 또는 마감일이 필요합니다.');
      return;
    }
    setRecurrenceError('');
    const projectTrimmed = project.trim();
    if (projectTrimmed && !projects.includes(projectTrimmed)) {
      addProject(projectTrimmed);
    }
    const estimatedHours = toHours(Number(estimatedValue) || 0, estimatedUnit);
    const actualHoursVal =
      actualValue === '' ? undefined : toHours(Number(actualValue), actualUnit);
    const payload = {
      title: title.trim(),
      category,
      project: projectTrimmed,
      targetWeek,
      scheduledDate: scheduledDate || undefined,
      dueDate: dueDate || new Date().toISOString().slice(0, 10),
      priority,
      estimatedHours,
      actualHours: actualHoursVal,
      status,
      memo: memo.trim() || undefined,
      actualStartDate: actualStartDate || undefined,
      actualEndDate: actualEndDate || undefined,
      recurrence,
      recurrenceMonthlyRepeatMonths:
        recurrence === 'monthly' ? monthlyRepeatMonths : undefined,
    };
    if (task) {
      updateTask(task.id, payload);
    } else {
      addTask(payload, {
        recurrence,
        monthlyRepeatMonths,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold">{task ? '업무 수정' : '업무 추가'}</h3>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">업무명 *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">카테고리</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              관련 프로젝트
              <span className="ml-1.5 text-xs font-normal text-slate-500">
                (선택 또는 입력 후 ‘목록에 추가’로 저장)
              </span>
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                list="project-list"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
                placeholder="프로젝트 선택 또는 입력"
              />
              <button
                type="button"
                onClick={addProjectToList}
                disabled={!project.trim() || projects.includes(project.trim())}
                className="shrink-0 rounded-lg border border-primary-500 bg-white px-3 py-2 text-sm font-medium text-primary-600 hover:bg-primary-50 disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
              >
                목록에 추가
              </button>
            </div>
            <datalist id="project-list">
              {projects.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </div>
          <div
            id="task-recurrence-section"
            className="rounded-lg border-2 border-primary-200 bg-primary-50/40 p-3 shadow-sm"
          >
            <label className="block text-sm font-semibold text-slate-800">반복 작업</label>
            <p className="mt-1 text-xs text-slate-600">
              매주·매월을 쓰려면 아래 <strong>실행 예정일</strong> 또는 <strong>마감일</strong>을 입력하세요.
            </p>
            <select
              value={recurrence}
              onChange={(e) => {
                setRecurrence(e.target.value as RecurrenceMode);
                setRecurrenceError('');
              }}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
              aria-label="반복 주기"
            >
              <option value="none">반복 없음</option>
              <option value="weekly">매주 (이번 달 같은 요일)</option>
              <option value="monthly">매월 (같은 일자, 여러 달에 추가)</option>
            </select>
            {recurrence === 'monthly' && (
              <div className="mt-2">
                <label className="block text-xs font-medium text-slate-600">
                  반복 개월 수 (1~24)
                </label>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={monthlyRepeatMonths}
                  onChange={(e) =>
                    setMonthlyRepeatMonths(
                      Math.min(24, Math.max(1, Number(e.target.value) || 1))
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 tabular-nums"
                />
              </div>
            )}
            {recurrence === 'weekly' && (
              <p className="mt-2 text-xs text-slate-600">
                실행 예정일 또는 마감일 기준 요일로, 현재 보고 있는 달 안의 같은 요일마다 업무가 추가됩니다.
              </p>
            )}
            {recurrence === 'monthly' && (
              <p className="mt-2 text-xs text-slate-600">
                기준일의 일자를 유지해 각 달에 한 건씩 추가합니다. 31일 등은 짧은 달은 말일로 맞춥니다.
              </p>
            )}
            {recurrenceError && (
              <p className="mt-2 text-sm text-red-600">{recurrenceError}</p>
            )}
            {task && (
              <p className="mt-2 text-xs text-slate-500">
                수정 시에는 이 업무 한 건만 저장됩니다. 다른 달·다른 날에 이미 만든 반복 분할 업무는 그대로 둡니다.
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">목표 주차</label>
              <select
                value={targetWeek}
                onChange={(e) => setTargetWeek(Number(e.target.value) as 1 | 2 | 3 | 4)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {[1, 2, 3, 4].map((w) => (
                  <option key={w} value={w}>{w}주차</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">실행 예정일</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                placeholder="선택"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">마감일</label>
            <input
              type="date"
              value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">중요도</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">상태</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">예상 시간</label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step={estimatedUnit === 'min' ? 5 : 0.5}
                  value={estimatedValue}
                  onChange={(e) => {
                    const v = Number(e.target.value) || 0;
                    setEstimatedValue(v);
                    setActualValue(v);
                  }}
                  className="min-w-[4.5rem] max-w-[6rem] rounded-lg border border-slate-300 px-3 py-2 text-right tabular-nums"
                />
                <select
                  value={estimatedUnit}
                  onChange={(e) => {
                    const u = e.target.value as TimeUnit;
                    setEstimatedUnit(u);
                    setActualUnit(u);
                  }}
                  className="w-[5.5rem] shrink-0 rounded-lg border border-slate-300 px-2 py-2 text-sm"
                >
                  <option value="min">분</option>
                  <option value="hr">시간</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                실제 시간
                <span className="ml-1.5 text-xs font-normal text-slate-500">
                  (예상과 다를 때만 수정)
                </span>
              </label>
              <div className="mt-1 flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  step={actualUnit === 'min' ? 5 : 0.5}
                  value={actualValue}
                  onChange={(e) =>
                    setActualValue(
                      e.target.value === '' ? '' : Number(e.target.value)
                    )
                  }
                  className="min-w-[4.5rem] max-w-[6rem] rounded-lg border border-slate-300 px-3 py-2 text-right tabular-nums"
                  placeholder="예상과 동일"
                />
                <select
                  value={actualUnit}
                  onChange={(e) => setActualUnit(e.target.value as TimeUnit)}
                  className="w-[5.5rem] shrink-0 rounded-lg border border-slate-300 px-2 py-2 text-sm"
                >
                  <option value="min">분</option>
                  <option value="hr">시간</option>
                </select>
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">메모</label>
            <textarea
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              rows={2}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-slate-600 hover:bg-slate-100"
            >
              취소
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700"
            >
              {task ? '저장' : '추가'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
