import React, { useEffect, useMemo, useRef, useState } from "react";
import { LeftOutlined, RightOutlined } from "@ant-design/icons";
import { C, ImpactTag, IpoApplyCard, ModuleTitle, StrategyBlock } from "./shared";
import CoreEventDeck from "./CoreEventDeck";
import { EVENT_STATES } from "../../navigation";
import { createFallbackLiveCalendar, fetchLiveCalendar, getTodayDateKey } from "../../liveCalendar";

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

function MonthCalendarGrid({ monthData }) {
  const wk = ["一", "二", "三", "四", "五", "六", "日"];
  return (
    <div style={{ background: C.surface, borderRadius: 16, padding: "18px 14px", marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <button aria-label="上个月" style={{ background: "none", border: "none", color: C.caption, fontSize: 18, cursor: "pointer", fontFamily: "inherit" }}><LeftOutlined style={{ fontSize: 12 }} /></button>
        <span style={{ fontSize: 16, fontWeight: 700, color: C.title }}>{monthData.year}年{monthData.month}月</span>
        <button aria-label="下个月" style={{ background: "none", border: "none", color: C.caption, fontSize: 18, cursor: "pointer", fontFamily: "inherit" }}><RightOutlined style={{ fontSize: 12 }} /></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, marginBottom: 4 }}>
        {wk.map((d) => <div key={d} style={{ textAlign: "center", fontSize: 11, color: C.caption, padding: "4px 0" }}>{d}</div>)}
      </div>
      {monthData.weeks.map((week, wi) => (
        <div key={wi} style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 2, marginBottom: 2 }}>
          {week.map((day, di) => {
            if (!day) return <div key={di} />;
            return (
              <div key={di} style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "5px 2px", borderRadius: 8, background: day.today ? C.brand : day.holiday ? C.brandLight : "transparent" }}>
                <span style={{ fontSize: 13, fontWeight: day.today ? 700 : 400, color: day.today ? "#fff" : day.holiday ? C.brand : C.title }}>{day.date}</span>
                {day.label && <span style={{ fontSize: 8, fontWeight: 600, color: day.today ? "rgba(255,255,255,0.7)" : C.brand, marginTop: 1 }}>{day.label}</span>}
                {day.events && !day.label && (
                  <div style={{ display: "flex", gap: 1.5, marginTop: 2 }}>
                    {Array.from({ length: Math.min(day.events, 3) }).map((_, i) => <span key={i} style={{ width: 3, height: 3, borderRadius: "50%", background: day.today ? "#fff" : C.brand }} />)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ))}
      <div style={{ display: "flex", gap: 16, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${C.divider}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: C.brand }} /><span style={{ fontSize: 10, color: C.caption }}>今日</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: C.brandLight }} /><span style={{ fontSize: 10, color: C.caption }}>假期</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 6, height: 6, borderRadius: "50%", background: C.brand }} /><span style={{ fontSize: 10, color: C.caption }}>有事件</span></div>
      </div>
    </div>
  );
}

const events = [
  { time: "10:00", title: "美联储利率决议", desc: "影响全球定价", impact: "高", category: "宏观事件" },
  { time: "10:00", title: "中国全社会工业用电量", desc: "反映工业生产水平", impact: "中", category: "宏观事件" },
  { time: "10:00", title: "政府工作报告发布", desc: "政策预期，A股风险偏好", impact: "高", category: "宏观事件" },
  { time: "10:00", title: "新能源车装备预案发布", desc: "A股利好", impact: "中", category: "行业事件" },
];

function EventTimeline() {
  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", left: 6, top: 6, bottom: 6, width: 1, background: C.divider }} />
      {events.map((e, i) => (
        <div key={i} style={{ display: "flex", gap: 16, paddingBottom: 14 }}>
          <div style={{ width: 13, height: 13, borderRadius: 3, background: e.impact === "高" ? C.negative : C.brand, marginTop: 2, flexShrink: 0, zIndex: 1 }} />
          <div style={{ flex: 1, paddingBottom: i < events.length - 1 ? 14 : 0, borderBottom: i < events.length - 1 ? `1px solid ${C.divider}` : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
              <span style={{ fontSize: 12, color: C.caption }}>{e.time}</span>
              <ImpactTag level={e.impact} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.title, marginBottom: 2 }}>{e.title}</div>
            <div style={{ fontSize: 12, color: C.muted }}>{e.desc}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function IPOCalendar({ items }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <ModuleTitle>打新日历</ModuleTitle>
      <div style={{ display: "flex", gap: 12 }}>
        {items.map((item, i) => (
          <IpoApplyCard key={i} item={item} />
        ))}
      </div>
    </div>
  );
}

export default function MonthlyCalendar({ onOpenAnalysis, scrollTarget }) {
  const today = getTodayDateKey();
  const [data, setData] = useState(() => createFallbackLiveCalendar(today));
  const coreEventRef = useRef(null);
  const displayCoreEvent = useMemo(() => ({ ...staticCoreEvent }), []);

  useEffect(() => {
    let c = false;
    fetchLiveCalendar(today, { countries: "中国,香港,美国", importance: "高,中" }).then((p) => { if (!c) setData(p); }).catch(() => { if (!c) setData(createFallbackLiveCalendar(today)); });
    return () => { c = true; };
  }, [today]);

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
      <div style={{
        position: "relative", overflow: "hidden",
        background: `linear-gradient(180deg, ${C.brandLight} 0%, #FFF0E6 30%, #FFF7F2 60%, #FFFFFF 100%)`,
        padding: "56px 24px 40px",
      }}>
        <div style={{ position: "absolute", top: -30, right: -12, width: 160, height: 160, borderRadius: "50%", background: `radial-gradient(circle, rgba(237,106,46,0.12) 0%, transparent 65%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 32, background: `linear-gradient(180deg, transparent 0%, #FFFFFF 100%)`, pointerEvents: "none" }} />
        <h1 style={{ fontSize: 38, fontWeight: 400, color: C.title, margin: 0, lineHeight: 1.15, letterSpacing: 2, fontFamily: "'Smiley Sans', 'Noto Serif SC', 'STSong', serif", position: "relative", zIndex: 1 }}>
          财经日历
        </h1>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 8, position: "relative", zIndex: 1, fontWeight: 500 }}>
          全球宏观 · 一目了然
        </div>
      </div>
      <div style={{ padding: "0 20px" }}>
        <MonthCalendarGrid monthData={data.monthCalendar} />
        <div style={{ marginBottom: 36 }}>
          <StrategyBlock />
        </div>
        <div ref={coreEventRef} style={{ marginBottom: 4, scrollMarginTop: 14 }}>
          <ModuleTitle>今日核心事件</ModuleTitle>
          <CoreEventDeck onOpenAnalysis={onOpenAnalysis} initialEventState={EVENT_STATES.POST} eventData={displayCoreEvent} />
        </div>
        <IPOCalendar items={data.ipoCards} />
        <div style={{ marginBottom: 32 }}>
          <ModuleTitle>全部事件</ModuleTitle>
          <div style={{ fontSize: 12, fontWeight: 600, color: C.caption, letterSpacing: 0.5, marginBottom: 14 }}>宏观事件</div>
          <EventTimeline />
        </div>
        <div style={{ height: 40 }} />
      </div>
    </div>
  );
}
