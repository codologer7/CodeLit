import { BookOpen, TrendingUp, AlertTriangle, ChevronRight, X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { MentorInsight } from "@/services/api";

interface MentorPanelProps {
  insights: MentorInsight[];
  isLoading: boolean;
  open: boolean;
  onToggle: () => void;
}

const MentorPanel = ({ insights, isLoading, open, onToggle }: MentorPanelProps) => {
  return (
    <>
      <button
        onClick={onToggle}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 px-1.5 py-6 rounded-l-lg bg-accent/20 border border-r-0 border-accent/30 text-accent hover:bg-accent/30 transition-all"
      >
        <ChevronRight className="h-4 w-4 rotate-180" />
        <span className="text-xs [writing-mode:vertical-lr] rotate-180 mt-2 font-medium">Mentor</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: 300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 300, opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="fixed right-0 top-0 h-full w-72 z-50 bg-card border-l border-border shadow-2xl p-4 flex flex-col"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-accent" />
                <span className="font-semibold text-sm text-foreground">AI Mentor</span>
              </div>
              <button onClick={onToggle} className="p-1 hover:bg-secondary rounded">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="space-y-3 flex-1">
              {isLoading && (
                <div className="flex items-center gap-2 text-accent">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-xs">Analyzing your code...</span>
                </div>
              )}
              {!isLoading && insights.length === 0 && (
                <p className="text-xs text-muted-foreground text-center mt-8">
                  Run your code to get personalized mentor insights
                </p>
              )}
              {insights.map((insight, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-3 rounded-lg bg-secondary/50 border border-border"
                >
                  <div className="flex items-start gap-2">
                    {insight.type === "warning" ? (
                      <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0 text-warning" />
                    ) : (
                      <TrendingUp className="h-4 w-4 mt-0.5 flex-shrink-0 text-accent" />
                    )}
                    <p className="text-xs text-foreground/80">{insight.message}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground text-center mt-4">
              Insights update each time you run code
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MentorPanel;
