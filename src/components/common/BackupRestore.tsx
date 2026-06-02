import { useRef } from 'react';
import { useApp } from '../../context/AppContext';
import type { BackupData } from '../../utils/storage';

export function BackupRestore() {
  const { exportBackup, restoreBackup } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    const data = exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `planner_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result as string) as BackupData;
        if (
          !data ||
          typeof data !== 'object' ||
          !('monthlyGoals' in data || 'tasks' in data || 'weeklyRecords' in data)
        ) {
          alert('올바른 백업 파일이 아닙니다.');
          return;
        }
        restoreBackup(data);
        alert('데이터가 복원되었습니다.');
      } catch {
        alert('파일을 읽는 중 오류가 발생했습니다.');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleDownload}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
      >
        JSON 백업 다운로드
      </button>
      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
      >
        JSON 파일로 복원
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
