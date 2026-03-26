import { useEffect, useRef, useCallback } from "react";
import { Drawer } from "antd";
import Editor, { type Monaco } from "@monaco-editor/react";
import type { editor as monacoEditor } from "monaco-editor";
import { useYamlViewer } from "./YamlViewerContext";
import { useAppTheme } from "../theme/ThemeContext";

export function YamlDrawer() {
  const { state, yamlContent, closeViewer } = useYamlViewer();
  const { isDark } = useAppTheme();
  const editorRef = useRef<monacoEditor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<monacoEditor.IEditorDecorationsCollection | null>(null);
  const drawerReadyRef = useRef(false);
  const highlightRef = useRef<{ start: number; end: number } | null>(null);

  const handleEditorMount = useCallback(
    (editor: monacoEditor.IStandaloneCodeEditor, monaco: Monaco) => {
      editorRef.current = editor;

      monaco.editor.defineTheme("yaml-dark", {
        base: "vs-dark",
        inherit: true,
        rules: [],
        colors: {
          "editor.background": "#0d1117",
          "editorLineNumber.foreground": "#484f58",
          "editorLineNumber.activeForeground": "#e6edf3",
        },
      });

      monaco.editor.defineTheme("yaml-light", {
        base: "vs",
        inherit: true,
        rules: [],
        colors: {
          "editor.background": "#ffffff",
        },
      });

      monaco.editor.setTheme(isDark ? "yaml-dark" : "yaml-light");
    },
    [isDark],
  );

  useEffect(() => {
    if (!editorRef.current) return;
    const monaco = (window as unknown as { monaco?: Monaco }).monaco;
    if (monaco) {
      monaco.editor.setTheme(isDark ? "yaml-dark" : "yaml-light");
    }
  }, [isDark]);

  const applyDecorations = useCallback((start: number, end: number) => {
    const editor = editorRef.current;
    if (!editor) return;

    if (decorationsRef.current) {
      decorationsRef.current.clear();
    }

    decorationsRef.current = editor.createDecorationsCollection(
      Array.from({ length: end - start + 1 }, (_, i) => ({
        range: {
          startLineNumber: start + i,
          startColumn: 1,
          endLineNumber: start + i,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: "yaml-highlight-line",
          glyphMarginClassName: "yaml-highlight-glyph",
          overviewRuler: {
            color: "#58a6ff",
            position: 1 as monacoEditor.OverviewRulerLane,
          },
        },
      })),
    );

    editor.layout();
    editor.revealLineInCenter(start);
  }, []);

  useEffect(() => {
    if (state.highlightStart != null && state.highlightEnd != null) {
      highlightRef.current = { start: state.highlightStart, end: state.highlightEnd };
    } else {
      highlightRef.current = null;
    }

    if (!state.open) {
      drawerReadyRef.current = false;
      return;
    }

    if (drawerReadyRef.current && highlightRef.current) {
      applyDecorations(highlightRef.current.start, highlightRef.current.end);
    }
  }, [state.open, state.highlightStart, state.highlightEnd, applyDecorations]);

  const handleAfterOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        drawerReadyRef.current = true;
        const editor = editorRef.current;
        if (editor) {
          editor.layout();
          if (highlightRef.current) {
            applyDecorations(highlightRef.current.start, highlightRef.current.end);
          }
        }
      } else {
        drawerReadyRef.current = false;
      }
    },
    [applyDecorations],
  );

  return (
    <Drawer
      title="Role Manifest (YAML)"
      placement="right"
      width={680}
      open={state.open}
      onClose={closeViewer}
      afterOpenChange={handleAfterOpenChange}
      destroyOnClose={false}
      styles={{
        body: {
          padding: 0,
          overflow: "hidden",
        },
      }}
    >
      <Editor
        height="100%"
        language="yaml"
        value={yamlContent}
        theme={isDark ? "yaml-dark" : "yaml-light"}
        onMount={handleEditorMount}
        options={{
          readOnly: true,
          minimap: { enabled: true, scale: 2 },
          fontSize: 13,
          lineHeight: 22,
          scrollBeyondLastLine: false,
          wordWrap: "on",
          renderLineHighlight: "none",
          glyphMargin: true,
          folding: true,
          lineNumbersMinChars: 4,
          scrollbar: {
            verticalScrollbarSize: 8,
            horizontalScrollbarSize: 8,
          },
          padding: { top: 8, bottom: 8 },
          domReadOnly: true,
        }}
      />
    </Drawer>
  );
}
