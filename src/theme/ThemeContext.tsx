import { createContext, useContext, useState, useCallback, useMemo } from "react";
import { ConfigProvider } from "antd";
import { darkTheme, lightTheme, SEMANTIC_COLORS, LIGHT_SEMANTIC_COLORS } from "./themeConfig";
import type { VerbCategory } from "../types";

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

  const value = useMemo<ThemeContextValue>(
    () => ({ isDark, toggle, verbColor, semantic }),
    [isDark, toggle, verbColor, semantic],
  );

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider
        theme={isDark ? darkTheme : lightTheme}
        renderEmpty={() => (
          <div style={{ textAlign: "center", padding: 40, opacity: 0.45 }}>
            Нет данных
          </div>
        )}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
}
