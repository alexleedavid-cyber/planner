// 월별 캘린더 그리드용 날짜 생성 (6주 x 7일)
export function getCalendarDays(year: number, month: number): (string | null)[] {
  const first = new Date(year, month - 1, 1);
  const last = new Date(year, month, 0);
  const firstDay = first.getDay();
  const lastDate = last.getDate();
  const startOffset = firstDay === 0 ? 6 : firstDay - 1;
  const days: (string | null)[] = [];
  for (let i = 0; i < 42; i++) {
    const d = i - startOffset + 1;
    if (d < 1 || d > lastDate) {
      days.push(null);
    } else {
      days.push(`${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
  }
  return days;
}
