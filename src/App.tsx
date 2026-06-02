import { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { TodaySummary } from './components/common/TodaySummary';
import { BackupRestore } from './components/common/BackupRestore';
import { MonthlyPlanTab } from './features/MonthlyPlanTab';
import { WeeklyExecutionTab } from './features/WeeklyExecutionTab';
import { MeetingSummaryTab } from './features/MeetingSummaryTab';
import { TimeRecordTab } from './features/TimeRecordTab';
import { MonthlyReportTab } from './features/MonthlyReportTab';

type TabId = 'monthly' | 'weekly' | 'meeting' | 'time' | 'report';

const TABS: { id: TabId; label: string }[] = [
  { id: 'monthly', label: '월간 계획' },
  { id: 'weekly', label: '주차별 실행' },
  { id: 'meeting', label: '팀미팅 요약' },
  { id: 'time', label: '시간 기록' },
  { id: 'report', label: '월간 리포트' },
];

function AppContent() {
  const [activeTab, setActiveTab] = useState<TabId>('monthly');

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-xl font-bold text-slate-900">개인 업무 플래너</h1>
            <BackupRestore />
          </div>
          <nav className="mt-4 flex gap-1 overflow-x-auto">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <TodaySummary />
        </div>
        {activeTab === 'monthly' && <MonthlyPlanTab />}
        {activeTab === 'weekly' && <WeeklyExecutionTab />}
        {activeTab === 'meeting' && <MeetingSummaryTab />}
        {activeTab === 'time' && <TimeRecordTab />}
        {activeTab === 'report' && <MonthlyReportTab />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
