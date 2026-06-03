import React, { useEffect, useMemo, useRef, useState } from "react";
import { CalendarOutlined } from "@ant-design/icons";
import { App as AntdApp, Segmented } from "antd";
import { C, IpoApplyCard, ModuleTitle, StrategyBlock } from "./shared";
import CoreEventDeck from "./CoreEventDeck";
import { addDays, createFallbackLiveCalendar, fetchLiveCalendar, getTodayDateKey } from "../../liveCalendar";

const assetBase = import.meta.env.BASE_URL || "/";
const staticCoreEvent = {
  source: "美国劳工统计局",
  time: "20:30",
  preTitle: "美国 4月 CPI 数据今日公布",
  postTitle: "美国 4月 CPI 数据已公布",
  previous: "2.8%",
  forecast: "2.5%",
  actual: "3.3%",
  assets: ["黄金", "美债收益率", "美元", "港股科技", "A股成长"],
  assetsCompact: ["黄金", "美债收益率", "美元"],
  summary: "美国 4月 CPI 公布值 3.3%，预期 2.5%，前值 2.8%。作为通胀核心观察项，将直接影响美联储降息预期和全球资产定价。",
  resultLabel: "已公布",
  resultTone: "neutral",
  published: true,
};

/* —————— 日期条 —————— */
function DateStrip({ selectedDate, onSelectDate, days }) {
  return (
    <Segmented
      block size="small" value={selectedDate} onChange={onSelectDate}
      options={days.map((d) => ({
        value: d.key,
        label: (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, padding: "4px 0", minWidth: 28 }}>
            <span style={{ fontSize: 10, fontWeight: 500, color: selectedDate === d.key ? "rgba(255,255,255,0.7)" : C.caption, lineHeight: 1 }}>
              周{d.day}
            </span>
            <span style={{ fontSize: 16, fontWeight: selectedDate === d.key ? 700 : 500, color: selectedDate === d.key ? "#fff" : C.title, lineHeight: 1 }}>
              {d.date}
            </span>
            <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height: 6, marginTop: 2 }}>
              {d.hasCoreEvent && <span aria-label="今日核心事件" style={{ width: 5, height: 5, borderRadius: "50%", background: "#E0442E", display: "block" }} />}
              {d.hasIpo && <span aria-label="打新" style={{ width: 5, height: 5, borderRadius: "50%", background: selectedDate === d.key ? "#FFD45A" : "#F2B705", display: "block" }} />}
            </span>
          </div>
        ),
      }))}
      style={{ width: "100%" }}
    />
  );
}

/* —————— 打新 —————— */
function IPOCalendar({ items }) {
  const { message: msg } = AntdApp.useApp();
  const [rm, setRm] = useState({});
  const toggle = (item) => {
    const k = `${item.type}-${item.code}-${item.date}`;
    setRm((c) => ({ ...c, [k]: !c[k] }));
    msg.success(rm[k] ? "已取消" : "已提醒");
  };

  return (
    <div style={{ marginBottom: 48 }}>
      <ModuleTitle>打新日历</ModuleTitle>
      <div style={{ display: "flex", gap: 12 }}>
        {items.map((item, i) => (
          <IpoApplyCard key={i} item={item} reminded={rm[`${item.type}-${item.code}-${item.date}`]} onReminderToggle={toggle} />
        ))}
      </div>
    </div>
  );
}

/* —————— 全部事件（Tab 布局） —————— */
const allEventsTabs = [
  { text: "全部", value: "all" },
  { text: "宏观数据", value: "data" },
  { text: "宏观事件", value: "macro" },
  { text: "行业", value: "industry" },
  { text: "公司", value: "company" },
];

function AllEventsSection({ events }) {
  const [tab, setTab] = useState("all");
  const [dataExpanded, setDataExpanded] = useState(false);

  const renderAllTab = () => (
    <>
      {events && events.length > 0 && (
        <EventRow key="data-0" time={events[0].time} title={events[0].title} impact={events[0].impact} country={events[0].country} previous={events[0].previous} forecast={events[0].forecast} actual={events[0].actual} published={events[0].published} explanation={events[0].explanation} category="宏观数据" />
      )}
      {curatedEvents.macro.slice(0, 1).map((e, i) => <EventRow key={`m-${i}`} time={e.time} title={e.title} desc={e.desc} impact={e.impact} flag={e.flag} explanation={e.explanation} category="宏观事件" />)}
      {curatedEvents.industry.slice(0, 1).map((e, i) => <EventRow key={`i-${i}`} time={e.time} title={e.title} desc={e.desc} impact={e.impact} flag={e.flag} explanation={e.explanation} category="行业热点" />)}
      {curatedEvents.company.slice(0, 1).map((e, i) => <EventRow key={`c-${i}`} time={e.time} title={e.title} desc={e.desc} impact={e.impact} logo={e.logo} logoBg={e.logoBg} logoSrc={e.logoSrc} logoAlt={e.logoAlt} explanation={e.explanation} category="公司热点" />)}
    </>
  );

  const renderDataTab = () => {
    if (!events || !events.length) {
      return <div style={{ fontSize: 13, color: C.muted, padding: "20px 0", textAlign: "center" }}>暂无宏观数据</div>;
    }
    const visible = events.slice(0, 5);
    const hidden = events.slice(5);
    return (
      <>
        {visible.map((e, i) => <EventRow key={i} time={e.time} title={e.title} impact={e.impact} country={e.country} previous={e.previous} forecast={e.forecast} actual={e.actual} published={e.published} explanation={e.explanation} category="宏观数据" />)}
        {hidden.length > 0 && !dataExpanded && (
          <button onClick={() => setDataExpanded(true)} style={{ width: "100%", padding: "10px 0", background: "none", border: "none", color: C.brand, fontSize: 12, cursor: "pointer", fontFamily: "inherit", fontWeight: 600 }}>
            + 展开其余 {hidden.length} 条数据
          </button>
        )}
        {dataExpanded && hidden.map((e, i) => <EventRow key={`h-${i}`} time={e.time} title={e.title} impact={e.impact} country={e.country} previous={e.previous} forecast={e.forecast} actual={e.actual} published={e.published} explanation={e.explanation} category="宏观数据" />)}
        {dataExpanded && hidden.length > 0 && (
          <button onClick={() => setDataExpanded(false)} style={{ width: "100%", padding: "6px 0", background: "none", border: "none", color: C.caption, fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
            收起
          </button>
        )}
      </>
    );
  };

  const renderTab = (cat, categoryLabel) =>
    curatedEvents[cat].map((e, i) => <EventRow key={i} time={e.time} title={e.title} desc={e.desc} impact={e.impact} logo={e.logo} logoBg={e.logoBg} logoSrc={e.logoSrc} logoAlt={e.logoAlt} flag={e.flag} explanation={e.explanation} category={categoryLabel} />);

  return (
    <div style={{ marginBottom: 44 }}>
      <ModuleTitle>全部事件</ModuleTitle>
      <Segmented
        block value={tab} onChange={setTab}
        options={allEventsTabs.map((item) => ({
          value: item.value,
          label: <span style={{ display: "inline-block", fontSize: 12, whiteSpace: "nowrap" }}>{item.text}</span>,
        }))}
        style={{ marginBottom: 22, padding: 5 }}
      />
      {tab === "all" && renderAllTab()}
      {tab === "data" && renderDataTab()}
      {tab === "macro" && renderTab("macro", "宏观事件")}
      {tab === "industry" && renderTab("industry", "行业热点")}
      {tab === "company" && renderTab("company", "公司热点")}
    </div>
  );
}
const impactColor = { 高: "#DC2626", 中: "#D97706", 低: "#6B7280" };

// 国旗映射
const countryFlag = { 美国: "🇺🇸", 中国: "🇨🇳", 香港: "🇭🇰" };
function getFlag(country, title) {
  if (country && countryFlag[country]) return countryFlag[country];
  if (/美国|Fed|CPI|PPI|GDP|非农/.test(title)) return "🇺🇸";
  if (/中国|香港|A股|港股|社融|政府/.test(title)) return "🇨🇳";
  return null;
}

// 策划内容 — 非 API 数据
const curatedEvents = {
  macro: [
    { time: "10:00", title: "美联储利率决议", desc: "影响全球资产定价，市场高度关注", impact: "高", flag: "🇺🇸", explanation: "美联储利率决议直接决定全球资金成本与美元走向，对美股、港股、A股权重板块及大宗商品均有显著传导效应，是当月最重要的海外政策信号。" },
    { time: "10:00", title: "政府工作报告发布", desc: "政策预期，关注财政与货币政策方向", impact: "高", flag: "🇨🇳", explanation: "政府工作报告定调全年经济增长目标与财政赤字率，直接影响A股风险偏好与结构性机会判断，消费、基建、科技等主线尤为敏感。" },
  ],
  industry: [
    { time: "全天", title: "新能源车产业峰会", desc: "产业链政策与技术创新讨论", impact: "中", flag: "🔋", explanation: "峰会是观察新能源车补贴政策与技术路线的关键窗口，可能引发锂电池、整车、充电桩等细分板块的短期情绪波动与资金轮动。" },
    { time: "10:00", title: "AI 芯片新品发布", desc: "国产芯片厂商发布新一代推理芯片", impact: "中", flag: "💻", explanation: "国产AI芯片进展反映半导体自主可控程度，对算力基础设施、芯片设计及AI应用产业链有直接的情绪提振作用。" },
  ],
  company: [
    { time: "盘后", title: "腾讯控股财报发布", desc: "核心标的，关注游戏与 AI 业务增长", impact: "中", logoSrc: `${assetBase}assets/tencent-logo-2017.svg`, logoAlt: "Tencent", explanation: "腾讯作为港股权重股，其财报直接影响恒生科技指数走向，游戏版号节奏与AI商业化进展是市场最关注的两大变量。" },
    { time: "盘前", title: "比亚迪季度业绩预告", desc: "新能源车龙头，关注出海与毛利变化", impact: "中", logo: "BYD", logoBg: "#294D3F", explanation: "比亚迪是新能源车板块风向标，业绩预告将影响整车、动力电池及上游锂电材料的短期估值预期与资金配置方向。" },
  ],
};

function formatMacroDesc(e) {
  const parts = [];
  if (e.previous) parts.push(`前值 ${e.previous}`);
  if (e.forecast) parts.push(`预期 ${e.forecast}`);
  if (e.published) {
    parts.push(`公布 ${e.actual || "—"}`);
  } else {
    parts.push("公布 未公布");
  }
  return parts.length ? parts.join(" · ") : "数据待公布";
}

function formatMetricValue(value) {
  if (value == null || value === "" || value === "-" || value === "--" || value === "暂无") {
    return "—";
  }
  const text = String(value).trim();
  const match = text.match(/-?\d+(?:\.\d+)?/);
  if (!match) {
    return text;
  }
  const suffix = text.includes("%") ? "%" : "";
  return `${Number(match[0]).toFixed(2)}${suffix}`;
}

function StarIcons({ impact }) {
  const n = impact === "高" ? 3 : impact === "中" ? 2 : 1;
  const color = impactColor[impact] || "#6B7280";
  return (
    <span style={{ color, fontSize: 12, letterSpacing: 1, flexShrink: 0 }}>
      {"★".repeat(n)}{"☆".repeat(3 - n)}
    </span>
  );
}

function RightBadge({ country, logo, logoBg, logoSrc, logoAlt, flag, compact }) {
  if (logoSrc) {
    return (
      <div style={{ width: compact ? 34 : 42, height: compact ? 24 : 28, borderRadius: compact ? 7 : 8, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: `inset 0 0 0 1px ${C.divider}` }}>
        <img src={logoSrc} alt={logoAlt || "公司 logo"} style={{ display: "block", width: "82%", height: "70%", objectFit: "contain" }} />
      </div>
    );
  }
  if (logo) {
    return (
      <div style={{ width: compact ? 28 : 32, height: compact ? 28 : 32, borderRadius: compact ? 8 : 9, background: logoBg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <span style={{ fontSize: compact ? 10 : 11, fontWeight: 800, color: "#fff" }}>{logo}</span>
      </div>
    );
  }
  if (country || flag) {
    return <span style={{ fontSize: compact ? 16 : 20, flexShrink: 0, lineHeight: 1 }}>{flag || countryFlag[country]}</span>;
  }
  return null;
}

function MacroValuesBar({ previous, forecast, actual, published }) {
  const cells = [
    { label: "前值", value: formatMetricValue(previous) },
    { label: "预期", value: formatMetricValue(forecast) },
    { label: "公布", value: published ? formatMetricValue(actual) : "未公布", highlight: published },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 0.5px 1fr 0.5px 1fr", alignItems: "stretch", gap: 0 }}>
      {cells.map((c, i) => (
        <React.Fragment key={c.label}>
          {i > 0 && (
            <span style={{ display: "block", width: 0.5, minHeight: 34, background: "linear-gradient(180deg, rgba(210,215,224,0), rgba(174,182,196,0.85) 50%, rgba(210,215,224,0))" }} />
          )}
          <div style={{ minWidth: 0, textAlign: "center", padding: "0 8px" }}>
            <div style={{ fontSize: 10, color: C.caption, marginBottom: 4, fontWeight: 600 }}>{c.label}</div>
            <div style={{ fontSize: 13, fontWeight: 800, color: c.highlight ? C.brand : C.title, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
              {c.value}
            </div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
}

function MacroInsightBlock({ previous, forecast, actual, published, explanation }) {
  return (
    <div style={{
      marginTop: 10,
      borderRadius: 12,
      padding: "10px 12px",
      background: "linear-gradient(135deg, rgba(248,249,251,0.96), rgba(255,248,244,0.86))",
    }}>
      <MacroValuesBar previous={previous} forecast={forecast} actual={actual} published={published} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "8px 0 7px" }}>
        <span style={{
          width: "100%",
          height: 0.5,
          borderRadius: 99,
          background: "linear-gradient(90deg, rgba(210,215,224,0), rgba(174,182,196,0.78) 50%, rgba(210,215,224,0))",
        }} />
      </div>
      <div style={{ minWidth: 0, display: "flex", gap: 8, alignItems: "flex-start" }}>
        <img src={`${assetBase}assets/jiedu-tag.svg`} alt="解读" style={{ flexShrink: 0, width: 44, height: 16, marginTop: 2 }} />
        <span style={{
          fontSize: 12,
          color: C.muted,
          lineHeight: 1.6,
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {explanation}
        </span>
      </div>
    </div>
  );
}

function EventRow({ time, title, desc, impact, country, logo, logoBg, logoSrc, logoAlt, explanation, compact, flag, category, previous, forecast, actual, published }) {
  const isMacroData = previous !== undefined || forecast !== undefined || actual !== undefined;
  return (
    <div style={{ padding: compact ? "12px 0" : "16px 0", borderBottom: `1px solid ${C.divider}` }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        {/* 左侧内容 */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: compact ? 3 : 5 }}>
            <span style={{ fontSize: 12, color: C.caption, fontWeight: 500 }}>{time}</span>
          </div>
          <div style={{ fontSize: compact ? 14 : 15, fontWeight: 600, color: C.title, marginBottom: compact ? 2 : 4, lineHeight: 1.3 }}>{title}</div>
          {desc && <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{desc}</div>}
          {!compact && isMacroData && explanation && (
            <MacroInsightBlock previous={previous} forecast={forecast} actual={actual} published={published} explanation={explanation} />
          )}
          {!compact && isMacroData && !explanation && (
            <div style={{ marginTop: 10 }}>
              <MacroValuesBar previous={previous} forecast={forecast} actual={actual} published={published} />
            </div>
          )}
          {explanation && !compact && !isMacroData && (
            <div style={{ marginTop: 8, background: C.surface, borderRadius: 8, padding: "8px 12px", display: "flex", gap: 10, alignItems: "flex-start" }}>
              <img src={`${assetBase}assets/jiedu-tag.svg`} alt="解读" style={{ flexShrink: 0, width: 44, height: 16 }} />
              <span style={{
                fontSize: 12,
                color: C.muted,
                lineHeight: 1.6,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}>
                {explanation}
              </span>
            </div>
          )}
        </div>
        {/* 右侧星星 + 标识 + 分类 */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: compact ? 4 : 6, flexShrink: 0, paddingTop: 2 }}>
          <StarIcons impact={impact} />
          <RightBadge country={country} logo={logo} logoBg={logoBg} logoSrc={logoSrc} logoAlt={logoAlt} flag={flag} compact={compact} />
          {category && (
            <span style={{ fontSize: 10, color: C.caption, fontWeight: 400, letterSpacing: 0.2 }}>
              {category}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/* —————— 空态 —————— */
function EmptyDay({ label }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "100px 24px" }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: C.surface, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
        <CalendarOutlined style={{ color: C.caption, fontSize: 24 }} />
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: C.title, marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 13, color: C.muted }}>该日暂无财经事件安排</div>
    </div>
  );
}

/* —————— 头图 —————— */
function Header() {
  return (
    <div style={{
      position: "relative",
      overflow: "hidden",
      background: `linear-gradient(180deg, ${C.brandLight} 0%, #FFF0E6 30%, #FFF7F2 60%, #FFFFFF 100%)`,
      padding: "56px 24px 40px",
    }}>
      {/* 装饰 */}
      <div style={{ position: "absolute", top: -30, right: -12, width: 160, height: 160, borderRadius: "50%", background: `radial-gradient(circle, rgba(237,106,46,0.12) 0%, transparent 65%)`, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 56, right: 36, width: 56, height: 5, borderRadius: 3, background: C.brand, opacity: 0.22, pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: 70, right: 36, width: 36, height: 5, borderRadius: 3, background: C.brand, opacity: 0.14, pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 32, background: `linear-gradient(180deg, transparent 0%, #FFFFFF 100%)`, pointerEvents: "none" }} />

      <h1 style={{
        fontSize: 38, fontWeight: 400, color: C.title,
        margin: 0, lineHeight: 1.15, letterSpacing: 2,
        fontFamily: "'Smiley Sans', 'Noto Serif SC', 'STSong', serif",
        position: "relative", zIndex: 1,
      }}>
        财经日历
      </h1>
      <div style={{ fontSize: 13, color: C.muted, marginTop: 8, position: "relative", zIndex: 1, fontWeight: 500 }}>
        全球宏观 · 一目了然
      </div>
    </div>
  );
}

/* —————— 主组件 —————— */
export default function CalendarHome({ onOpenAnalysis, scrollTarget }) {
  const [, setToday] = useState(() => getTodayDateKey());
  const [selected, setSelected] = useState(() => getTodayDateKey());
  const [data, setData] = useState(() => createFallbackLiveCalendar(getTodayDateKey()));
  const coreEventRef = useRef(null);

  useEffect(() => {
    const t = setInterval(() => {
      const n = getTodayDateKey();
      setToday((c) => { if (c !== n) { setSelected((cs) => cs === c ? n : cs); return n; } return c; });
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let c = false;
    fetchLiveCalendar(selected, { countries: "中国,香港,美国", importance: "高,中" }).then((p) => {
      if (!c) {
        setData(p);
        if (!(p.dateStrip || []).some((d) => d.key === selected)) {
          const f = p.dateStrip?.find((d) => d.isToday)?.key ?? p.dateStrip?.[0]?.key ?? addDays(selected, 0);
          if (f && f !== selected) setSelected(f);
        }
      }
    }).catch(() => { if (!c) setData(createFallbackLiveCalendar(selected)); });
    return () => { c = true; };
  }, [selected]);

  const day = data.dateStrip.find((d) => d.key === selected) ?? data.dateStrip.find((d) => d.isToday) ?? data.dateStrip[0];
  const hasEvents = Boolean(data.coreEvent) || (data.events && data.events.length > 0) || (data.ipoCards || []).some((it) => it.name && !it.name.includes("暂无")) || (day?.eventCount ?? 0) > 0;
  const displayCoreEvent = useMemo(() => ({ ...staticCoreEvent }), []);
  const hasIpoForSelected = (data.ipoCards || []).some((it) => it.name && !it.name.includes("暂无"));
  const dateStripDays = (data.dateStrip || []).map((d) => ({
    ...d,
    hasCoreEvent: Boolean(d.hasCoreEvent || d.important || d.eventCount > 0),
    hasIpo: Boolean(d.hasIpo || (d.key === selected && hasIpoForSelected)),
  }));

  useEffect(() => {
    if (scrollTarget !== "core-event") {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    requestAnimationFrame(() => {
      coreEventRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
    });
  }, [scrollTarget]);

  return (
    <div style={{ background: "#fff", minHeight: "100%" }}>
      {/* 头图 */}
      <Header />

      {/* 日期条 */}
      <div style={{ padding: "12px 16px 20px" }}>
        <DateStrip selectedDate={selected} onSelectDate={setSelected} days={dateStripDays} />
      </div>

      <div style={{ padding: "0 20px" }}>
        {hasEvents ? (
          <>
            {/* 假期资金策略 */}
            {data.coreEvent && (
              <div style={{ marginBottom: 36 }}>
                <StrategyBlock />
              </div>
            )}

            {/* 今日核心事件 */}
            {data.coreEvent && (
              <div ref={coreEventRef} style={{ marginBottom: 44, scrollMarginTop: 14 }}>
                <ModuleTitle>今日核心事件</ModuleTitle>
                <CoreEventDeck onOpenAnalysis={onOpenAnalysis} eventData={displayCoreEvent} />
              </div>
            )}

            <IPOCalendar items={data.ipoCards} />

            <AllEventsSection events={data.events} />

            {/* 即将到来 */}
            <div style={{ marginBottom: 56 }}>
              <ModuleTitle>即将到来</ModuleTitle>
              {data.events && data.events.length > 0 && (
                <EventRow time={data.events[0].time} title={data.events[0].title} desc={formatMacroDesc(data.events[0])} impact={data.events[0].impact} country={data.events[0].country} compact />
              )}
              {curatedEvents.macro.slice(0, 1).map((e, i) => <EventRow key={i} time={e.time} title={e.title} desc={e.desc} impact={e.impact} flag={e.flag} compact />)}
              {curatedEvents.industry.slice(0, 1).map((e, i) => <EventRow key={i} time={e.time} title={e.title} desc={e.desc} impact={e.impact} flag={e.flag} compact />)}
            </div>
          </>
        ) : (
          <EmptyDay label={day?.label ?? data.subtitle} />
        )}
        <div style={{ height: 56 }} />
      </div>
    </div>
  );
}
