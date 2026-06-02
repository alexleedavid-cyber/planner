import { useApp } from '../../context/AppContext';

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i);

export function MonthSelector() {
  const { year, month, setYearMonth } = useApp();

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm font-medium text-slate-600">월 선택</span>
      <select
        value={year}
        onChange={(e) => setYearMonth(Number(e.target.value), month)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
      >
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y}년
          </option>
        ))}
      </select>
      <select
        value={month}
        onChange={(e) => setYearMonth(year, Number(e.target.value))}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
      >
        {MONTHS.map((m) => (
          <option key={m} value={m}>
            {m}월
          </option>
        ))}
      </select>
    </div>
  );
}
