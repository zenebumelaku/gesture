import { Language, gestureGuideTranslations, uiStrings } from "@/lib/translations";

interface GestureGuideProps {
  language: Language;
}

const GestureGuide = ({ language }: GestureGuideProps) => {
  const gestures = gestureGuideTranslations[language];
  const t = uiStrings[language];

  return (
    <div className="glass-panel p-6">
      <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-4">
        {t.supportedSigns}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {gestures.map((g) => (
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
