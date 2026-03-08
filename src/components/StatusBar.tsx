import { Cpu, Eye, Zap, Radio } from "lucide-react";

interface StatusBarProps {
  fps: number;
  handDetected: boolean;
  isActive: boolean;
  gestureCount: number;
}

const StatusBar = ({ fps, handDetected, isActive, gestureCount }: StatusBarProps) => {
  return (
    <div className="glass-panel px-4 py-3 flex items-center justify-between font-mono text-xs">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <Radio size={12} className={isActive ? "text-primary animate-pulse-neon" : "text-muted-foreground"} />
          <span className={isActive ? "text-primary" : "text-muted-foreground"}>
            {isActive ? "LIVE" : "OFFLINE"}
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
            {handDetected ? "TRACKING" : "NO HAND"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Cpu size={12} className="text-neon-purple" />
        <span className="text-muted-foreground">
          EDGE • {gestureCount} signs
        </span>
      </div>
    </div>
  );
};

export default StatusBar;
