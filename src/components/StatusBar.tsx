import { Cpu, Eye, Zap, Radio, Wifi } from "lucide-react";
import { Language, uiStrings } from "@/lib/translations";
import { motion } from "framer-motion";

interface StatusBarProps {
  fps: number;
  handDetected: boolean;
  isActive: boolean;
  gestureCount: number;
  language: Language;
}

const StatusBar = ({ fps, handDetected, isActive, gestureCount, language }: StatusBarProps) => {
  const t = uiStrings[language];
  const fpsColor = fps >= 20 ? "text-primary" : fps >= 10 ? "text-neon-amber" : "text-destructive";

  return (
    <div className="glass-panel px-4 md:px-5 py-3 flex items-center justify-between font-mono text-xs overflow-x-auto gap-4">
      <div className="flex items-center gap-4 md:gap-6">
        {/* Status indicator */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Radio size={12} className={isActive ? "text-primary" : "text-muted-foreground/40"} />
            {isActive && (
              <motion.div
                className="absolute -inset-1 rounded-full bg-primary/20"
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </div>
          <span className={`font-semibold ${isActive ? "text-primary" : "text-muted-foreground/40"}`}>
            {isActive ? t.live : t.offline}
          </span>
        </div>

        {/* Divider */}
        <div className="w-px h-4 bg-border/50" />

        {/* FPS */}
        <div className="flex items-center gap-2">
          <Zap size={12} className={isActive ? fpsColor : "text-muted-foreground/30"} />
          <span className={isActive ? fpsColor : "text-muted-foreground/30"}>
            {fps} <span className="opacity-50">FPS</span>
          </span>
        </div>

        {/* Divider */}
        <div className="w-px h-4 bg-border/50" />

        {/* Tracking */}
        <div className="flex items-center gap-2">
          <Eye size={12} className={handDetected ? "text-primary" : "text-muted-foreground/30"} />
          <span className={handDetected ? "text-primary" : "text-muted-foreground/30"}>
            {handDetected ? t.tracking : t.noHandStatus}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-secondary/50">
          <Cpu size={11} className="text-neon-purple" />
          <span className="text-muted-foreground text-[10px]">
            EDGE
          </span>
        </div>
        <span className="text-muted-foreground/60 text-[10px]">
          {gestureCount} {t.signs}
        </span>
      </div>
    </div>
  );
};

export default StatusBar;
