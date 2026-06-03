import React from "react";
import { ArrowRightOutlined } from "@ant-design/icons";
import { C, StatusTag, AssetChip, InsightBar } from "./shared";
import { EVENT_STATES } from "../../navigation";

function stopDeck(e) { e.stopPropagation(); }

const defaults = {
  source: "美国劳工统计局", time: "20:30",
  preTitle: "美国 CPI 数据今日公布", postTitle: "美国 CPI 数据：已公布",
  previous: "2.8%", forecast: "2.5%", actual: "3.3%",
  assets: ["黄金", "美债收益率", "美元", "港股科技", "A股成长"],
  assetsCompact: ["黄金", "美债收益率", "美元"],
  summary: "核心通胀低于预期，降息预期升温。数据源来自实时财经日历，若源站暂未提供预测值，则页面将保持暂无。",
  resultLabel: "已公布", resultTone: "neutral",
};

/* —————— 数据指标 —————— */
function Metric({ label, value, tone, compact }) {
  const isPending = tone === "pending";
  const isPositive = tone === "positive";
  const color = isPositive ? C.brand : isPending ? C.caption : C.title;
  return (
    <div style={{ flex: 1, minWidth: 0, textAlign: "center" }}>
      <div style={{ fontSize: 10, color: C.caption, marginBottom: 6, fontWeight: 500, letterSpacing: 0.3 }}>{label}</div>
      <div style={{
        fontSize: isPending ? 14 : compact ? 20 : 22,
        fontWeight: 700,
        color,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: -0.2,
      }}>
        {value}
      </div>
    </div>
  );
}

/* —————— 未公布 —————— */
function UnpublishedCard({ onOpenAnalysis, compact, eventData }) {
  const d = { ...defaults, ...eventData };
  return (
    <div style={{ background: C.surface, borderRadius: 16, padding: compact ? "18px" : "24px 22px" }}>
      {/* 头部 */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: compact ? 12 : 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: C.brand, background: C.brandLight, borderRadius: 6, padding: "4px 12px", letterSpacing: 0.2 }}>高重要</span>
          <span style={{ fontSize: 13, color: C.muted, fontWeight: 500 }}>{d.time}</span>
          {!compact && <span style={{ fontSize: 13, color: C.caption }}>· {d.source}</span>}
        </div>
        <StatusTag published={false} />
      </div>

      {/* 标题 */}
      <div style={{ fontSize: compact ? 18 : 21, fontWeight: 700, color: C.title, marginBottom: compact ? 18 : 22, lineHeight: 1.3, letterSpacing: -0.3 }}>
        {d.preTitle}
      </div>

      {/* 三列数据 — 大数字 */}
      <div style={{ display: "flex", gap: 12, marginBottom: compact ? 18 : 22 }}>
        <Metric label="前值" value={d.previous} compact={compact} />
        <Metric label="预期" value={d.forecast} compact={compact} />
        <Metric label="实际" value="待公布" tone="pending" compact={compact} />
      </div>

      {/* 资产 */}
      <div style={{ marginBottom: 2, display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        <div style={{ fontSize: 11, color: C.caption, fontWeight: 500, flexShrink: 0 }}>影响资产</div>
        <div style={{ display: "flex", flexWrap: "nowrap", gap: 10, minWidth: 0, overflow: "hidden" }}>
          {((compact ? d.assetsCompact : d.assets) || d.assets).map((a) => <AssetChip key={a} label={a} compact={compact} />)}
        </div>
      </div>

      {/* 链接 */}
      <div style={{ height: 1, background: C.divider, margin: "16px 0 0" }} />
      <button
        type="button" onPointerDown={stopDeck} onMouseDown={stopDeck} onTouchStart={stopDeck}
        onClick={(e) => { e.stopPropagation(); onOpenAnalysis(EVENT_STATES.PRE); }}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "none", border: "none", padding: `${compact ? 10 : 12}px 0 0`, cursor: "pointer", color: C.brand, fontWeight: 600, fontSize: compact ? 13 : 14, fontFamily: "inherit" }}
      >
        <span>查看完整解读</span>
        <ArrowRightOutlined style={{ fontSize: 14 }} />
      </button>
    </div>
  );
}

/* —————— 已公布 —————— */
function PublishedCard({ onOpenAnalysis, compact, eventData }) {
  const d = { ...defaults, ...eventData };
  const tc = d.resultTone === "positive" ? C.brand : d.resultTone === "negative" ? C.negative : C.brand;
  const bg = d.resultTone === "positive" ? C.brandLight : d.resultTone === "negative" ? "#FEF2F2" : C.brandLight;

  return (
    <div style={{ background: C.surface, borderRadius: 16, padding: compact ? "18px" : "24px 22px" }}>
      {/* 头部 */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: compact ? 12 : 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: C.brand, background: C.brandLight, borderRadius: 6, padding: "4px 12px", letterSpacing: 0.2 }}>高重要</span>
          <span style={{ fontSize: 13, color: C.muted, fontWeight: 500 }}>已公布 {d.time}</span>
          {!compact && <span style={{ fontSize: 13, color: C.caption }}>· {d.source}</span>}
        </div>
        <StatusTag published />
      </div>

      {/* 标题 + 结果标签 */}
      <div style={{ marginBottom: compact ? 18 : 22 }}>
        <div style={{ fontSize: compact ? 18 : 21, fontWeight: 700, color: C.title, marginBottom: 12, lineHeight: 1.3, letterSpacing: -0.3 }}>{d.postTitle}</div>
        <span style={{ fontSize: 12, fontWeight: 600, color: tc, background: bg, borderRadius: 6, padding: "5px 14px" }}>{d.resultLabel}</span>
      </div>

      {/* 三列数据 — 实际值用品牌色 */}
      <div style={{ display: "flex", gap: 12, marginBottom: compact ? 18 : 22 }}>
        <Metric label="前值" value={d.previous} compact={compact} />
        <Metric label="预期" value={d.forecast} compact={compact} />
        <Metric label="实际" value={d.actual} tone="positive" compact={compact} />
      </div>

      <InsightBar>{d.summary}</InsightBar>

      {/* 资产 */}
      <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
        <div style={{ fontSize: 11, color: C.caption, fontWeight: 500, flexShrink: 0 }}>影响资产</div>
        <div style={{ display: "flex", flexWrap: "nowrap", gap: 10, minWidth: 0, overflow: "hidden" }}>
          {((compact ? d.assetsCompact : d.assets) || d.assets).map((a) => <AssetChip key={a} label={a} compact={compact} />)}
        </div>
      </div>

      {/* 链接 */}
      <div style={{ height: 1, background: C.divider, margin: "16px 0 0" }} />
      <button
        type="button" onPointerDown={stopDeck} onMouseDown={stopDeck} onTouchStart={stopDeck}
        onClick={(e) => { e.stopPropagation(); onOpenAnalysis(EVENT_STATES.POST); }}
        style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", background: "none", border: "none", padding: `${compact ? 10 : 12}px 0 0`, cursor: "pointer", color: C.brand, fontWeight: 600, fontSize: compact ? 13 : 14, fontFamily: "inherit" }}
      >
        <span>查看完整解读</span>
        <ArrowRightOutlined style={{ fontSize: 14 }} />
      </button>
    </div>
  );
}

export default function CoreEventCard(props) {
  return props.eventState === EVENT_STATES.POST
    ? <PublishedCard {...props} />
    : <UnpublishedCard {...props} />;
}
