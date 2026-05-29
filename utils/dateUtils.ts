const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export function formatDate(dateStr: string): { month: number; day: number; weekday: string; formatted: string } {
  const [year, month, day] = dateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = WEEKDAYS[date.getDay()];
  return {
    month,
    day,
    weekday,
    formatted: `${month}월 ${day}일(${weekday})`,
  };
}

export function getTodayString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dateToYYMMDD(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${year.slice(2)}${month}${day}`;
}
