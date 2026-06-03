import React from "react";
import { ArrowRightOutlined, LeftOutlined } from "@ant-design/icons";
import { C, StatusTag, SectionHeader, MiniChartPlaceholder } from "./shared";

export default function PostAnnouncement({ onBack }) {
  return (
    <div style={{ background: "#fff", minHeight: "100%" }}>
      <div style={{ padding: "24px 20px 20px" }}>
        <button onClick={onBack} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none", padding: "4px 0", marginBottom: 18, cursor: "pointer", color: C.brand, fontWeight: 500, fontSize: 13, fontFamily: "inherit" }}>
          <LeftOutlined style={{ fontSize: 10 }} />
          财经日历
        </button>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div style={{ fontSize: 12, color: C.caption, marginBottom: 6 }}>美国劳工部 · 已于 20:30 公布</div>
            <h1 style={{ fontSize: 26, fontWeight: 800, color: C.title, lineHeight: 1.25, margin: 0 }}>美国 CPI 数据解读</h1>
          </div>
          <div style={{ flexShrink: 0, marginTop: 20 }}><StatusTag published /></div>
        </div>
      </div>

      <div style={{ height: 1, background: C.divider, marginBottom: 24 }} />

      <div style={{ padding: "0 20px" }}>
        <SectionHeader num={1} title="公布后怎么看" subtitle="实际数据如何，对市场意味着什么" />

        {/* 三项关键结论 */}
        <div style={{ background: C.surface, borderRadius: 14, padding: 20, marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: C.caption, marginBottom: 16 }}>三项关键结论</div>
          {[
            { n: "①", c: C.positive, bg: C.brandLight, label: "实际公布值", val: "3.1%", sub: "同比 CPI" },
            { n: "②", c: "#D97706", bg: "#FFFBEB", label: "与预期相比", val: "高于预期 +0.6pct", sub: "预期 2.5%" },
            { n: "③", c: C.negative, bg: "#F2FBF4", label: "降息预期影响", val: "降息预期降温", sub: "" },
          ].map((item, i) => {
            return (
              <div key={i}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: item.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <span style={{ fontSize: 18, fontWeight: 800, color: item.c }}>{item.n}</span>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: C.caption, marginBottom: 2 }}>{item.label}</div>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span style={{ fontSize: 22, fontWeight: 800, color: C.title }}>{item.val}</span>
                      {item.sub && <span style={{ fontSize: 12, color: C.caption }}>{item.sub}</span>}
                    </div>
                  </div>
                </div>
                {i < 2 && <div style={{ height: 1, background: C.divider, margin: "12px 0" }} />}
              </div>
            );
          })}
        </div>

        {/* 前后对比 */}
        <div style={{ display: "flex", marginBottom: 28 }}>
          <div style={{ flex: 1, background: C.surface, borderRadius: "10px 0 0 10px", padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.negative, marginBottom: 6 }}>DATA 前</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.title, marginBottom: 4 }}>利率高位维持</div>
            <div style={{ fontSize: 12, color: C.muted }}>市场担忧通胀粘性，降息推迟</div>
          </div>
          <div style={{ width: 24, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color: C.caption }}><ArrowRightOutlined style={{ fontSize: 12 }} /></div>
          <div style={{ flex: 1, background: C.surface, borderRadius: "0 10px 10px 0", padding: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: C.positive, marginBottom: 6 }}>DATA 后</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.title, marginBottom: 4 }}>降息预期升温</div>
            <div style={{ fontSize: 12, color: C.muted }}>通胀超预期回落，风险资产受益</div>
          </div>
        </div>

        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, marginBottom: 28 }}>
          美国最新公布的 CPI 低于市场预期，不只是油价这些波动项在降，连更核心的通胀（服务、房租）也开始松动。<strong style={{ color: C.body }}>通胀在变温和，不再那么顽固了。</strong>
        </p>

        <SectionHeader num={2} title="公布后资产表现" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 28 }}>
          <MiniChartPlaceholder title="美债收益率" direction="down" desc="降息预期升温" />
          <MiniChartPlaceholder title="科技股" direction="up" desc="估值改善，成长受益" />
          <MiniChartPlaceholder title="黄金" direction="up" desc="实际利率下行" />
          <MiniChartPlaceholder title="美元指数" direction="down" desc="利率吸引力降低" />
        </div>

        <SectionHeader num={3} title="市场深度解读" />
        <div style={{ background: C.surface, borderRadius: 14, padding: 18, marginBottom: 28, fontSize: 13, color: C.muted, lineHeight: 1.7 }}>
          当 CPI 低于预期，市场通常经历三个阶段：
          <br /><br /><strong style={{ color: C.body }}>第一阶段</strong> 债券市场快速反应，10 年期美债收益率下跌；
          <br /><br /><strong style={{ color: C.body }}>第二阶段</strong> 股票市场跟进，利率敏感的成长股和科技股明显上涨；
          <br /><br /><strong style={{ color: C.body }}>第三阶段</strong> 外汇市场，美元走弱，黄金走强。
        </div>

        <SectionHeader num={4} title="机构精华观点" />
        <div style={{ marginBottom: 32 }}>
          {[
            { abbr: "GS", name: "高盛研究", view: "CPI 回落速度超预期，维持年内两次降息判断。" },
            { abbr: "C", name: "花旗银行", view: "有助于降低市场对通胀粘性的担忧，科技成长受益。" },
            { abbr: "JP", name: "摩根大通", view: "若后续就业数据也走弱，降息窗口可能提前至 9 月。" },
          ].map((inst, i) => (
            <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#1A1D28", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#fff" }}>{inst.abbr}</span>
              </div>
              <div style={{ flex: 1, padding: "4px 0" }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.title, marginBottom: 3 }}>{inst.name}</div>
                <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{inst.view}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ height: 40 }} />
      </div>
    </div>
  );
}
