import React from "react";
import { LeftOutlined } from "@ant-design/icons";
import { C, StatusTag, SectionHeader, CoreJudgmentCard, ImpactRow } from "./shared";

export default function PreAnnouncement({ onBack }) {
  return (
    <div style={{ background: "#fff", minHeight: "100%" }}>
      <div style={{ padding: "24px 20px 20px" }}>
        <button onClick={onBack} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none", padding: "4px 0", marginBottom: 18, cursor: "pointer", color: C.brand, fontWeight: 500, fontSize: 13, fontFamily: "inherit" }}>
          <LeftOutlined style={{ fontSize: 10 }} />
          财经日历
        </button>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: C.caption, marginBottom: 6 }}>美国劳工部 · 今日 20:30</div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: C.title, lineHeight: 1.25, margin: 0 }}>美国 CPI 数据解读</h1>
          </div>
          <div style={{ flexShrink: 0, marginTop: 20 }}><StatusTag published={false} /></div>
        </div>
      </div>

      <div style={{ height: 1, background: C.divider, marginBottom: 24 }} />

      <div style={{ padding: "0 20px" }}>
        <SectionHeader num={1} title="公布前怎么看" subtitle="重点不是数字高低，而是它会不会改变降息预期" />
        <CoreJudgmentCard>
          <strong style={{ color: C.brand }}>核心判断：</strong>
          市场的焦点不是 CPI 数字本身，而是这个数字会不会让美联储更难降息。如果通胀数据持续回落，降息预期升温；如果反弹，市场将重新定价利率路径。
        </CoreJudgmentCard>

        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {[{ label: "前值", value: "2.8%" }, { label: "预期", value: "2.5%" }, { label: "实际", value: "待公布", pending: true }].map((x, i) => (
            <div key={i} style={{ flex: 1, background: C.surface, borderRadius: 10, padding: "14px", textAlign: "center" }}>
              <div style={{ fontSize: 11, color: C.caption, marginBottom: 6 }}>{x.label}</div>
              <div style={{ fontSize: x.pending ? 14 : 20, fontWeight: 700, color: x.pending ? C.caption : C.title, fontVariantNumeric: "tabular-nums" }}>{x.value}</div>
            </div>
          ))}
        </div>

        <div style={{ background: C.surface, borderRadius: 10, padding: "14px 16px", marginBottom: 18 }}>
          <div style={{ fontSize: 11, color: C.caption, marginBottom: 10, fontWeight: 500 }}>美国 CPI 近12个月走势</div>
          <svg width="100%" height="56" viewBox="0 0 300 56" preserveAspectRatio="none">
            <polyline points="0,40 40,37 80,30 120,25 160,23 200,17 240,21 280,15 300,13" fill="none" stroke={C.brand} strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 10, color: C.caption, textAlign: "center", marginTop: 4 }}>近12个月走势示意</div>
        </div>

        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 28 }}>
          最新数据显示，美国 3 月 CPI 同比上涨 3.3%，比前两个月的 2.4% 明显抬高；环比上涨 0.9%。其中能源价格环比上涨 10.9%，汽油价格环比上涨 21.2%，是推高 CPI 的重要原因。
        </p>

        <SectionHeader num={2} title="如果高于预期" subtitle="通胀韧性强，降息预期受压" />
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, marginBottom: 14 }}>通常会被理解为通胀压力更大，市场可能上修利率预期，推迟降息时间表。</p>
        <div style={{ background: C.surface, borderRadius: 12, padding: "0 16px", marginBottom: 14 }}>
          <ImpactRow dir="up" label="利好" assets="美元、美债收益率（短期）" />
          <ImpactRow dir="down" label="利空" assets="黄金、美股成长股、港股科技、A股成长风格" />
        </div>
        <div style={{ background: "#FFFBEB", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#92400E", lineHeight: 1.5, marginBottom: 28 }}>
          但如果高于预期主要来自能源等短期扰动，而核心通胀没有明显升温，市场反应可能会相对克制。
        </div>

        <SectionHeader num={3} title="如果低于预期" subtitle="通胀降温，降息预期升温" />
        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, marginBottom: 14 }}>通常会被理解为通胀压力减轻，市场可能下修利率预期，降息时间提前。</p>
        <div style={{ background: C.surface, borderRadius: 12, padding: "0 16px", marginBottom: 14 }}>
          <ImpactRow dir="up" label="利好" assets="黄金、美股成长股、港股科技、A股成长风格" />
          <ImpactRow dir="down" label="利空" assets="美元、美债收益率" />
        </div>
        <div style={{ background: "#FFFBEB", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#92400E", lineHeight: 1.5, marginBottom: 28 }}>
          但如果低于预期主要来自能源短期回落，而服务和租金通胀仍顽固，市场反应也可能较为有限。
        </div>

        <SectionHeader num={4} title="热知识" subtitle="CPI 怎么影响你的资产" />
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 28 }}>
          {["能源和汽油价格", "住房租金", "食品价格", "服务消费及工资就业"].map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: C.surface, borderRadius: 10 }}>
              <span style={{ width: 22, height: 22, borderRadius: 7, background: C.brandLight, color: C.brand, fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</span>
              <span style={{ fontSize: 13, color: C.body }}>{item}</span>
            </div>
          ))}
        </div>
        <div style={{ height: 40 }} />
      </div>
    </div>
  );
}
