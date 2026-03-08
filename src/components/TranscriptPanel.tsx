import { motion } from "framer-motion";
import { Volume2 } from "lucide-react";

interface TranscriptPanelProps {
  transcript: string[];
  onSpeak: (text: string) => void;
}

const TranscriptPanel = ({ transcript, onSpeak }: TranscriptPanelProps) => {
  const fullText = transcript.join(" ");

  return (
    <div className="glass-panel p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest">
          Transcript
        </div>
        {fullText && (
          <button
            onClick={() => onSpeak(fullText)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-mono hover:bg-primary/20 transition-colors"
          >
            <Volume2 size={12} />
            Speak
          </button>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto min-h-[100px]">
        {transcript.length === 0 ? (
          <p className="text-muted-foreground text-sm font-mono">
            Signs will appear here...
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {transcript.map((word, i) => (
              <motion.span
                key={`${word}-${i}`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground font-display text-sm font-medium"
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
