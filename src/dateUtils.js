const weekdayLabels = ["日", "一", "二", "三", "四", "五", "六"];

function pad2(value) {
  return String(value).padStart(2, "0");
}

function getShanghaiParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const partMap = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return {
    year: Number(partMap.year),
    month: Number(partMap.month),
    day: Number(partMap.day),
  };
}

export { weekdayLabels };

export function parseDateKey(dateKey) {
  const [year, month, day] = String(dateKey).split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12));
}

export function formatDateKey(date) {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

export function addDays(dateKey, offset) {
  const next = parseDateKey(dateKey);
  next.setUTCDate(next.getUTCDate() + offset);
  return formatDateKey(next);
}

export function getTodayDateKey() {
  const { year, month, day } = getShanghaiParts();
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

export function getWeekdayLabel(dateKey) {
  return weekdayLabels[parseDateKey(dateKey).getUTCDay()];
}

export function getDateOfMonth(dateKey) {
  return parseDateKey(dateKey).getUTCDate();
}

export function getYearMonth(dateKey) {
  const date = parseDateKey(dateKey);
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
  };
}

export function getMonthStartKey(dateKey) {
  const { year, month } = getYearMonth(dateKey);
  return `${year}-${pad2(month)}-01`;
}

export function getMonthEndKey(dateKey) {
  const { year, month } = getYearMonth(dateKey);
  return formatDateKey(new Date(Date.UTC(year, month, 0, 12)));
}

export function getMondayFirstWeekdayIndex(dateKey) {
  const weekday = parseDateKey(dateKey).getUTCDay();
  return weekday === 0 ? 6 : weekday - 1;
}

export function formatDateLabel(dateKey) {
  const date = parseDateKey(dateKey);
  return `${date.getUTCMonth() + 1}月${date.getUTCDate()}日 · 周${weekdayLabels[date.getUTCDay()]}`;
}
