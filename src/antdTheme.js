import { theme } from "antd";

export const financeColors = {
  bg: "#FFFFFF",
  surface: "#F8F9FB",
  surfaceElevated: "#FFFFFF",
  brand: "#ED6A2E",
  brandHover: "#F17F4C",
  brandActive: "#D95A22",
  brandLight: "#FFF8F4",
  title: "#0F1117",
  body: "#3A3F4B",
  muted: "#6A7180",
  caption: "#949CAB",
  positive: "#ED6A2E",
  negative: "#4B9B5E",
  warning: "#D97706",
  error: "#DC2626",
  info: "#5B8DEF",
  divider: "#EEF0F4",
};

export const financeTypography = {
  fontFamily: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Segoe UI', sans-serif",
  headingFamily: "'Smiley Sans', 'Noto Serif SC', 'STSong', serif",
};

export const antdAppConfig = {
  componentSize: "middle",
  variant: "outlined",
};

const antdTheme = {
  algorithm: theme.defaultAlgorithm,
  cssVar: {
    prefix: "finance",
    key: "finance-calendar",
  },
  token: {
    colorPrimary: financeColors.brand,
    colorPrimaryHover: financeColors.brandHover,
    colorPrimaryActive: financeColors.brandActive,
    colorInfo: financeColors.info,
    colorSuccess: financeColors.negative,
    colorWarning: financeColors.warning,
    colorError: financeColors.error,
    colorBgBase: financeColors.bg,
    colorBgContainer: financeColors.surface,
    colorBgElevated: financeColors.surfaceElevated,
    colorFillSecondary: "#F3F5F8",
    colorFillTertiary: financeColors.surface,
    colorTextBase: "#1A1D28",
    colorText: financeColors.body,
    colorTextHeading: financeColors.title,
    colorTextSecondary: financeColors.muted,
    colorTextTertiary: financeColors.caption,
    colorBorder: financeColors.divider,
    colorBorderSecondary: financeColors.divider,
    borderRadius: 14,
    borderRadiusLG: 14,
    borderRadiusSM: 8,
    controlHeight: 38,
    controlHeightSM: 30,
    controlHeightLG: 44,
    fontFamily: financeTypography.fontFamily,
    fontSize: 14,
    lineHeight: 1.55,
  },
  components: {
    Segmented: {
      trackBg: "#F0F2F5",
      itemColor: "#6B7280",
      itemHoverColor: "#1A1D28",
      itemSelectedBg: financeColors.brand,
      itemSelectedColor: "#FFFFFF",
      trackPadding: 4,
    },
    Button: {
      borderRadius: 999,
      controlHeight: 38,
      fontWeight: 600,
      primaryShadow: "none",
    },
    Card: {
      colorBgContainer: financeColors.surface,
      borderRadiusLG: 14,
      boxShadowTertiary: "none",
    },
    Tag: {
      borderRadiusSM: 6,
      defaultBg: financeColors.surface,
    },
    Alert: { borderRadiusLG: 12 },
    Message: {
      contentBg: financeColors.surfaceElevated,
      contentPadding: "8px 14px",
    },
  },
};

export default antdTheme;
