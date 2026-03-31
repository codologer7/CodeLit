import { useState, useCallback } from "react";
import { toast } from "@/hooks/use-toast";
import { useTheme } from "@/hooks/use-theme";
import Navbar from "@/components/Navbar";
import CodeEditor from "@/components/CodeEditor";
import ActionButtons from "@/components/ActionButtons";
import OutputPanel from "@/components/OutputPanel";
import AIPanel from "@/components/AIPanel";
import MentorPanel from "@/components/MentorPanel";
import { runCode, explainCode, fixCode, getMentorInsights } from "@/services/api";
import type { MentorInsight } from "@/services/api";

const DEFAULT_CODE: Record<string, string> = {
  c: `// Welcome to CodeLit! Try running this code 🚀
#include <stdio.h>

int main() {
    printf("Hello from CodeLit!\\n");
    return 0;
}`,
  cpp: `// Welcome to CodeLit! Try running this code 🚀
#include <iostream>
using namespace std;

int main() {
    cout << "Hello from CodeLit!" << endl;
    return 0;
}`,
  python: `# Welcome to CodeLit! Try running this code 🚀
name = "CodeLit"
print("Hello from " + name)

# Try this buggy code:
# print(message)  # ← uncomment to see AI help!`,
  java: `// Welcome to CodeLit! Try running this code 🚀
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from CodeLit!");
    }
}`,
  html: `<!-- Welcome to CodeLit! Try running this code 🚀 -->
<!DOCTYPE html>
<html>
<head><title>CodeLit</title></head>
<body>
  <h1>Hello from CodeLit!</h1>
</body>
</html>`,
  css: `/* Welcome to CodeLit! Try running this code 🚀 */
body {
  background-color: #1a1a2e;
  color: #00d2ff;
  font-family: 'JetBrains Mono', monospace;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}`,
  javascript: `// Welcome to CodeLit! Try running this code 🚀
const name = "CodeLit";
console.log("Hello from " + name);

// Try this buggy code:
// console.log(message);  // ← uncomment to see AI help!`,
};

const Index = () => {
  const { isDark, toggleTheme } = useTheme();
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE.javascript);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [explanation, setExplanation] = useState("");
  const [fixedCode, setFixedCode] = useState("");
  const [originalCode, setOriginalCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [showFix, setShowFix] = useState(false);
  const [mentorInsights, setMentorInsights] = useState<MentorInsight[]>([]);
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorOpen, setMentorOpen] = useState(false);

  const handleLanguageChange = useCallback((lang: string) => {
    setLanguage(lang);
    setCode(DEFAULT_CODE[lang] || "");
    setOutput("");
    setError("");
    setExplanation("");
    setFixedCode("");
    setShowFix(false);
    setMentorInsights([]);
  }, []);

  const updateMentor = useCallback(async (currentCode: string, lang: string, err?: string, out?: string) => {
    setMentorLoading(true);
    try {
      const result = await getMentorInsights(currentCode, lang, err, out);
      if (!result.error && result.insights) {
        setMentorInsights(result.insights);
      }
    } catch {
      // Mentor is non-critical, fail silently
    } finally {
      setMentorLoading(false);
    }
  }, []);

  const handleRun = useCallback(async () => {
    setIsLoading(true);
    setLoadingAction("run");
    setExplanation("");
    setFixedCode("");
    setShowFix(false);
    try {
      const result = await runCode(code, language);
      if (result.success) {
        setOutput(result.output || "");
        setError("");
        updateMentor(code, language, undefined, result.output);
      } else {
        setOutput("");
        setError(result.error || "Unknown error");
        updateMentor(code, language, result.error);
      }
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" });
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  }, [code, language, updateMentor]);

  const handleExplain = useCallback(async () => {
    setIsLoading(true);
    setLoadingAction("explain");
    setShowFix(false);
    try {
      const runResult = await runCode(code, language);
      if (runResult.success) {
        setOutput(runResult.output || "");
        setError("");
      } else {
        setOutput("");
        setError(runResult.error || "");
      }
      const result = await explainCode(code, runResult.error || "", language);
      if (result.error) {
        toast({ title: "AI Error", description: result.error, variant: "destructive" });
      } else {
        setExplanation(result.explanation);
      }
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" });
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  }, [code, language]);

  const handleFix = useCallback(async () => {
    setIsLoading(true);
    setLoadingAction("fix");
    setOriginalCode(code);
    try {
      const result = await fixCode(code, language, error);
      if (result.error) {
        toast({ title: "AI Error", description: result.error, variant: "destructive" });
      } else {
        setFixedCode(result.fixedCode);
        setShowFix(true);
        setExplanation("⚡ AI has analyzed your code and generated a fix. Review the changes below.");
      }
    } catch (e) {
      toast({ title: "Error", description: (e as Error).message, variant: "destructive" });
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  }, [code, language, error]);

  const handleClear = useCallback(() => {
    setCode("");
    setOutput("");
    setError("");
    setExplanation("");
    setFixedCode("");
    setShowFix(false);
  }, []);

  const handleApplyFix = useCallback(() => {
    setCode(fixedCode);
    setShowFix(false);
    setFixedCode("");
    setExplanation("✅ Fix applied! Run your code to verify.");
  }, [fixedCode]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <Navbar
        language={language}
        onLanguageChange={handleLanguageChange}
        isDark={isDark}
        onToggleTheme={toggleTheme}
      />

      <ActionButtons
        onRun={handleRun}
        onExplain={handleExplain}
        onFix={handleFix}
        onClear={handleClear}
        isLoading={isLoading}
        loadingAction={loadingAction}
      />

      <div className="flex-1 flex min-h-0">
        <div className="flex-[6] flex flex-col min-h-0 border-r border-border">
          <CodeEditor code={code} onChange={setCode} language={language} isDark={isDark} />
        </div>

        <div className="flex-[4] flex flex-col min-h-0">
          <div className="flex-1 min-h-0 border-b border-border overflow-hidden">
            <OutputPanel output={output} error={error} />
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <AIPanel
              explanation={explanation}
              fixedCode={fixedCode}
              originalCode={originalCode}
              isLoading={isLoading}
              onApplyFix={handleApplyFix}
              showFix={showFix}
            />
          </div>
        </div>
      </div>

      <MentorPanel
        insights={mentorInsights}
        isLoading={mentorLoading}
        open={mentorOpen}
        onToggle={() => setMentorOpen((p) => !p)}
      />
    </div>
  );
};

export default Index;
