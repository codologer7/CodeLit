import { Terminal } from "lucide-react";
import { motion } from "framer-motion";

interface OutputPanelProps {
  output: string;
  error: string;
}

const OutputPanel = ({ output, error }: OutputPanelProps) => {
  const hasError = error.length > 0;
  const hasOutput = output.length > 0;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-secondary/30">
        <Terminal className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Output</span>
      </div>
      <div className="flex-1 p-4 terminal-bg overflow-auto font-mono text-sm">
        {!hasOutput && !hasError && (
          <span className="text-muted-foreground italic">Run your code to see output...</span>
        )}
        {hasError && (
          <motion.pre
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-destructive whitespace-pre-wrap"
          >
            {error}
          </motion.pre>
        )}
        {hasOutput && (
          <motion.pre
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-success whitespace-pre-wrap"
          >
            {output}
          </motion.pre>
        )}
      </div>
    </div>
  );
};

export default OutputPanel;
