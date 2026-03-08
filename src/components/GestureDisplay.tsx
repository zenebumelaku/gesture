import { motion, AnimatePresence } from "framer-motion";
import { GestureResult } from "@/lib/gestureRecognizer";
import { Language, uiStrings } from "@/lib/translations";

interface GestureDisplayProps {
  currentGesture: GestureResult;
  stableGesture: string;
  language: Language;
}

const GestureDisplay = ({ currentGesture, stableGesture, language }: GestureDisplayProps) => {
  const t = uiStrings[language];

  return (
    <div className="glass-panel p-6 neon-glow">
      <div className="text-xs font-mono text-muted-foreground mb-2 uppercase tracking-widest">
        {t.detectedSign}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={stableGesture || "none"}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-4xl font-display font-bold neon-text text-primary mb-3"
        >
          {stableGesture || "—"}
        </motion.div>
      </AnimatePresence>

      <div className="space-y-2">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-muted-foreground">{t.confidence}</span>
          <span className="text-primary">{(currentGesture.confidence * 100).toFixed(0)}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
          <motion.div
            className="h-full rounded-full gradient-primary"
            animate={{ width: `${currentGesture.confidence * 100}%` }}
            transition={{ duration: 0.2 }}
          />
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${currentGesture.gesture ? "bg-primary animate-pulse-neon" : "bg-muted-foreground"}`} />
        <span className="text-xs font-mono text-muted-foreground">
          {currentGesture.gesture || t.noHand}
        </span>
      </div>
    </div>
  );
};

export default GestureDisplay;
