import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Language, gestureGuideTranslations, uiStrings } from "@/lib/translations";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";

interface GestureGuideProps {
  language: Language;
}

const GestureGuide = ({ language }: GestureGuideProps) => {
  const gestures = gestureGuideTranslations[language];
  const t = uiStrings[language];
  const categories = Array.from(new Set(gestures.map(g => g.category || "Other")));
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [isExpanded, setIsExpanded] = useState(false);

  const filtered = gestures.filter(g => (g.category || "Other") === activeCategory);

  return (
    <div className="glass-panel overflow-hidden">
      {/* Header - clickable to expand/collapse */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-5 md:px-6 py-4 flex items-center justify-between hover:bg-secondary/20 transition-colors"
      >
        <div className="flex items-center gap-2">
          <BookOpen size={14} className="text-neon-blue/60" />
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
            {t.supportedSigns}
          </span>
          <span className="text-[9px] font-mono bg-neon-blue/10 text-neon-blue px-2 py-0.5 rounded-full">
            {gestures.length}
          </span>
        </div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown size={16} className="text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 md:px-6 pb-5 md:pb-6">
              {/* Category tabs */}
              <div className="flex gap-2 mb-5 flex-wrap">
                {categories.map(cat => (
                  <motion.button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all ${
                      activeCategory === cat
                        ? "bg-primary/15 text-primary border border-primary/30 shadow-sm"
                        : "bg-secondary/60 text-muted-foreground hover:bg-secondary/80 border border-transparent"
                    }`}
                  >
                    {cat}
                  </motion.button>
                ))}
              </div>

              {/* Grid */}
              <motion.div 
                className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2"
                layout
              >
                <AnimatePresence mode="popLayout">
                  {filtered.map((g, i) => (
                    <motion.div
                      key={`${activeCategory}-${g.label}`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, delay: i * 0.02 }}
                      className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/60 transition-all border border-border/20 hover:border-border/40 group cursor-default"
                    >
                      <span className="text-xl group-hover:scale-110 transition-transform">{g.sign}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-display font-semibold text-foreground truncate">{g.label}</div>
                        <div className="text-[9px] text-muted-foreground/60 truncate">{g.desc}</div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GestureGuide;
