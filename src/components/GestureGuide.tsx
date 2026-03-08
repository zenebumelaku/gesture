const gestures = [
  { sign: "✋", label: "HELLO", desc: "Open hand, all fingers extended" },
  { sign: "👍", label: "THUMBS UP", desc: "Only thumb extended" },
  { sign: "✌️", label: "PEACE", desc: "Index + middle fingers" },
  { sign: "👆", label: "YOU", desc: "Only index finger pointing" },
  { sign: "🤟", label: "I LOVE YOU", desc: "Thumb + index + pinky" },
  { sign: "👌", label: "OK", desc: "Thumb & index touching" },
  { sign: "✊", label: "YES", desc: "Closed fist" },
  { sign: "🤘", label: "ROCK ON", desc: "Index + pinky extended" },
];

const GestureGuide = () => {
  return (
    <div className="glass-panel p-6">
      <div className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-4">
        Supported Signs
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
