import { motion, AnimatePresence } from "framer-motion";
import { GestureResult } from "@/lib/gestureRecognizer";
import { Language, uiStrings } from "@/lib/translations";
import { Fingerprint, Activity } from "lucide-react";

interface GestureDisplayProps {
  currentGesture: GestureResult;
  stableGesture: string;
  language: Language;
}

const GestureDisplay = ({ currentGesture, stableGesture, language }: GestureDisplayProps) => {
  const t = uiStrings[language];
  const confidencePercent = Math.round(currentGesture.confidence * 100);
  const isHigh = confidencePercent >= 80;
  const isMedium = confidencePercent >= 50 && confidencePercent < 80;

  return (
    <div className="glass-panel-elevated p-5 md:p-6 relative overflow-hidden">
      {/* Subtle animated border glow when gesture detected */}
      {stableGesture && (
        <motion.div
          className="absolute inset-0 rounded-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            boxShadow: "inset 0 0 30px hsl(var(--primary) / 0.06), 0 0 40px hsl(var(--primary) / 0.08)",
          }}
        />
      )}

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-4">
          <Fingerprint size={14} className="text-primary/60" />
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
            {t.detectedSign}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={stableGesture || "none"}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl md:text-5xl font-display font-bold neon-text text-primary mb-5 min-h-[3.5rem] flex items-center"
          >
            {stableGesture || <span className="text-muted-foreground/30">—</span>}
          </motion.div>
        </AnimatePresence>

        {/* Confidence bar */}
        <div className="space-y-2.5">
          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Activity size={10} />
              {t.confidence}
            </span>
            <span className={`font-semibold ${isHigh ? "text-primary" : isMedium ? "text-neon-amber" : "text-muted-foreground"}`}>
              {confidencePercent}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${isHigh ? "gradient-primary" : isMedium ? "gradient-warm" : "bg-muted-foreground/30"}`}
              animate={{ width: `${currentGesture.confidence * 100}%` }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            />
          </div>
        </div>

        {/* Live prediction indicator */}
        <div className="mt-4 flex items-center gap-2.5 py-2 px-3 rounded-lg bg-secondary/50">
          <div className="relative">
            <div className={`w-2 h-2 rounded-full ${currentGesture.gesture ? "bg-primary" : "bg-muted-foreground/40"}`} />
            {currentGesture.gesture && (
              <motion.div
                className="absolute inset-0 w-2 h-2 rounded-full bg-primary"
                animate={{ scale: [1, 2, 1], opacity: [1, 0, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </div>
          <span className="text-xs font-mono text-muted-foreground truncate">
            {currentGesture.gesture || t.noHand}
          </span>
        </div>
      </div>
    </div>
  );
};

export default GestureDisplay;
