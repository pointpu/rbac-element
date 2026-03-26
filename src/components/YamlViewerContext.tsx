import { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";

interface YamlViewerState {
  open: boolean;
  highlightStart: number | null;
  highlightEnd: number | null;
}

interface YamlViewerContextValue {
  state: YamlViewerState;
  yamlContent: string;
  openViewer: (lineStart: number, lineEnd: number) => void;
  closeViewer: () => void;
}

const YamlViewerContext = createContext<YamlViewerContextValue>(null!);

export function useYamlViewer() {
  return useContext(YamlViewerContext);
}

/**
 * Module-level opener so portal-rendered components (antd Popover)
 * can trigger the drawer without React context access.
 */
let _moduleOpenViewer: ((start: number, end: number) => void) | null = null;

export function openYamlViewerGlobal(lineStart: number, lineEnd: number) {
  _moduleOpenViewer?.(lineStart, lineEnd);
}

export function YamlViewerProvider({ yamlContent, children }: { yamlContent: string; children: React.ReactNode }) {
  const [state, setState] = useState<YamlViewerState>({
    open: false,
    highlightStart: null,
    highlightEnd: null,
  });

  const openViewer = useCallback((lineStart: number, lineEnd: number) => {
    setState({ open: true, highlightStart: lineStart, highlightEnd: lineEnd });
  }, []);

  const closeViewer = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  useEffect(() => {
    _moduleOpenViewer = openViewer;
    return () => {
      _moduleOpenViewer = null;
    };
  }, [openViewer]);

  const value = useMemo<YamlViewerContextValue>(
    () => ({ state, yamlContent, openViewer, closeViewer }),
    [state, yamlContent, openViewer, closeViewer],
  );

  return <YamlViewerContext.Provider value={value}>{children}</YamlViewerContext.Provider>;
}
