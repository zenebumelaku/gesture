import { motion } from "framer-motion";
import { Volume2, MessageSquare } from "lucide-react";
import { Language, uiStrings } from "@/lib/translations";

interface TranscriptPanelProps {
  transcript: string[];
  onSpeak: (text: string) => void;
  language: Language;
}

const TranscriptPanel = ({ transcript, onSpeak, language }: TranscriptPanelProps) => {
  const fullText = transcript.join(" ");
  const t = uiStrings[language];

  return (
    <div className="glass-panel p-5 md:p-6 flex flex-col flex-1 min-h-[180px]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <MessageSquare size={14} className="text-accent/60" />
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
            {t.transcript}
          </span>
          {transcript.length > 0 && (
            <span className="text-[9px] font-mono bg-primary/10 text-primary px-2 py-0.5 rounded-full">
              {transcript.length}
            </span>
          )}
        </div>
        {fullText && (
          <motion.button
            onClick={() => onSpeak(fullText)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-mono hover:bg-primary/15 transition-all border border-primary/20"
          >
            <Volume2 size={12} />
            {t.speak}
          </motion.button>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {transcript.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <p className="text-muted-foreground/40 text-sm font-mono text-center">
              {t.signsWillAppear}
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {transcript.map((word, i) => (
              <motion.span
                key={`${word}-${i}`}
                initial={{ opacity: 0, scale: 0.8, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="px-3 py-1.5 rounded-lg bg-secondary/80 text-secondary-foreground font-display text-sm font-medium border border-border/30 hover:bg-secondary transition-colors cursor-default"
              >
                {word}
              </motion.span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TranscriptPanel;
