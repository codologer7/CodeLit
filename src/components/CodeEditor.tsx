import Editor from "@monaco-editor/react";

const monacoLanguageMap: Record<string, string> = {
  c: "c",
  cpp: "cpp",
  python: "python",
  java: "java",
  html: "html",
  css: "css",
  javascript: "javascript",
};

const fileExtMap: Record<string, string> = {
  c: "c",
  cpp: "cpp",
  python: "py",
  java: "java",
  html: "html",
  css: "css",
  javascript: "js",
};

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  language: string;
  isDark?: boolean;
}

const CodeEditor = ({ code, onChange, language, isDark = true }: CodeEditorProps) => {
  return (
    <div className="flex-1 min-h-0 border border-border rounded-lg overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 bg-secondary/50 border-b border-border">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-destructive/80" />
          <div className="w-3 h-3 rounded-full bg-warning/80" />
          <div className="w-3 h-3 rounded-full bg-success/80" />
        </div>
        <span className="text-xs font-mono text-muted-foreground ml-2">
          main.{fileExtMap[language] || "txt"}
        </span>
      </div>
      <Editor
        height="100%"
        language={monacoLanguageMap[language] || language}
        value={code}
        onChange={(val) => onChange(val || "")}
        theme={isDark ? "vs-dark" : "light"}
        options={{
          fontSize: 14,
          fontFamily: "'JetBrains Mono', monospace",
          minimap: { enabled: false },
          padding: { top: 16 },
          scrollBeyondLastLine: false,
          renderLineHighlight: "gutter",
          cursorBlinking: "smooth",
          smoothScrolling: true,
          lineNumbers: "on",
          roundedSelection: true,
          automaticLayout: true,
        }}
      />
    </div>
  );
};

export default CodeEditor;
