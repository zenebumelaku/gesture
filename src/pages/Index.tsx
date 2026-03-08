import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Hand, Power, Trash2 } from "lucide-react";
import CameraFeed from "@/components/CameraFeed";
import GestureDisplay from "@/components/GestureDisplay";
import TranscriptPanel from "@/components/TranscriptPanel";
import StatusBar from "@/components/StatusBar";
import GestureGuide from "@/components/GestureGuide";
import { GestureResult } from "@/lib/gestureRecognizer";

const Index = () => {
  const [isActive, setIsActive] = useState(false);
  const [currentGesture, setCurrentGesture] = useState<GestureResult>({ gesture: "", confidence: 0 });
  const [stableGesture, setStableGesture] = useState("");
  const [transcript, setTranscript] = useState<string[]>([]);
  const [fps, setFps] = useState(0);
  const [handDetected, setHandDetected] = useState(false);

  const handleStableGesture = useCallback((gesture: string) => {
    setStableGesture(gesture);
    setTranscript(prev => [...prev, gesture]);
  }, []);

  const handleSpeak = useCallback((text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript([]);
    setStableGesture("");
  }, []);

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Hand size={20} className="text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-display font-bold text-foreground">
              Sign<span className="text-primary">Speak</span>
            </h1>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
              Real-time Edge AI Translator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={clearTranscript}
            className="p-2.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={() => setIsActive(!isActive)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-mono text-xs font-medium transition-all ${
              isActive
                ? "bg-primary/10 text-primary border border-primary/30 neon-glow"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            <Power size={14} />
            {isActive ? "STOP" : "START"}
          </button>
        </div>
      </motion.header>

      {/* Status bar */}
      <StatusBar fps={fps} handDetected={handDetected} isActive={isActive} gestureCount={transcript.length} />

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        {/* Camera - takes 2 cols */}
        <div className="lg:col-span-2 aspect-video">
          {isActive ? (
            <CameraFeed
              onGesture={setCurrentGesture}
              onStableGesture={handleStableGesture}
              onFps={setFps}
              onHandDetected={setHandDetected}
              isActive={isActive}
            />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-panel h-full flex flex-col items-center justify-center gap-4"
            >
              <div className="w-20 h-20 rounded-2xl bg-secondary flex items-center justify-center">
                <Hand size={36} className="text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="font-display font-semibold text-foreground">Camera Inactive</p>
                <p className="text-xs text-muted-foreground mt-1">Press START to begin translating</p>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right sidebar */}
        <div className="flex flex-col gap-4">
          <GestureDisplay currentGesture={currentGesture} stableGesture={stableGesture} />
          <TranscriptPanel transcript={transcript} onSpeak={handleSpeak} />
        </div>
      </div>

      {/* Gesture guide */}
      <div className="mt-4">
        <GestureGuide />
      </div>
    </div>
  );
};

export default Index;
