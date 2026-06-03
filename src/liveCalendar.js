import {
  addDays,
  formatDateKey,
  formatDateLabel,
  getTodayDateKey,
  parseDateKey,
  weekdayLabels,
} from "./dateUtils";

export { addDays, formatDateKey, getTodayDateKey, parseDateKey };

export async function fetchLiveCalendar(dateKey, options = {}) {
  if (typeof window !== "undefined" && window.location.hostname === "pagedrop.dev") {
    throw new Error("Live calendar API is unavailable on static PageDrop hosting.");
  }
  const params = new URLSearchParams({ date: dateKey });
  if (options.countries) params.set("countries", options.countries);
  if (options.importance) params.set("importance", options.importance);
  const response = await fetch(`/api/live-calendar?${params.toString()}`);
  if (!response.ok) {
    throw new Error(`Live calendar request failed: ${response.status}`);
  }
  return response.json();
}

export function createFallbackLiveCalendar(dateKey = getTodayDateKey()) {
  const baseDate = parseDateKey(dateKey);
  const stripDays = Array.from({ length: 7 }, (_, index) => {
    const key = addDays(dateKey, index - 1);
    const date = parseDateKey(key);
    const month = date.getUTCMonth() + 1;
    const day = date.getUTCDate();
    const weekday = weekdayLabels[date.getUTCDay()];
    return {
      key,
      day: weekday,
      date: day,
      label: `${month}月${day}日 · 周${weekday}`,
      eventCount: index === 1 ? 3 : index % 3,
      important: index === 4,
      isToday: key === dateKey,
    };
  });

  return {
    selectedDate: dateKey,
    title: "财经日历",
    subtitle: stripDays.find((day) => day.key === dateKey)?.label ?? formatDateLabel(dateKey),
    dateStrip: stripDays,
    holidayNotice: "线上日历数据加载中，先展示本地原型内容。",
    events: [],
    coreEvent: {
      source: "美国劳工统计局",
      time: "20:30",
      preTitle: "美国 CPI 数据今日公布",
      postTitle: "美国 CPI 数据：已公布",
      previous: "2.8%",
      forecast: "2.5%",
      actual: "3.3%",
      assets: ["黄金", "美债收益率", "美元", "港股科技", "A股成长"],
      summary: "实时数据加载失败时，先回退到原型内置内容。刷新后会再次请求线上数据。",
      resultLabel: "已公布",
      resultTone: "neutral",
    },
    ipoCards: [
      {
        type: "股票",
        typeColor: "#B45A12",
        typeBg: "#FFF3E8",
        name: dateKey === "2026-05-13" ? "朗信电气" : "今日暂无股票申购",
        code: dateKey === "2026-05-13" ? "920220" : "--",
        price: dateKey === "2026-05-13" ? "¥28.29" : "--",
        date: stripDays[1].label,
        status: dateKey === "2026-05-13" ? "申购中" : "等待更新",
        statusColor: dateKey === "2026-05-13" ? "#16A34A" : "#B45A12",
        statusBg: dateKey === "2026-05-13" ? "#F0FDF4" : "#FFF7ED",
        canApply: dateKey === "2026-05-13",
      },
      {
        type: "可转债",
        typeColor: "#0D5FA0",
        typeBg: "#EFF6FF",
        name: "今日暂无转债申购",
        code: "--",
        price: "--",
        date: stripDays[1].label,
        status: "等待更新",
        statusColor: "#0D5FA0",
        statusBg: "#EFF6FF",
        canApply: false,
      },
    ],
    monthCalendar: {
      year: baseDate.getUTCFullYear(),
      month: baseDate.getUTCMonth() + 1,
      weeks: [],
    },
  };
}
