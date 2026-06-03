import React from "react";
import { C, StatusTag, ImpactTag, AssetChip, Card, ModuleTitle, InsightBar } from "./shared";

function DateStrip() {
  const days = [
    { day: "一", date: 27, events: 0 },
    { day: "二", date: 28, events: 3, today: true },
    { day: "三", date: 29, events: 1 },
    { day: "四", date: 30, events: 2 },
    { day: "五", date: 31, events: 4, important: true },
    { day: "六", date: 1, events: 0 },
    { day: "日", date: 2, events: 0 },
  ];

  return (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "0 0 4px" }}>
      {days.map((d) => (
        <div key={d.date} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flex: 1 }}>
          <span style={{ fontSize: 11, color: d.today ? C.brand : C.caption, fontWeight: d.today ? 600 : 400 }}>
            {d.day}
          </span>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: d.today ? 10 : 8,
              background: d.today ? C.brand : "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            {d.important && !d.today && (
              <span
                style={{
                  position: "absolute",
                  top: 1,
                  right: 1,
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: C.risk,
                  border: "1px solid #fff",
                }}
              />
            )}
            <span style={{ fontSize: 15, fontWeight: d.today ? 700 : 400, color: d.today ? "#fff" : d.important ? C.risk : C.title }}>
              {d.date}
            </span>
          </div>
          <div style={{ display: "flex", gap: 2, height: 6 }}>
            {Array.from({ length: Math.min(d.events, 3) }).map((_, i) => (
              <span
                key={i}
                style={{
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  background: d.today ? C.brand : C.caption,
                  opacity: d.today ? 0.8 : 0.5,
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function CPICardPublished() {
  return (
    <Card borderColor="#86EFAC" style={{ borderLeft: `3px solid ${C.published}`, padding: "16px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: 10, fontWeight: 700, color: "#fff", background: C.risk, borderRadius: 3, padding: "1px 5px" }}>
            高重要
          </span>
          <span style={{ fontSize: 12, color: C.caption }}>已公布 20:30</span>
          <span style={{ fontSize: 12, color: C.caption }}>· 美国劳工部</span>
        </div>
        <StatusTag published />
      </div>
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 17, fontWeight: 700, color: C.title, marginBottom: 8, lineHeight: 1.35 }}>
          美国 4 月 CPI 数据：好于预期
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: C.published,
            background: C.publishedBg,
            borderRadius: 5,
            padding: "3px 9px",
            border: "1px solid #86EFAC",
          }}
        >
          ✓ 好于预期
        </span>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{ flex: 1, background: "#F8F9FA", borderRadius: 10, padding: "10px 10px", border: `1px solid ${C.divider}` }}>
          <div style={{ fontSize: 11, color: C.caption, marginBottom: 4 }}>前值</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.title }}>2.8%</div>
        </div>
        <div style={{ flex: 1, background: "#F8F9FA", borderRadius: 10, padding: "10px 10px", border: `1px solid ${C.divider}` }}>
          <div style={{ fontSize: 11, color: C.caption, marginBottom: 4 }}>预期</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.title }}>2.5%</div>
        </div>
        <div style={{ flex: 1, background: C.publishedBg, borderRadius: 10, padding: "10px 10px", border: "1px solid #86EFAC" }}>
          <div style={{ fontSize: 11, color: C.caption, marginBottom: 4 }}>实际</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: C.published }}>3.1%</div>
        </div>
      </div>
      <InsightBar>
        实际值 3.1% 高于 2.5% 的市场预期，通胀虽没有市场想的那么快降，但投资者会关注降息意愿是否依旧。黄金和港股科技对利率预期敏感，美元类资产收益率可能走强。
      </InsightBar>
      <div style={{ marginTop: 14, marginBottom: 4 }}>
        <div style={{ fontSize: 11, color: C.caption, marginBottom: 7 }}>影响资产</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {["黄金", "美元", "美债收益率", "港股科技", "A股成长"].map((a) => (
            <AssetChip key={a} label={a} />
          ))}
        </div>
      </div>
      <div style={{ height: 1, background: C.divider, margin: "12px -16px 12px" }} />
      <button
        style={{
          background: "none",
          border: "none",
          padding: 0,
          fontSize: 13,
          color: C.link,
          fontWeight: 500,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 4,
        }}
      >
        查看完整解读 <span style={{ fontSize: 11 }}>→</span>
      </button>
    </Card>
  );
}

function IPOCalendar() {
  const items = [
    { type: "股票", name: "宁德时代", action: "去打新", canApply: false },
    { type: "可转债", name: "宁德时代", action: "去打新", canApply: true },
  ];
  return (
    <div style={{ marginBottom: 32 }}>
      <ModuleTitle>打新日历</ModuleTitle>
      <div style={{ display: "flex", gap: 10 }}>
        {items.map((item, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              background: C.white,
              borderRadius: 12,
              border: `1px solid ${C.cardBorder}`,
              padding: "14px 14px",
              boxShadow: "0 4px 12px rgba(15,23,42,0.05)",
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: "#8A5A2A",
                background: "#F3F0EC",
                borderRadius: 4,
                padding: "1px 6px",
                display: "inline-block",
                marginBottom: 8,
              }}
            >
              {item.type}
            </span>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.title, marginBottom: 10 }}>{item.name}</div>
            <button
              style={{
                fontSize: 12,
                fontWeight: 500,
                color: item.canApply ? C.brand : C.link,
                background: "none",
                border: "none",
                padding: 0,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 3,
              }}
            >
              {item.action} <span style={{ fontSize: 10 }}>›</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const events = [
  { time: "10:00", title: "美联储利率决议", desc: "影响全球定价，商量大关注", impact: "高", category: "宏观事件" },
  { time: "10:00", title: "中国全社会工业用电量", desc: "反映我国工业生产水平情况，可关注", impact: "中", category: "宏观事件" },
  { time: "10:00", title: "政府工作报告发布", desc: "政策预期，A股风险偏好好", impact: "高", category: "宏观事件" },
  { time: "10:00", title: "新能源乘车装备预案正式发布", desc: "政策预期，A股利好偏好好", impact: "中", category: "行业事件" },
  { time: "10:00", title: "腾讯财报发布", desc: "份持仓的基金有重仓法公司，可关注", impact: "中", category: "公司事件" },
];

function EventTimeline({ events: evts }) {
  return (
    <div style={{ position: "relative" }}>
      <div style={{ position: "absolute", left: 6, top: 8, bottom: 8, width: 1, background: C.divider }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
        {evts.map((e, i) => (
          <div key={i} style={{ display: "flex", gap: 16, paddingBottom: 16 }}>
            <div
              style={{
                width: 13,
                height: 13,
                borderRadius: 3,
                background: e.impact === "高" ? C.risk : e.impact === "中" ? C.brand : C.caption,
                marginTop: 3,
                flexShrink: 0,
                opacity: 0.85,
                zIndex: 1,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <span style={{ fontSize: 12, color: C.caption }}>{e.time}</span>
                <ImpactTag level={e.impact} />
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.title, marginBottom: 3 }}>{e.title}</div>
              <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.4 }}>{e.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AllEvents() {
  return (
    <div style={{ marginBottom: 32 }}>
      <ModuleTitle>全部事件</ModuleTitle>
      {["宏观事件", "行业事件", "公司事件"].map((cat) => {
        const catEvents = events.filter((e) => e.category === cat);
        if (!catEvents.length) {
          return null;
        }
        return (
          <div key={cat} style={{ marginBottom: 20 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: C.caption,
                letterSpacing: 0.5,
                marginBottom: 12,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>{cat}</span>
              <div style={{ flex: 1, height: 1, background: C.divider }} />
            </div>
            <EventTimeline events={catEvents} />
          </div>
        );
      })}
      <button style={{ fontSize: 13, color: C.caption, background: "none", border: "none", padding: 0, cursor: "pointer" }}>
        另有 4 个优先级低事件 ↓
      </button>
    </div>
  );
}

function UpcomingSection() {
  return (
    <div style={{ marginBottom: 32 }}>
      <ModuleTitle>即将到来</ModuleTitle>
      {["宏观事件", "行业事件"].map((cat) => {
        const catEvents = events.filter((e) => e.category === cat).slice(0, 2);
        if (!catEvents.length) {
          return null;
        }
        return (
          <div key={cat} style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 11, color: C.caption, marginBottom: 10, fontWeight: 600, letterSpacing: 0.4 }}>
              {cat}
            </div>
            <EventTimeline events={catEvents} />
          </div>
        );
      })}
    </div>
  );
}

export default function CalendarHomePublished() {
  return (
    <div style={{ background: C.bg, minHeight: "100%", fontFamily: "'Noto Sans SC', 'PingFang SC', sans-serif" }}>
      <div style={{ height: 44, background: C.bg }} />
      <div style={{ padding: "0 20px 16px" }}>
        <div style={{ fontSize: 30, fontWeight: 800, color: C.brand, lineHeight: 1.2, letterSpacing: -0.5 }}>财经日历</div>
        <div style={{ fontSize: 12, color: C.caption, marginTop: 2 }}>2024年4月28日 · 周二</div>
      </div>
      <div style={{ background: C.white, padding: "12px 16px 8px", borderBottom: `1px solid ${C.divider}`, marginBottom: 16 }}>
        <DateStrip />
      </div>
      <div style={{ padding: "0 20px" }}>
        <div
          style={{
            background: "#FFF7ED",
            borderRadius: 8,
            padding: "9px 14px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            border: "1px solid #FDE8C8",
            marginBottom: 20,
          }}
        >
          <span style={{ fontSize: 14 }}>🏮</span>
          <span style={{ fontSize: 12, color: "#92400E" }}>港股、美股将于 4 月 29 日休市，注意资金安排。</span>
        </div>
        <div style={{ marginBottom: 28 }}>
          <ModuleTitle>今日核心事件</ModuleTitle>
          <CPICardPublished />
        </div>
        <IPOCalendar />
        <AllEvents />
        <UpcomingSection />
        <div style={{ height: 32 }} />
      </div>
    </div>
  );
}
