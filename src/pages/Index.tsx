import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Hand, Power, Trash2, Globe } from "lucide-react";
import CameraFeed from "@/components/CameraFeed";
import GestureDisplay from "@/components/GestureDisplay";
import TranscriptPanel from "@/components/TranscriptPanel";
import StatusBar from "@/components/StatusBar";
import GestureGuide from "@/components/GestureGuide";
import { GestureResult } from "@/lib/gestureRecognizer";
import { Language, languageLabels, translateGesture, uiStrings } from "@/lib/translations";

const Index = () => {
  const [isActive, setIsActive] = useState(false);
  const [currentGesture, setCurrentGesture] = useState<GestureResult>({ gesture: "", confidence: 0 });
  const [stableGesture, setStableGesture] = useState("");
  const [transcript, setTranscript] = useState<string[]>([]);
  const [fps, setFps] = useState(0);
  const [handDetected, setHandDetected] = useState(false);
  const [language, setLanguage] = useState<Language>("am");

  const t = uiStrings[language];

  const handleStableGesture = useCallback((gesture: string) => {
    const translated = translateGesture(gesture, language);
    setStableGesture(translated);
    setTranscript(prev => [...prev, translated]);
  }, [language]);

  const handleSpeak = useCallback((text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === "am" ? "am-ET" : "en-US";
      utterance.rate = 0.9;
      utterance.pitch = 1;
      speechSynthesis.speak(utterance);
    }
  }, [language]);

  const clearTranscript = useCallback(() => {
    setTranscript([]);
    setStableGesture("");
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguage(prev => prev === "en" ? "am" : "en");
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
              {t.title}<span className="text-primary">{t.titleAccent}</span>
            </h1>
            <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 transition-colors font-mono text-xs font-medium"
          >
            <Globe size={14} />
            {languageLabels[language]}
          </button>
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
            {isActive ? t.stop : t.start}
          </button>
        </div>
      </motion.header>

      {/* Status bar */}
      <StatusBar fps={fps} handDetected={handDetected} isActive={isActive} gestureCount={transcript.length} language={language} />

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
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
                <p className="font-display font-semibold text-foreground">{t.cameraInactive}</p>
                <p className="text-xs text-muted-foreground mt-1">{t.pressStart}</p>
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <GestureDisplay currentGesture={currentGesture} stableGesture={stableGesture} language={language} />
          <TranscriptPanel transcript={transcript} onSpeak={handleSpeak} language={language} />
        </div>
      </div>

      <div className="mt-4">
        <GestureGuide language={language} />
      </div>
    </div>
  );
};

export default Index;
