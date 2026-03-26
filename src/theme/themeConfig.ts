import type { ThemeConfig } from "antd";
import { theme } from "antd";

export const SEMANTIC_COLORS = {
  read: "#58a6ff",
  write: "#d29922",
  delete: "#f85149",
  other: "#bc8cff",
  accent: "#6383ff",
  warning: "#e6a700",
  muted: "#484f58",
};

export const darkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: SEMANTIC_COLORS.accent,
    colorBgContainer: "#161b22",
    colorBgElevated: "#1c2128",
    colorBgLayout: "#0d1117",
    colorBorder: "#30363d",
    colorBorderSecondary: "#21262d",
    colorText: "#e6edf3",
    colorTextSecondary: "#8b949e",
    colorTextTertiary: "#484f58",
    colorError: SEMANTIC_COLORS.delete,
    colorWarning: SEMANTIC_COLORS.warning,
    borderRadius: 8,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    fontFamilyCode:
      '"JetBrains Mono", "Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
    fontSize: 14,
  },
  components: {
    Layout: {
      bodyBg: "#0d1117",
      headerBg: "#0d1117",
    },
    Table: {
      headerBg: "#161b22",
      rowHoverBg: "rgba(136, 153, 180, 0.06)",
      borderColor: "#30363d",
      cellPaddingBlock: 8,
      cellPaddingInline: 12,
    },
    Collapse: {
      headerBg: "#13171e",
      contentBg: "#161b22",
    },
    Select: {
      optionSelectedBg: "rgba(99, 131, 255, 0.15)",
    },
    Popover: {
      colorBgElevated: "#1c2128",
    },
    Tag: {
      defaultBg: "rgba(110, 118, 129, 0.16)",
    },
    Card: {
      colorBgContainer: "#13171e",
    },
  },
};

export const lightTheme: ThemeConfig = {
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: "#4f6bde",
    borderRadius: 8,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif',
    fontFamilyCode:
      '"JetBrains Mono", "Fira Code", "Cascadia Code", ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace',
    fontSize: 14,
  },
  components: {
    Table: {
      cellPaddingBlock: 8,
      cellPaddingInline: 12,
    },
  },
};

export const LIGHT_SEMANTIC_COLORS = {
  read: "#0969da",
  write: "#9a6700",
  delete: "#cf222e",
  other: "#8250df",
  accent: "#4f6bde",
  warning: "#bf8700",
  muted: "#8c959f",
};
