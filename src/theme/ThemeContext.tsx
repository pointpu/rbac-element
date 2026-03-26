import { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { ConfigProvider } from "antd";
import { darkTheme, lightTheme, SEMANTIC_COLORS, LIGHT_SEMANTIC_COLORS } from "./themeConfig";
import type { VerbCategory } from "../types";

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

interface ThemeContextValue {
  isDark: boolean;
  toggle: () => void;
  verbColor: (category: VerbCategory | undefined) => string;
  semantic: typeof SEMANTIC_COLORS;
}

const ThemeContext = createContext<ThemeContextValue>(null!);

export function useAppTheme() {
  return useContext(ThemeContext);
}

/**
 * Module-level accessors so portal-rendered components (antd Popover)
 * can read theme values without React context.
 */
let _currentSemantic: typeof SEMANTIC_COLORS = SEMANTIC_COLORS;
let _currentVerbColor: (cat: VerbCategory | undefined) => string = () => SEMANTIC_COLORS.other;

export function getSemanticColors() {
  return _currentSemantic;
}

export function getVerbColor(category: VerbCategory | undefined) {
  return _currentVerbColor(category);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  const toggle = useCallback(() => setIsDark((v) => !v), []);

  const semantic = isDark ? SEMANTIC_COLORS : LIGHT_SEMANTIC_COLORS;

  const verbColor = useCallback(
    (category: VerbCategory | undefined) => {
      const colors = isDark ? SEMANTIC_COLORS : LIGHT_SEMANTIC_COLORS;
      if (!category) return colors.other;
      return colors[category];
    },
    [isDark],
  );

  useEffect(() => {
    _currentSemantic = semantic;
    _currentVerbColor = verbColor;
  }, [semantic, verbColor]);

  const value = useMemo<ThemeContextValue>(
    () => ({ isDark, toggle, verbColor, semantic }),
    [isDark, toggle, verbColor, semantic],
  );

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider
        theme={isDark ? darkTheme : lightTheme}
        renderEmpty={() => <div style={{ textAlign: "center", padding: 40, opacity: 0.45 }}>Нет данных</div>}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}
