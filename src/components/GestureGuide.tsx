import { useState } from "react";
import { Language, gestureGuideTranslations, uiStrings } from "@/lib/translations";

interface GestureGuideProps {
  language: Language;
}

const GestureGuide = ({ language }: GestureGuideProps) => {
  const gestures = gestureGuideTranslations[language];
  const t = uiStrings[language];

  // Group by category
  const categories = Array.from(new Set(gestures.map(g => g.category || "Other")));
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  const filtered = gestures.filter(g => (g.category || "Other") === activeCategory);

  return (
    <div className="glass-panel p-6">
      <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-4">
        {t.supportedSigns} ({gestures.length})
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
              activeCategory === cat
                ? "bg-primary/20 text-primary border border-primary/30"
                : "bg-secondary text-muted-foreground hover:bg-secondary/80"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {filtered.map((g) => (
          <div key={g.label} className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/50 transition-colors">
            <span className="text-xl">{g.sign}</span>
            <div>
              <div className="text-xs font-display font-semibold text-foreground">{g.label}</div>
              <div className="text-[10px] text-muted-foreground">{g.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GestureGuide;
