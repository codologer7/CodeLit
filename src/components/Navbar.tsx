import { useState } from "react";
import { Code2, ChevronDown, Sun, Moon, Settings, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Switch } from "@/components/ui/switch";

const languages = ["c", "cpp", "python", "java", "html", "css", "javascript"];

const languageLabels: Record<string, string> = {
  c: "C",
  cpp: "C++",
  python: "Python",
  java: "Java",
  html: "HTML",
  css: "CSS",
  javascript: "JavaScript",
};

interface NavbarProps {
  language: string;
  onLanguageChange: (lang: string) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const Navbar = ({ language, onLanguageChange, isDark, onToggleTheme }: NavbarProps) => {
  const [langOpen, setLangOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  return (
    <>
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between px-6 py-3 border-b border-border glass"
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <Code2 className="h-7 w-7 text-primary" />
            <div className="absolute inset-0 blur-md bg-primary/30 rounded-full" />
          </div>
          <h1 className="text-xl font-bold font-display tracking-tight">
            <span className="text-primary glow-text-primary">Code</span>
            <span className="text-accent glow-text-accent">Lit</span>
          </h1>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Selector */}
          <div className="relative">
            <button
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-secondary text-secondary-foreground text-sm font-mono hover:bg-secondary/80 transition-colors"
            >
              {languageLabels[language] || language}
              <ChevronDown className="h-3 w-3" />
            </button>
            {langOpen && (
              <div className="absolute top-full mt-1 right-0 bg-card border border-border rounded-md shadow-lg z-50 min-w-[140px]">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      onLanguageChange(lang);
                      setLangOpen(false);
                    }}
                    className={`block w-full text-left px-3 py-2 text-sm font-mono hover:bg-secondary transition-colors ${
                      lang === language ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {languageLabels[lang]}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center gap-2">
            <Sun className="h-4 w-4 text-muted-foreground" />
            <Switch checked={isDark} onCheckedChange={onToggleTheme} />
            <Moon className="h-4 w-4 text-muted-foreground" />
          </div>

          <button
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-md hover:bg-secondary transition-colors"
          >
            <Settings className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </motion.nav>

      {/* Settings Modal */}
      <AnimatePresence>
        {settingsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setSettingsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-card border border-border rounded-xl shadow-2xl p-6 w-[360px] max-w-[90vw]"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-foreground">Settings</h2>
                <button onClick={() => setSettingsOpen(false)} className="p-1 hover:bg-secondary rounded">
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-5">
                {/* Theme */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-foreground">Theme</p>
                    <p className="text-xs text-muted-foreground">{isDark ? "Dark mode" : "Light mode"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Sun className="h-4 w-4 text-muted-foreground" />
                    <Switch checked={isDark} onCheckedChange={onToggleTheme} />
                    <Moon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Supported Languages */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Supported Languages</p>
                  <div className="flex flex-wrap gap-2">
                    {languages.map((lang) => (
                      <span
                        key={lang}
                        className="px-2 py-1 text-xs font-mono rounded bg-secondary text-secondary-foreground"
                      >
                        {languageLabels[lang]}
                      </span>
                    ))}
                  </div>
                </div>

                {/* About */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-1">About CodeLit</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    AI-powered coding platform that helps you write, run, debug, and learn code with real-time AI assistance.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
