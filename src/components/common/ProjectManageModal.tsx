import { useState } from 'react';
import { useApp } from '../../context/AppContext';

type ProjectManageModalProps = {
  onClose: () => void;
};

export function ProjectManageModal({ onClose }: ProjectManageModalProps) {
  const { projects, addProject, removeProject } = useApp();
  const [newName, setNewName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (trimmed) {
      addProject(trimmed);
      setNewName('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-semibold text-slate-800">주요 프로젝트 관리</h3>
        <p className="mt-1 text-sm text-slate-500">
          자주 쓰는 프로젝트를 저장해 두면 업무 등록 시 선택할 수 있습니다.
        </p>

        <form onSubmit={handleAdd} className="mt-4 flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
            placeholder="프로젝트 이름 입력"
          />
          <button
            type="submit"
            className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
          >
            추가
          </button>
        </form>

        <ul className="mt-4 max-h-60 space-y-2 overflow-y-auto">
          {projects.length === 0 ? (
            <li className="text-sm text-slate-500">저장된 프로젝트가 없습니다.</li>
          ) : (
            projects.map((name) => (
              <li
                key={name}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <span className="text-sm font-medium text-slate-800">{name}</span>
                <button
                  type="button"
                  onClick={() => removeProject(name)}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  삭제
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
