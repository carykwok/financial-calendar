import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createReadStream, existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import {
  addDays,
  formatDateKey,
  formatDateLabel,
  getDateOfMonth,
  getMondayFirstWeekdayIndex,
  getMonthEndKey,
  getMonthStartKey,
  getTodayDateKey,
  getWeekdayLabel,
  getYearMonth,
  parseDateKey,
} from "./src/dateUtils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, "dist");
const host = "127.0.0.1";
const port = Number(process.env.PORT || 4175);

const sourceHeaders = {
  "user-agent": "Mozilla/5.0 Codex Live Calendar",
  referer: "https://data.eastmoney.com/",
};

function escapeHtml(value) {
  return value
    .replaceAll("&quot;", "\"")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&#10;", "\n")
    .replaceAll("&amp;", "&");
}

function stripTags(value) {
  return escapeHtml(value).replace(/<[^>]+>/g, "").trim();
}

function toNumeric(value) {
  if (!value || value === "-" || value === "--" || value === "暂无") {
    return null;
  }
  const match = String(value).match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
}

function buildResultTone(actual, forecast) {
  const actualNumber = toNumeric(actual);
  const forecastNumber = toNumeric(forecast);
  if (actualNumber == null || forecastNumber == null) {
    return { label: "已公布", tone: "neutral" };
  }
  if (actualNumber > forecastNumber) {
    return { label: "高于预期", tone: "negative" };
  }
  if (actualNumber < forecastNumber) {
    return { label: "低于预期", tone: "positive" };
  }
  return { label: "符合预期", tone: "neutral" };
}

function chooseAssets(name) {
  if (/CPI|PPI|通胀|利率|非农|失业率|GDP/.test(name)) {
    return ["黄金", "美债收益率", "美元", "港股科技", "A股成长"];
  }
  if (/原油|能源/.test(name)) {
    return ["原油", "黄金", "美元", "港股能源", "资源股"];
  }
  return ["黄金", "美元", "港股科技", "A股成长"];
}

function inferSource(country, name) {
  if (country === "美国" && /CPI|非农|失业率/.test(name)) {
    return "美国劳工统计局";
  }
  if (country === "中国" && /CPI|PPI|社融|M1|M2/.test(name)) {
    return "国家统计局";
  }
  return country;
}

function buildHeadline(country, name, reportDate, published) {
  const report = reportDate
    ? `${Number(reportDate.slice(5, 7))}月`
    : "";
  if (/CPI/.test(name)) {
    return `${country} ${report} CPI 数据${published ? "已公布" : "今日公布"}`.replace(/\s+/g, " ").trim();
  }
  if (/PPI/.test(name)) {
    return `${country} ${report} PPI 数据${published ? "已公布" : "今日公布"}`.replace(/\s+/g, " ").trim();
  }
  return `${name}${published ? "已公布" : "今日公布"}`;
}

function summarizeEvent(event) {
  if (!event) {
    return "今日暂无可展示的宏观事件。";
  }
  const values = [];
  if (event.actual && event.actual !== "待公布") {
    values.push(`公布值 ${event.actual}`);
  }
  if (event.forecast && event.forecast !== "暂无") {
    values.push(`市场预期 ${event.forecast}`);
  }
  if (event.previous && event.previous !== "暂无") {
    values.push(`前值 ${event.previous}`);
  }
  const prefix = values.length ? `${values.join("，")}。` : "";
  return `${prefix}数据源以东方财富全球经济日历为主，若前值或预期缺失，则补充参考 Trading Calendar。`;
}

function normalizeMetricText(value) {
  if (!value) {
    return null;
  }
  const text = String(value).trim();
  if (!text || text === "-" || text === "--" || /^N\/A$/i.test(text) || text === "暂无") {
    return null;
  }
  return text;
}

function parseUsDateToKey(value) {
  const match = String(value).match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    return null;
  }
  const [, month, day, year] = match;
  return `${year}-${month}-${day}`;
}

function parseTradingCalendarRows(tableHtml) {
  const rows = [];
  for (const rowMatch of tableHtml.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...rowMatch[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((match) => stripTags(match[1]));
    if (cells.length < 4) {
      continue;
    }
    const dateKey = parseUsDateToKey(cells[0]);
    if (!dateKey) {
      continue;
    }
    rows.push({
      date: dateKey,
      forecast: normalizeMetricText(cells[1]),
      actual: normalizeMetricText(cells[2]),
      revision: normalizeMetricText(cells[3]),
    });
  }
  return rows;
}

function extractTradingCalendarSection(html, title, cadence) {
  const titlePattern = title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const cadencePattern = cadence.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = html.match(
    new RegExp(
      `${titlePattern}<br[^>]*>[\\s\\S]*?\\(${cadencePattern}\\)[\\s\\S]*?<table[^>]*>([\\s\\S]*?)<\\/table>`,
      "i",
    ),
  );
  return match?.[1] ?? null;
}

function resolveTradingSeries(metricName) {
  if (/核心CPI:非季调:当月同比/.test(metricName)) {
    return { title: "Core CPI", cadence: "YoY" };
  }
  if (/核心CPI:季调:环比/.test(metricName)) {
    return { title: "Core CPI", cadence: "MoM" };
  }
  if (/CPI:非季调:当月同比/.test(metricName)) {
    return { title: "CPI", cadence: "YoY" };
  }
  if (/CPI:季调:环比/.test(metricName)) {
    return { title: "CPI", cadence: "MoM" };
  }
  return null;
}

async function fetchTradingCalendarFallback(metricName, dateKey) {
  const series = resolveTradingSeries(metricName);
  if (!series) {
    return null;
  }

  const html = await fetchText("https://www.tradingcalendar.com/cpi");
  const tableHtml = extractTradingCalendarSection(html, series.title, series.cadence);
  if (!tableHtml) {
    return null;
  }

  const rows = parseTradingCalendarRows(tableHtml);
  const index = rows.findIndex((row) => row.date === dateKey);
  if (index === -1) {
    return null;
  }

  const current = rows[index];
  const previous = rows[index + 1];
  return {
    forecast: current.forecast ?? null,
    actual: current.actual ?? null,
    previous: previous?.actual ?? previous?.revision ?? previous?.forecast ?? null,
  };
}

async function enrichRowFromFallback(row) {
  const needsFallback =
    !normalizeMetricText(row.previous) || !normalizeMetricText(row.forecast) || !normalizeMetricText(row.actual);
  if (!needsFallback) {
    return row;
  }

  const fallback = await fetchTradingCalendarFallback(row.name, row.date).catch(() => null);
  if (!fallback) {
    return row;
  }

  return {
    ...row,
    previous: normalizeMetricText(row.previous) ?? fallback.previous ?? row.previous,
    forecast: normalizeMetricText(row.forecast) ?? fallback.forecast ?? row.forecast,
    actual: normalizeMetricText(row.actual) ?? fallback.actual ?? row.actual,
  };
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: sourceHeaders });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${url}`);
  }
  return response.json();
}

async function fetchText(url) {
  const response = await fetch(url, { headers: sourceHeaders });
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${url}`);
  }
  return response.text();
}

function buildDatacenterUrl(params) {
  return `https://datacenter-web.eastmoney.com/api/data/v1/get?${new URLSearchParams(params).toString()}`;
}

async function fetchDcrlRange(fromDate, toDate) {
  const url = `https://data.eastmoney.com/dataapi/dcrl/dstx?fromdate=${fromDate}&todate=${toDate}`;
  return fetchJson(url);
}

async function fetchForexRows(dateKey) {
  const html = await fetchText(`https://forex.eastmoney.com/fc.html?Date=${dateKey}`);
  const decoded = escapeHtml(html);
  const rows = [];
  for (const match of decoded.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const rowHtml = match[0];
    const cells = [...rowHtml.matchAll(/<td[^>]*?(?:title="([^"]*)")?[^>]*>([\s\S]*?)<\/td>/g)].map(
      ([, title = "", inner = ""]) => ({
        title: stripTags(title),
        text: stripTags(inner),
      }),
    );
    if (cells.length < 10 || !/^\d{4}-\d{2}-\d{2}$/.test(cells[1].text)) {
      continue;
    }
    rows.push({
      id: cells[0].text,
      date: cells[1].text,
      time: cells[2].text,
      country: cells[3].text,
      name: cells[4].title || cells[4].text,
      reportDate: cells[5].text,
      previous: cells[6].title || cells[6].text || "-",
      forecast: cells[7].title || cells[7].text || "-",
      actual: cells[8].title || cells[8].text || "-",
      importance: cells[9].text || "中",
    });
  }
  return rows;
}

function scoreEvent(row) {
  let score = row.importance === "高" ? 100 : row.importance === "中" ? 60 : 20;
  if (/^美国:CPI:非季调:当月同比$/.test(row.name)) score += 220;
  if (/^美国:核心CPI:非季调:当月同比$/.test(row.name)) score += 200;
  if (/^美国:CPI:季调:环比$/.test(row.name)) score += 180;
  if (/^美国:核心CPI:季调:环比$/.test(row.name)) score += 170;
  if (/CPI/.test(row.name)) score += 80;
  if (/利率|非农|GDP|失业率/.test(row.name)) score += 70;
  if (["美国", "中国", "欧盟", "日本"].includes(row.country)) score += 20;
  if (/CPI:非季调$|核心CPI:非季调$/.test(row.name)) score -= 160;
  return score;
}

async function selectCoreEvent(rows, dateKey, dcrlData) {
  const datedRows = rows.filter((row) => row.date === dateKey);
  const bestRow = datedRows.sort((a, b) => scoreEvent(b) - scoreEvent(a))[0];
  if (bestRow) {
    const enrichedRow = await enrichRowFromFallback(bestRow);
    const published = Boolean(normalizeMetricText(enrichedRow.actual));
    const result = buildResultTone(enrichedRow.actual, enrichedRow.forecast);
    const coreEvent = {
      source: inferSource(enrichedRow.country, enrichedRow.name),
      time: enrichedRow.time,
      preTitle: buildHeadline(enrichedRow.country, enrichedRow.name, enrichedRow.reportDate, false),
      postTitle: buildHeadline(enrichedRow.country, enrichedRow.name, enrichedRow.reportDate, true),
      previous: normalizeMetricText(enrichedRow.previous) ?? "暂无",
      forecast: normalizeMetricText(enrichedRow.forecast) ?? "暂无",
      actual: published ? enrichedRow.actual : "待公布",
      assets: chooseAssets(enrichedRow.name),
      summary: "",
      resultLabel: result.label,
      resultTone: result.tone,
      published,
      rawName: enrichedRow.name,
    };
    coreEvent.summary = summarizeEvent(coreEvent);
    return coreEvent;
  }

  const firstMacro = (dcrlData.jjsj || []).find((item) => String(item.Date).startsWith(dateKey));
  if (firstMacro?.Data?.[0]) {
    const fallbackName = firstMacro.Data[0].Name;
    return {
      source: firstMacro.City || "财经日历",
      time: String(firstMacro.Date).slice(11, 16) || "--:--",
      preTitle: `${fallbackName}今日公布`,
      postTitle: `${fallbackName}已公布`,
      previous: "暂无",
      forecast: "暂无",
      actual: "待公布",
      assets: chooseAssets(fallbackName),
      summary: "该日期有真实的日历安排，但源站当前未提供结构化的前值/预期/公布值。",
      resultLabel: "等待公布",
      resultTone: "neutral",
      published: false,
      rawName: fallbackName,
    };
  }

  return null;
}

async function fetchStockApplyCards(dateKey) {
  const exactUrl = buildDatacenterUrl({
    reportName: "RPTA_APP_IPOAPPLY",
    columns:
      "SECURITY_CODE,SECURITY_NAME,APPLY_DATE,ISSUE_PRICE,APPLY_CODE,TRADE_MARKET,TOP_APPLY_MARKETCAP",
    pageNumber: "1",
    pageSize: "2",
    sortTypes: "1",
    sortColumns: "APPLY_DATE",
    filter: `(APPLY_DATE='${dateKey}')`,
    source: "WEB",
    client: "WEB",
  });
  const exact = await fetchJson(exactUrl).catch(() => ({ success: false }));
  const exactRows = exact?.result?.data || [];
  if (exactRows.length) {
    return exactRows.map((item) => ({
      type: "股票",
      typeColor: "#B45A12",
      typeBg: "#FFF3E8",
      name: item.SECURITY_NAME,
      code: item.SECURITY_CODE,
      price: item.ISSUE_PRICE ? `¥${Number(item.ISSUE_PRICE).toFixed(2)}` : "待定",
      date: formatDateLabel(dateKey),
      status: "申购中",
      statusColor: "#16A34A",
      statusBg: "#F0FDF4",
      canApply: true,
    }));
  }

  const nextUrl = buildDatacenterUrl({
    reportName: "RPTA_APP_IPOAPPLY",
    columns:
      "SECURITY_CODE,SECURITY_NAME,APPLY_DATE,ISSUE_PRICE,APPLY_CODE,TRADE_MARKET,TOP_APPLY_MARKETCAP",
    pageNumber: "1",
    pageSize: "2",
    sortTypes: "1",
    sortColumns: "APPLY_DATE",
    filter: `(APPLY_DATE>='${dateKey}')`,
    source: "WEB",
    client: "WEB",
  });
  const upcoming = await fetchJson(nextUrl).catch(() => ({ success: false }));
  const upcomingRows = upcoming?.result?.data || [];
  if (upcomingRows.length) {
    return upcomingRows.map((item) => ({
      type: "股票",
      typeColor: "#B45A12",
      typeBg: "#FFF3E8",
      name: item.SECURITY_NAME,
      code: item.SECURITY_CODE,
      price: item.ISSUE_PRICE ? `¥${Number(item.ISSUE_PRICE).toFixed(2)}` : "待定",
      date: formatDateLabel(item.APPLY_DATE.slice(0, 10)),
      status: item.APPLY_DATE.slice(0, 10) === addDays(dateKey, 1) ? "明日申购" : "即将开始",
      statusColor: "#B45A12",
      statusBg: "#FFF7ED",
      canApply: false,
    }));
  }

  return [
    {
      type: "股票",
      typeColor: "#B45A12",
      typeBg: "#FFF3E8",
      name: "今日暂无股票申购",
      code: "--",
      price: "--",
      date: formatDateLabel(dateKey),
      status: "暂无安排",
      statusColor: "#6B7280",
      statusBg: "#F3F4F6",
      canApply: false,
    },
  ];
}

async function fetchBondApplyCards(dateKey) {
  const exactUrl = buildDatacenterUrl({
    reportName: "RPT_BOND_CB_LIST",
    columns: "SECURITY_CODE,SECURITY_NAME_ABBR,PUBLIC_START_DATE,CORRECODE,TRADE_MARKET",
    pageNumber: "1",
    pageSize: "2",
    sortTypes: "1,1",
    sortColumns: "PUBLIC_START_DATE,SECURITY_CODE",
    filter: `(PUBLIC_START_DATE='${dateKey}')`,
    source: "WEB",
    client: "WEB",
  });
  const exact = await fetchJson(exactUrl).catch(() => ({ success: false }));
  const exactRows = exact?.result?.data || [];
  if (exactRows.length) {
    return exactRows.map((item) => ({
      type: "可转债",
      typeColor: "#0D5FA0",
      typeBg: "#EFF6FF",
      name: item.SECURITY_NAME_ABBR,
      code: item.SECURITY_CODE,
      price: "面值申购",
      date: formatDateLabel(dateKey),
      status: "申购中",
      statusColor: "#16A34A",
      statusBg: "#F0FDF4",
      canApply: true,
    }));
  }

  return [
    {
      type: "可转债",
      typeColor: "#0D5FA0",
      typeBg: "#EFF6FF",
      name: "今日暂无转债申购",
      code: "--",
      price: "--",
      date: formatDateLabel(dateKey),
      status: "暂无安排",
      statusColor: "#6B7280",
      statusBg: "#F3F4F6",
      canApply: false,
    },
  ];
}

function buildCountsMap(rangeData, allDates) {
  const map = new Map(
    allDates.map((dateKey) => [
      dateKey,
      { count: 0, important: false, holiday: false },
    ]),
  );

  const addCount = (dateKey, value, important = false) => {
    if (!map.has(dateKey)) return;
    const entry = map.get(dateKey);
    entry.count += value;
    entry.important = entry.important || important;
  };

  for (const item of rangeData.jjsj || []) {
    const dateKey = item.Date.slice(0, 10);
    addCount(dateKey, item.Data?.length || 0, (item.Data || []).some((row) => /CPI|利率|非农|GDP|PPI/.test(row.Name)));
  }
  for (const item of rangeData.xgsg || []) {
    const dateKey = item.Date.slice(0, 10);
    const stockCount = item.Data?.xg?.length || 0;
    const bondCount = item.Data?.kzz?.length || 0;
    addCount(dateKey, stockCount + bondCount, stockCount + bondCount > 0);
  }
  for (const key of ["tfpxx", "hsgg", "gddh"]) {
    for (const item of rangeData[key] || []) {
      const dateKey = item.Date.slice(0, 10);
      addCount(dateKey, Math.min(item.Data?.length || item.TotalCount || 0, 5), false);
    }
  }
  for (const item of rangeData.hyhy || []) {
    const start = item.START_DATE?.slice(0, 10);
    const end = item.END_DATE?.slice(0, 10) || start;
    if (!start) continue;
    let cursor = start;
    while (cursor <= end) {
      addCount(cursor, 1, /大会|论坛|峰会/.test(item.FE_TYPE || ""));
      cursor = addDays(cursor, 1);
    }
  }

  return map;
}

function buildMonthCalendar(baseDateKey, countMap) {
  const { year, month } = getYearMonth(baseDateKey);
  const monthStart = getMonthStartKey(baseDateKey);
  const monthEnd = getMonthEndKey(baseDateKey);
  const firstWeekday = getMondayFirstWeekdayIndex(monthStart);
  const daysInMonth = getDateOfMonth(monthEnd);
  const cells = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push(null);
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const meta = countMap.get(key) || { count: 0, important: false, holiday: false };
    cells.push({
      date: day,
      today: key === getTodayDateKey(),
      events: meta.count,
      holiday: meta.holiday,
      label: meta.holiday ? "休市" : null,
      labelColor: meta.holiday ? "#D97706" : null,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  const weeks = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }

  return { year, month, weeks };
}

const NOISE_PATTERNS = [
  /DOE/i, /EIA/i, /当周值/i, /库存/i, /拍卖/i, /Auction/i,
  /Thomson Reuters/i, /PCSI/i, /Foreign Bonds/i, /Foreign Investments/i,
  /M3 Money/i, /M2 Money/i, /Home Loans/i, /Visitor Arrivals/i,
  /Migration/i, /Bund/i, /BTP/i, /TIPS/i,
  /大豆/i, /棉花/i, /玉米/i, /小麦/i, /豆粕/i, /豆油/i, /糙米/i, /原糖/i,
  /预测年度/i, /估计年度/i, /市场年度/i, /USDA/i, /WASDE/i,
  /Foreign Exchange Flows/i, /Cleveland CPI/i,
  /API每周/i, /进出口量/i, /净产量/i, /吞吐量/i, /炼油厂/i,
  /Gasoline/i, /Distillate/i, /Crude Runs/i, /Refinery/i, /Utilization/i,
];

function filterEvents(rows, countries, importance) {
  const countryList = countries ? countries.split(",") : ["中国", "香港", "美国"];
  const impList = importance ? importance.split(",") : ["高", "中"];
  return rows.filter((row) => {
    if (!countryList.includes(row.country)) return false;
    if (!impList.includes(row.importance)) return false;
    if (NOISE_PATTERNS.some((p) => p.test(row.name))) return false;
    return true;
  });
}

function generateExplanation(name, country) {
  const n = name.toLowerCase();
  if (/CPI.*同比/i.test(n)) return `${country}消费者物价同比变化。反映通胀趋势，高于预期可能推迟降息，低于预期则为宽松创造空间。`;
  if (/CPI.*环比/i.test(n)) return `${country}消费者物价月度变化。短期通胀动能指标，波动较大但反映最新价格变动方向。`;
  if (/核心CPI|Core CPI/i.test(n)) return `${country}剔除食品能源的核心通胀。美联储最关注的价格指标，直接影响利率路径和资产定价。`;
  if (/PPI.*同比/i.test(n)) return `${country}生产者物价同比变化。上游成本传导至终端消费的先行指标，制造业和周期股对PPI更敏感。`;
  if (/PPI.*环比/i.test(n)) return `${country}生产者物价月度变化。反映企业成本端压力，持续上升将压缩利润空间。`;
  if (/核心PPI|Core PPI/i.test(n)) return `${country}剔除波动项的生产者通胀。更准确反映工业品价格趋势，是CPI的先行信号。`;
  if (/GDP/i.test(n) && /同比/i.test(n)) return `${country}国内生产总值同比增速。最核心的经济健康度指标，直接影响股市风险偏好。`;
  if (/GDP/i.test(n) && /环比/i.test(n)) return `${country}GDP环比变化。更灵敏的增长动能指标，持续为正表明经济处于扩张期。`;
  if (/PMI/i.test(n)) return `${country}采购经理人指数。50为荣枯线，高于50表明制造业扩张，利好工业股和原材料。`;
  if (/失业率|非农/i.test(n)) return `${country}就业市场核心指标。影响消费支出和联储政策，数据强劲支撑经济但可能推迟降息。`;
  if (/零售/i.test(n)) return `${country}零售销售数据。消费占GDP比重最大的分项，反映居民消费能力和信心。`;
  if (/工业.*产值|工业.*生产/i.test(n)) return `${country}工业生产指数。衡量制造业、矿业和公用事业产出，是经济周期的同步指标。`;
  if (/贸易|出口|进口/i.test(n)) return `${country}贸易数据。反映外部需求和国内消费强弱，顺差扩大利好本币。`;
  if (/社融|M1|M2|货币供应/i.test(n)) return `${country}货币供应与信用数据。社融增量反映实体经济融资需求，是A股流动性风向标。`;
  if (/利率|降息|加息|Fed|美联储/i.test(n)) return `${country}央行利率决策或相关讲话。影响全球资产定价锚，利率变化传导至股市、债市和汇率。`;
  if (/财政|赤字|国债/i.test(n)) return `${country}财政数据。反映政府收支状况，赤字扩大意味着更多国债供给，影响债券市场。`;
  return `该数据反映${country}宏观经济运行状况，对资产配置有参考意义。具体影响取决于实际公布值与市场预期的偏离方向。`;
}

function mapEventRow(row) {
  return {
    time: row.time || "--:--",
    title: row.name,
    country: row.country,
    impact: row.importance || "中",
    actual: normalizeMetricText(row.actual) ?? null,
    forecast: normalizeMetricText(row.forecast) ?? null,
    previous: normalizeMetricText(row.previous) ?? null,
    explanation: generateExplanation(row.name, row.country),
    published: Boolean(normalizeMetricText(row.actual)),
    category: "macro-data",
  };
}

async function buildLiveCalendar(dateKey, options = {}) {
  const today = getTodayDateKey();
  const selectedDate = dateKey || today;
  const { countries, importance } = options;
  const stripStart = addDays(today, -1);
  const stripDates = Array.from({ length: 7 }, (_, index) => addDays(stripStart, index));
  const monthStart = getMonthStartKey(selectedDate);
  const monthEnd = getMonthEndKey(selectedDate);
  const rangeStart = stripStart < monthStart ? stripStart : monthStart;
  const rangeEnd = stripDates[stripDates.length - 1] > monthEnd ? stripDates[stripDates.length - 1] : monthEnd;

  const [rangeData, forexRows, stockCards, bondCards] = await Promise.all([
    fetchDcrlRange(rangeStart, rangeEnd),
    fetchForexRows(selectedDate),
    fetchStockApplyCards(selectedDate),
    fetchBondApplyCards(selectedDate),
  ]);

  const allDateKeys = [];
  for (let cursor = rangeStart; cursor <= rangeEnd; cursor = addDays(cursor, 1)) {
    allDateKeys.push(cursor);
  }

  const countMap = buildCountsMap(rangeData, allDateKeys);
  const dateStrip = stripDates.map((dateKeyForStrip) => {
    const meta = countMap.get(dateKeyForStrip) || { count: 0, important: false };
    return {
      key: dateKeyForStrip,
      day: getWeekdayLabel(dateKeyForStrip),
      date: getDateOfMonth(dateKeyForStrip),
      label: formatDateLabel(dateKeyForStrip),
      eventCount: meta.count,
      important: meta.important,
      isToday: dateKeyForStrip === today,
    };
  });

  const coreEvent = await selectCoreEvent(forexRows, selectedDate, rangeData);

  // Filter events by country & importance
  const filteredRows = filterEvents(forexRows, countries, importance);
  const events = filteredRows.map(mapEventRow);

  return {
    selectedDate,
    title: "财经日历",
    subtitle: formatDateLabel(selectedDate),
    dateStrip,
    holidayNotice: null,
    coreEvent,
    events,
    ipoCards: [stockCards[0], bondCards[0]],
    monthCalendar: buildMonthCalendar(selectedDate, countMap),
  };
}

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
};

function serveStatic(requestPath, response) {
  const cleanPath = requestPath === "/" ? "/index.html" : requestPath;
  const filePath = path.join(distDir, cleanPath.replace(/^\/+/, ""));
  const ext = path.extname(filePath).toLowerCase();

  if (existsSync(filePath)) {
    response.writeHead(200, { "Content-Type": contentTypes[ext] || "application/octet-stream" });
    createReadStream(filePath).pipe(response);
    return;
  }

  readFile(path.join(distDir, "index.html"))
    .then((html) => {
      response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      response.end(html);
    })
    .catch(() => {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      response.end("Not Found");
    });
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);
    if (url.pathname === "/api/live-calendar") {
      const dateKey = url.searchParams.get("date") || getTodayDateKey();
      const countries = url.searchParams.get("countries") || "中国,香港,美国";
      const importance = url.searchParams.get("importance") || "高,中";
      const payload = await buildLiveCalendar(dateKey, { countries, importance });
      response.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
      response.end(JSON.stringify(payload));
      return;
    }
    serveStatic(url.pathname, response);
  } catch (error) {
    response.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
    response.end(JSON.stringify({ error: error.message }));
  }
});

server.listen(port, host, () => {
  console.log(`Live calendar server running at http://${host}:${port}/`);
});
