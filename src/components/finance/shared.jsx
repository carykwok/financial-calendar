import React from "react";
import { BulbOutlined } from "@ant-design/icons";
import { financeColors, financeTypography } from "../../antdTheme";

export const C = financeColors;
export const T = financeTypography;

const S = { fontFamily: "inherit" };

/* —————— 共用组件 —————— */

export function StatusTag({ published }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 500,
      color: published ? C.positive : C.caption,
      background: published ? C.brandLight : C.surface,
      borderRadius: 6, padding: "4px 10px", whiteSpace: "nowrap",
    }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: published ? C.positive : C.caption }} />
      {published ? "已公布" : "待公布"}
    </span>
  );
}

export function ImpactTag({ level }) {
  const m = { 高: "#DC2626", 中: "#D97706", 低: "#6B7280" };
  return <span style={{ fontSize: 10, fontWeight: 600, color: m[level] }}>{level}重要</span>;
}

export function AssetChip({ label, compact }) {
  return (
    <span style={{ fontSize: compact ? 10 : 11, color: C.muted, background: C.surface, borderRadius: 6, padding: `${compact ? 3 : 5}px ${compact ? 8 : 12}px`, whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

export function ModuleTitle({ children }) {
  return <h3 style={{ margin: "0 0 20px", fontSize: 16, fontWeight: 700, color: C.title, letterSpacing: 0.2 }}>{children}</h3>;
}

export function SectionHeader({ num, title, subtitle }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: C.title, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: C.brand, background: C.brandLight, borderRadius: 6, padding: "3px 10px", letterSpacing: 0.3 }}>{num}</span>
        {title}
      </h2>
      {subtitle && <p style={{ margin: "8px 0 0 0", fontSize: 13, color: C.muted, lineHeight: 1.5 }}>{subtitle}</p>}
    </div>
  );
}

export function InsightBar({ children, style }) {
  return (
    <div style={{ background: C.brandLight, borderRadius: 8, padding: "12px 16px", fontSize: 13, color: C.body, lineHeight: 1.65, ...style }}>
      {children}
    </div>
  );
}

export function CoreJudgmentCard({ children }) {
  return (
    <div style={{ background: C.brandLight, borderRadius: 8, padding: "14px 16px", marginBottom: 24, fontSize: 13, color: C.body, lineHeight: 1.7 }}>
      {children}
    </div>
  );
}

export function ImpactRow({ dir, label, assets }) {
  const color = dir === "up" ? C.positive : dir === "down" ? C.negative : C.muted;
  const arrow = dir === "up" ? "↑" : dir === "down" ? "↓" : "—";
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "10px 0", borderBottom: `1px solid ${C.divider}`, fontSize: 13 }}>
      <span style={{ fontWeight: 600, color, whiteSpace: "nowrap", minWidth: 64 }}>{arrow} {label}</span>
      <span style={{ color: C.muted }}>{assets}</span>
    </div>
  );
}

/* —————— 假期资金策略 —————— */
export function StrategyBlock() {
  const strategies = [
    {
      label: "稳健方案",
      short: "低风险",
      title: "闲钱稳住不空转",
      desc: "适合假期前不想承担波动、又希望资金连续计息的用户。",
      product: "京东小金库",
      badge: "98%基民持仓",
      rate: "1.78%",
      rateLabel: "近7日年化收益率",
      note: "今日 15:00 前买入，可直接享受 8 天收益",
      accent: "#4B9B5E",
    },
    {
      label: "进取方案",
      short: "中风险",
      title: "假期也观察弹性资产",
      desc: "适合能接受波动、关注离岸市场和成长资产节奏的用户。",
      product: "成长资产观察包",
      badge: "假期跟踪",
      rate: "3类",
      rateLabel: "重点资产线索",
      note: "关注港股科技、黄金和海外利率变化，节后再做确认。",
      accent: "#D97706",
    },
    {
      label: "资金在券商",
      short: "灵活",
      title: "不挪仓也能做管理",
      desc: "适合资金还在券商账户里、希望兼顾交易灵活性的用户。",
      product: "券商闲置资金工具",
      badge: "T+0/T+1",
      rate: "灵活",
      rateLabel: "交易账户资金管理",
      note: "优先确认可用、可取和节假日计息规则，避免影响交易安排。",
      accent: C.brand,
    },
  ];
  const [active, setActive] = React.useState(0);
  const item = strategies[active];

  return (
    <div style={{
      position: "relative",
      overflow: "hidden",
      borderRadius: 18,
      padding: "18px 16px 16px",
      background: "#FFF4E3",
      boxShadow: "inset 0 0 0 1px rgba(237,106,46,0.12)",
    }}>
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='720' height='520' viewBox='0 0 720 520' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Crect width='720' height='520' fill='%23FFF3E0'/%3E%3Ccircle cx='575' cy='82' r='86' fill='%23FFD38A' fill-opacity='.38'/%3E%3Ccircle cx='116' cy='412' r='130' fill='%23FFE5B5' fill-opacity='.58'/%3E%3Cpath d='M0 155C96 119 169 146 254 111C352 70 421 91 520 56C596 30 667 38 720 58V0H0V155Z' fill='%23DCEBFF' fill-opacity='.78'/%3E%3Cpath d='M33 370C128 322 246 346 338 304C467 245 576 278 720 220V520H0V390C10 383 22 376 33 370Z' fill='%23FFCF8A' fill-opacity='.42'/%3E%3Cpath d='M566 86h78a18 18 0 0 1 0 36h-78a18 18 0 1 1 0-36Z' fill='%23F05D2F' fill-opacity='.92'/%3E%3Ctext x='584' y='111' fill='white' font-family='Arial' font-size='22' font-weight='800'%3E51%3C/text%3E%3Cpath d='M92 92h58v58H92z' rx='14' fill='%23F05D2F' fill-opacity='.92'/%3E%3Cpath d='M111 82h20v25h-20z' fill='%23FFD15C'/%3E%3Cpath d='M108 110h26v15h-26z' fill='white' fill-opacity='.82'/%3E%3Cpath d='M96 235h86M112 259h54M552 356h96M568 382h62' stroke='%23F05D2F' stroke-opacity='.16' stroke-width='12' stroke-linecap='round'/%3E%3Ccircle cx='617' cy='178' r='7' fill='%23F05D2F' fill-opacity='.28'/%3E%3Ccircle cx='643' cy='205' r='5' fill='%23F8A820' fill-opacity='.42'/%3E%3Ccircle cx='74' cy='200' r='5' fill='%23F8A820' fill-opacity='.38'/%3E%3C/svg%3E")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        opacity: 0.95,
      }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,248,239,0.52))" }} />

      <div style={{ position: "relative", zIndex: 1, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.title }}>假期资金策略</div>
          <div style={{ marginTop: 3, fontSize: 11, color: C.muted }}>五一资金不闲置</div>
        </div>
        <span style={{ fontSize: 10, color: C.brand, background: "rgba(255,255,255,0.72)", borderRadius: 999, padding: "5px 9px", fontWeight: 700 }}>假期专属</span>
      </div>

      <div style={{
        position: "relative",
        zIndex: 1,
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: 0,
        marginBottom: 0,
        borderRadius: "18px 18px 0 0",
        background: "rgba(226,236,248,0.48)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.72)",
        overflow: "hidden",
      }}>
        {strategies.map((strategy, i) => {
          const selected = active === i;
          return (
            <button
              key={strategy.label}
              type="button"
              onClick={() => setActive(i)}
              style={{
                height: 48,
                minWidth: 0,
                padding: 0,
                border: "none",
                borderRadius: selected ? "18px 18px 0 0" : 0,
                background: selected ? "rgba(255,255,255,0.96)" : "transparent",
                color: selected ? C.title : "rgba(91,103,125,0.68)",
                fontSize: 15,
                fontWeight: 400,
                cursor: "pointer",
                fontFamily: "'Smiley Sans', 'PingFang SC', 'Noto Sans SC', sans-serif",
                boxShadow: selected ? "0 -8px 24px rgba(255,255,255,0.82), 12px 0 22px rgba(50,87,124,0.08), -12px 0 22px rgba(50,87,124,0.08)" : "inset 1px 0 0 rgba(255,255,255,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                textAlign: "center",
              }}
            >
              <span style={{
                display: "flex",
                width: "100%",
                height: "100%",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                lineHeight: 1,
                textAlign: "center",
                whiteSpace: "nowrap",
              }}>
                <span style={{ display: "block", width: "100%", textAlign: "center" }}>{strategy.label}</span>
                <span style={{ display: "block", marginTop: 8, width: 20, height: 4, borderRadius: 99, background: selected ? strategy.accent : "transparent" }} />
              </span>
            </button>
          );
        })}
      </div>

      <div style={{
        position: "relative",
        zIndex: 1,
        background: "rgba(255,255,255,0.96)",
        borderRadius: "0 0 16px 16px",
        padding: "18px 16px 16px",
        boxShadow: "0 16px 28px rgba(42,54,80,0.08)",
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 15, fontWeight: 800, color: C.title }}>{item.product}</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: item.accent, background: "rgba(248,249,251,0.9)", borderRadius: 6, padding: "3px 8px" }}>{item.short}</span>
            </div>
            <div style={{ fontSize: 12, color: C.muted, lineHeight: 1.55 }}>{item.title}，{item.desc}</div>
          </div>
          <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: C.brand, background: C.brandLight, borderRadius: 8, padding: "5px 10px" }}>{item.badge}</span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, marginTop: 6 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 7 }}>
              <span style={{ fontSize: 34, fontWeight: 900, color: "#E0442E", letterSpacing: -0.5, lineHeight: 1 }}>{item.rate}</span>
              <span style={{ fontSize: 13, color: C.muted }}>{item.rateLabel}</span>
            </div>
            <div style={{ fontSize: 11, color: C.caption }}>*{item.note}</div>
          </div>
          <button
            type="button"
            style={{
              flexShrink: 0,
              minWidth: 96,
              height: 40,
              padding: "0 16px",
              border: "none",
              borderRadius: 999,
              background: "linear-gradient(180deg, #F05D2F 0%, #E0442E 100%)",
              color: "#fff",
              fontSize: 13,
              fontWeight: 800,
              fontFamily: "inherit",
              boxShadow: "0 10px 18px rgba(224,68,46,0.22)",
              cursor: "pointer",
            }}
          >
            安排一笔
          </button>
        </div>
      </div>
    </div>
  );
}

export function IpoApplyCard({ item, reminded, onReminderToggle }) {
  const isEmpty = !item.name || item.name.includes("暂无");
  const isStock = item.type === "股票";
  const actionText = item.canApply ? "立即打新" : reminded ? "已提醒" : "提醒我";
  const priceLabel = isStock ? "价格/股" : "申购价格";
  const highlight = item.highlight ?? (
    isEmpty
      ? ""
      : isStock
        ? "聚焦电气设备制造，受益于智能电网和工业自动化需求提升。"
        : "债性保护与转股弹性兼具，适合关注低波动申购机会。"
  );
  const cardBg = isStock
    ? "linear-gradient(145deg, rgba(255,247,238,0.96) 0%, rgba(255,255,255,0.9) 46%, rgba(255,241,224,0.96) 100%)"
    : "linear-gradient(145deg, rgba(238,246,255,0.98) 0%, rgba(255,255,255,0.92) 48%, rgba(235,244,255,0.98) 100%)";
  const patternColor = isStock ? "rgba(180,90,18,0.16)" : "rgba(13,95,160,0.15)";

  return (
    <div style={{
      flex: 1,
      position: "relative",
      overflow: "hidden",
      background: cardBg,
      borderRadius: 16,
      padding: "16px 14px",
      minWidth: 0,
      minHeight: 236,
      display: "flex",
      flexDirection: "column",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.64)",
    }}>
      <div style={{
        position: "absolute",
        top: 0,
        right: 0,
        width: "58%",
        height: "48%",
        pointerEvents: "none",
        backgroundImage: isStock
          ? `radial-gradient(circle at 88% 12%, ${patternColor} 0 34px, transparent 35px), linear-gradient(120deg, transparent 0 52%, ${patternColor} 52% 53%, transparent 53%), linear-gradient(35deg, transparent 0 58%, ${patternColor} 58% 59%, transparent 59%)`
          : `radial-gradient(circle at 88% 18%, ${patternColor} 0 30px, transparent 31px), linear-gradient(90deg, transparent 0 58%, ${patternColor} 58% 59%, transparent 59%), repeating-linear-gradient(135deg, transparent 0 18px, ${patternColor} 19px 20px, transparent 21px 38px)`,
        opacity: 0.28,
      }} />
      <div style={{ position: "absolute", right: -18, top: 14, width: 76, height: 76, borderRadius: 22, border: `1px solid ${patternColor}`, opacity: 0.2, transform: "rotate(-12deg)", pointerEvents: "none" }} />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 14 }}>
        <div style={{ fontSize: 15, fontWeight: 800, color: item.typeColor }}>{item.type}</div>
        <span style={{ flexShrink: 0, fontSize: 10, fontWeight: 700, color: item.statusColor, background: item.statusBg, borderRadius: 999, padding: "4px 10px" }}>{item.status}</span>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 12, minWidth: 0 }}>
        <span style={{ fontSize: 16, fontWeight: 800, color: C.title, lineHeight: 1.25, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</span>
        <span style={{ fontSize: 11, color: C.caption, whiteSpace: "nowrap" }}>{item.code}</span>
      </div>

      <div style={{ fontSize: 11, color: C.caption, marginBottom: 4 }}>{priceLabel}</div>
      <div style={{ fontSize: 18, fontWeight: 800, color: C.title, marginBottom: 12 }}>{item.price}</div>

      {!isEmpty && (
        <div style={{
          height: 42,
          marginBottom: 14,
          padding: "7px 10px",
          borderRadius: 10,
          background: "#fff",
          border: `1px solid ${C.divider}`,
          color: C.muted,
          fontSize: 11,
          lineHeight: 1.25,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          textAlign: "center",
          overflow: "hidden",
        }}>
          <BulbOutlined style={{ flexShrink: 0, color: item.typeColor, fontSize: 12 }} />
          <span style={{ maxHeight: 28, overflow: "hidden" }}>{highlight}</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => { if (!item.canApply) onReminderToggle?.(item); }}
        style={{
          width: "100%",
          marginTop: "auto",
          padding: "10px 0",
          borderRadius: 999,
          fontWeight: 700,
          fontSize: 13,
          cursor: "pointer",
          fontFamily: "inherit",
          border: item.canApply ? "none" : `1px solid ${item.typeColor}`,
          background: item.canApply ? item.typeColor : "transparent",
          color: item.canApply ? "#fff" : item.typeColor,
        }}
      >
        {actionText}
      </button>
      </div>
    </div>
  );
}

export function MiniChartPlaceholder({ title, direction, desc }) {
  const color = direction === "up" ? C.positive : direction === "down" ? C.negative : C.caption;
  const arrow = direction === "up" ? "↑" : direction === "down" ? "↓" : "→";
  return (
    <div style={{ background: C.surface, borderRadius: 10, padding: "16px 14px", flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: C.title, marginBottom: 10 }}>{title}</div>
      <svg width="100%" height="36" viewBox="0 0 100 36" preserveAspectRatio="none">
        {direction === "up" && <polyline points="0,28 20,24 40,19 60,15 80,10 100,6" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />}
        {direction === "down" && <polyline points="0,8 20,12 40,17 60,21 80,26 100,30" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />}
        {direction === "flat" && <polyline points="0,18 20,16 40,20 60,17 80,19 100,18" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" />}
      </svg>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{arrow}</span>
        <span style={{ fontSize: 11, color: C.muted }}>{desc}</span>
      </div>
    </div>
  );
}
