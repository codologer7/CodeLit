import { Brain, Search, Wrench, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface AIPanelProps {
  explanation: string;
  fixedCode: string;
  originalCode: string;
  isLoading: boolean;
  onApplyFix: () => void;
  showFix: boolean;
}

const AIPanel = ({ explanation, fixedCode, originalCode, isLoading, onApplyFix, showFix }: AIPanelProps) => {
  const hasContent = explanation || fixedCode;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-secondary/30">
        <Sparkles className="h-4 w-4 text-primary" />
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">AI Assistant</span>
      </div>
      <div className="flex-1 p-4 overflow-auto space-y-4">
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 text-primary"
          >
            <Loader2 className="h-5 w-5 animate-spin" />
            <span className="text-sm animate-pulse">Analyzing your code...</span>
          </motion.div>
        )}

        {!hasContent && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-3">
            <Brain className="h-10 w-10 opacity-30" />
            <p className="text-sm text-center">
              Click <strong className="text-primary">Explain</strong> or <strong className="text-accent">Fix</strong> to get AI help
            </p>
          </div>
        )}

        <AnimatePresence>
          {explanation && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2 text-primary">
                <Brain className="h-4 w-4" />
                <span className="text-sm font-semibold">Explanation</span>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed">{explanation}</p>
            </motion.div>
          )}

          {showFix && fixedCode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2 text-accent">
                <Wrench className="h-4 w-4" />
                <span className="text-sm font-semibold">Suggested Fix</span>
              </div>

              <div className="space-y-2">
                <div className="rounded-md overflow-hidden border border-destructive/30">
                  <div className="px-3 py-1.5 bg-destructive/10 text-xs font-mono text-destructive">Before ❌</div>
                  <pre className="p-3 text-xs font-mono bg-card/50 text-foreground/70 overflow-x-auto whitespace-pre-wrap">{originalCode}</pre>
                </div>

                <div className="rounded-md overflow-hidden border border-success/30">
                  <div className="px-3 py-1.5 bg-success/10 text-xs font-mono text-success">After ✅</div>
                  <pre className="p-3 text-xs font-mono bg-card/50 text-foreground/70 overflow-x-auto whitespace-pre-wrap">{fixedCode}</pre>
                </div>
              </div>

              <button
                onClick={onApplyFix}
                className="flex items-center gap-2 px-4 py-2 rounded-md bg-accent/20 text-accent border border-accent/30 text-sm font-medium hover:bg-accent/30 transition-all hover:shadow-[0_0_15px_hsl(var(--accent)/0.3)]"
              >
                <Wrench className="h-4 w-4" />
                Apply Fix
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AIPanel;
