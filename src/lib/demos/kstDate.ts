// 글 frontend-troubleshooting/today-before-9am-kst 의 두 가지 "오늘".
export function kstInstant(day: string, minutes: number) {
  const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
  const mm = String(minutes % 60).padStart(2, "0");
  return new Date(`${day}T${hh}:${mm}:00+09:00`);
}

export const utcSliceDay = (at: Date) => at.toISOString().slice(0, 10);

export const seoulDay = (at: Date) =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
