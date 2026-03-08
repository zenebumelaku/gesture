import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Hand, Power, Trash2, Globe, Volume2, Waves, Sparkles } from "lucide-react";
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
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Ambient background grid */}
      <div className="fixed inset-0 bg-grid pointer-events-none" />
      
      {/* Ambient orbs */}
      <div className="fixed top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/[0.02] blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-accent/[0.03] blur-[100px] pointer-events-none" />

      <div className="relative z-10 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-between mb-6"
        >
          <div className="flex items-center gap-4">
            <motion.div 
              className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400 }}
              style={{ boxShadow: "0 0 25px hsl(160 84% 39% / 0.2)" }}
            >
              <Hand size={22} className="text-primary-foreground" />
            </motion.div>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground tracking-tight">
                {t.title}<span className="text-primary neon-text">{t.titleAccent}</span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <Sparkles size={10} className="text-primary/60" />
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
                  {t.subtitle}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            <motion.button
              onClick={toggleLanguage}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 px-3 md:px-4 py-2.5 rounded-xl bg-accent/10 text-accent hover:bg-accent/15 transition-all font-mono text-xs font-medium border border-accent/20"
            >
              <Globe size={14} />
              <span className="hidden sm:inline">{languageLabels[language]}</span>
            </motion.button>
            <motion.button
              onClick={clearTranscript}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="p-2.5 rounded-xl bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-all border border-border/50"
            >
              <Trash2 size={16} />
            </motion.button>
            <motion.button
              onClick={() => setIsActive(!isActive)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs font-semibold transition-all ${
                isActive
                  ? "bg-primary/15 text-primary border border-primary/40 neon-glow-strong"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border/50"
              }`}
            >
              <Power size={14} className={isActive ? "animate-pulse-neon" : ""} />
              {isActive ? t.stop : t.start}
            </motion.button>
          </div>
        </motion.header>

        {/* Status bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <StatusBar fps={fps} handDetected={handDetected} isActive={isActive} gestureCount={transcript.length} language={language} />
        </motion.div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 mt-4 md:mt-5">
          {/* Camera - takes 8 cols */}
          <motion.div 
            className="lg:col-span-8"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <div className="aspect-video">
              <AnimatePresence mode="wait">
                {isActive ? (
                  <motion.div
                    key="camera"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="h-full"
                  >
                    <CameraFeed
                      onGesture={setCurrentGesture}
                      onStableGesture={handleStableGesture}
                      onFps={setFps}
                      onHandDetected={setHandDetected}
                      isActive={isActive}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="inactive"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="glass-panel h-full flex flex-col items-center justify-center gap-5 relative overflow-hidden"
                  >
                    {/* Decorative grid overlay */}
                    <div className="absolute inset-0 bg-grid opacity-50" />
                    
                    <motion.div 
                      className="w-24 h-24 rounded-3xl bg-secondary/80 flex items-center justify-center relative z-10 border border-border/50"
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Hand size={40} className="text-muted-foreground/60" />
                    </motion.div>
                    <div className="text-center relative z-10">
                      <p className="font-display font-semibold text-foreground text-lg">{t.cameraInactive}</p>
                      <p className="text-sm text-muted-foreground mt-2">{t.pressStart}</p>
                    </div>
                    
                    {/* Pulse ring */}
                    <motion.div
                      className="absolute inset-0 border-2 border-primary/10 rounded-2xl"
                      animate={{ scale: [1, 1.02, 1], opacity: [0.3, 0.1, 0.3] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right sidebar - 4 cols */}
          <motion.div 
            className="lg:col-span-4 flex flex-col gap-4 md:gap-5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
          >
            <GestureDisplay currentGesture={currentGesture} stableGesture={stableGesture} language={language} />
            <TranscriptPanel transcript={transcript} onSpeak={handleSpeak} language={language} />
          </motion.div>
        </div>

        {/* Gesture guide */}
        <motion.div 
          className="mt-4 md:mt-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        >
          <GestureGuide language={language} />
        </motion.div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 pb-4 text-center"
        >
          <p className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-[0.25em]">
            Edge AI • MediaPipe • WebRTC • Real-time Processing
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Index;
