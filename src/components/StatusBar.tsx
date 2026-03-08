import { Cpu, Eye, Zap, Radio } from "lucide-react";
import { Language, uiStrings } from "@/lib/translations";

interface StatusBarProps {
  fps: number;
  handDetected: boolean;
  isActive: boolean;
  gestureCount: number;
  language: Language;
}

const StatusBar = ({ fps, handDetected, isActive, gestureCount, language }: StatusBarProps) => {
  const t = uiStrings[language];

  return (
    <div className="glass-panel px-4 py-3 flex items-center justify-between font-mono text-xs">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Radio size={12} className={isActive ? "text-primary animate-pulse-neon" : "text-muted-foreground"} />
          <span className={isActive ? "text-primary" : "text-muted-foreground"}>
            {isActive ? t.live : t.offline}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Zap size={12} className="text-neon-blue" />
          <span className="text-muted-foreground">
            {fps} <span className="text-muted-foreground/60">FPS</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Eye size={12} className={handDetected ? "text-primary" : "text-muted-foreground"} />
          <span className={handDetected ? "text-primary" : "text-muted-foreground"}>
            {handDetected ? t.tracking : t.noHandStatus}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Cpu size={12} className="text-neon-purple" />
        <span className="text-muted-foreground">
          EDGE • {gestureCount} {t.signs}
        </span>
      </div>
    </div>
  );
};

export default StatusBar;
