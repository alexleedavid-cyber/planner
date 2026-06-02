import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { MonthSelector } from '../components/common/MonthSelector';

export function MeetingSummaryTab() {
  const {
    getOrCreateWeeklyRecord,
    updateWeeklyRecord,
    generateMeetingSummary,
  } = useApp();

  const [activeWeek, setActiveWeek] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState('');
  const [copied, setCopied] = useState(false);

  const record = getOrCreateWeeklyRecord(activeWeek);

  useEffect(() => {
    if (record.meetingSummaryDraft) {
      setDraft(record.meetingSummaryDraft);
    } else {
      const autoDraft = generateMeetingSummary(activeWeek);
      setDraft(autoDraft);
    }
  }, [activeWeek, record.meetingSummaryDraft, generateMeetingSummary]);

  const handleRegenerate = () => {
    const newDraft = generateMeetingSummary(activeWeek);
    setDraft(newDraft);
    updateWeeklyRecord(activeWeek, { meetingSummaryDraft: newDraft });
  };

  const handleSave = () => {
    updateWeeklyRecord(activeWeek, { meetingSummaryDraft: draft });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(draft);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <MonthSelector />

      <div className="flex gap-2">
        {([1, 2, 3, 4] as const).map((w) => (
          <button
            key={w}
            onClick={() => setActiveWeek(w)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeWeek === w
                ? 'bg-primary-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {w}주차
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleRegenerate}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm hover:bg-slate-200"
          title="규칙 기반 - 추후 AI API"
        >
          요약 초안 자동 생성
        </button>
        <button
          onClick={handleSave}
          className="rounded-lg bg-primary-600 px-3 py-2 text-sm text-white hover:bg-primary-700"
        >
          저장
        </button>
        <button
          onClick={handleCopy}
          className={`rounded-lg px-3 py-2 text-sm ${
            copied ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 hover:bg-slate-200'
          }`}
        >
          {copied ? '복사됨!' : '복사'}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <label className="block text-sm font-medium text-slate-700">
          팀미팅 요약 (직접 수정 가능)
        </label>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={20}
          className="mt-2 w-full rounded-lg border border-slate-300 p-4 font-mono text-sm"
          placeholder="요약 내용을 입력하거나 초안 생성 버튼을 누르세요"
        />
      </div>
    </div>
  );
}
