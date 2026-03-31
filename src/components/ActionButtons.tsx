import { Play, Brain, Zap, Trash2, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface ActionButtonsProps {
  onRun: () => void;
  onExplain: () => void;
  onFix: () => void;
  onClear: () => void;
  isLoading: boolean;
  loadingAction: string | null;
}

const ActionButtons = ({ onRun, onExplain, onFix, onClear, isLoading, loadingAction }: ActionButtonsProps) => {
  const buttons = [
    {
      label: "Run",
      icon: Play,
      action: onRun,
      key: "run",
      className: "bg-success/20 text-success hover:bg-success/30 border-success/30",
      glowClass: "hover:shadow-[0_0_15px_hsl(var(--success)/0.3)]",
    },
    {
      label: "Explain",
      icon: Brain,
      action: onExplain,
      key: "explain",
      className: "bg-primary/20 text-primary hover:bg-primary/30 border-primary/30",
      glowClass: "hover:shadow-[0_0_15px_hsl(var(--primary)/0.3)]",
    },
    {
      label: "Fix",
      icon: Zap,
      action: onFix,
      key: "fix",
      className: "bg-accent/20 text-accent hover:bg-accent/30 border-accent/30",
      glowClass: "hover:shadow-[0_0_15px_hsl(var(--accent)/0.3)]",
    },
    {
      label: "Clear",
      icon: Trash2,
      action: onClear,
      key: "clear",
      className: "bg-destructive/20 text-destructive hover:bg-destructive/30 border-destructive/30",
      glowClass: "",
    },
  ];

  return (
    <div className="flex items-center gap-2 px-4 py-2 border-y border-border bg-card/50">
      {buttons.map((btn, i) => (
        <motion.button
          key={btn.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          onClick={btn.action}
          disabled={isLoading}
          className={`flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition-all duration-200 disabled:opacity-50 ${btn.className} ${btn.glowClass}`}
        >
          {isLoading && loadingAction === btn.key ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <btn.icon className="h-4 w-4" />
          )}
          {btn.label}
        </motion.button>
      ))}
    </div>
  );
};

export default ActionButtons;
