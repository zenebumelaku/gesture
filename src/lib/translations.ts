export type Language = "en" | "am";

export const languageLabels: Record<Language, string> = {
  en: "English",
  am: "አማርኛ",
};

const gestureTranslations: Record<string, Record<Language, string>> = {
  "THUMBS UP": { en: "THUMBS UP", am: "እሺ" },
  "HELLO": { en: "HELLO", am: "ሰላም" },
  "YES": { en: "YES", am: "አዎ" },
  "PEACE": { en: "PEACE", am: "ሰላም" },
  "YOU": { en: "YOU", am: "አንተ" },
  "I LOVE YOU": { en: "I LOVE YOU", am: "እወድሃለሁ" },
  "OK": { en: "OK", am: "እሺ" },
  "THREE": { en: "THREE", am: "ሦስት" },
  "FOUR": { en: "FOUR", am: "አራት" },
  "ROCK ON": { en: "ROCK ON", am: "ሮክ" },
  "UNKNOWN": { en: "UNKNOWN", am: "ያልታወቀ" },
};

export function translateGesture(gesture: string, lang: Language): string {
  return gestureTranslations[gesture]?.[lang] ?? gesture;
}

export const gestureGuideTranslations: Record<Language, Array<{ sign: string; label: string; desc: string }>> = {
  en: [
    { sign: "✋", label: "HELLO", desc: "Open hand, all fingers extended" },
    { sign: "👍", label: "THUMBS UP", desc: "Only thumb extended" },
    { sign: "✌️", label: "PEACE", desc: "Index + middle fingers" },
    { sign: "👆", label: "YOU", desc: "Only index finger pointing" },
    { sign: "🤟", label: "I LOVE YOU", desc: "Thumb + index + pinky" },
    { sign: "👌", label: "OK", desc: "Thumb & index touching" },
    { sign: "✊", label: "YES", desc: "Closed fist" },
    { sign: "🤘", label: "ROCK ON", desc: "Index + pinky extended" },
  ],
  am: [
    { sign: "✋", label: "ሰላም", desc: "ክፍት እጅ፣ ሁሉም ጣቶች ተዘርግተው" },
    { sign: "👍", label: "እሺ", desc: "አውራ ጣት ብቻ ተዘርግቶ" },
    { sign: "✌️", label: "ሰላም", desc: "ጠቋሚ + መካከለኛ ጣቶች" },
    { sign: "👆", label: "አንተ", desc: "ጠቋሚ ጣት ብቻ" },
    { sign: "🤟", label: "እወድሃለሁ", desc: "አውራ + ጠቋሚ + ትንሹ ጣት" },
    { sign: "👌", label: "እሺ", desc: "አውራ እና ጠቋሚ ጣት ተነካክተው" },
    { sign: "✊", label: "አዎ", desc: "የተጨበጠ እጅ" },
    { sign: "🤘", label: "ሮክ", desc: "ጠቋሚ + ትንሹ ጣት ተዘርግተው" },
  ],
};

export const uiStrings: Record<Language, Record<string, string>> = {
  en: {
    title: "Sign",
    titleAccent: "Speak",
    subtitle: "Real-time Edge AI Translator",
    start: "START",
    stop: "STOP",
    cameraInactive: "Camera Inactive",
    pressStart: "Press START to begin translating",
    detectedSign: "Detected Sign",
    confidence: "Confidence",
    noHand: "No hand detected",
    transcript: "Transcript",
    speak: "Speak",
    signsWillAppear: "Signs will appear here...",
    supportedSigns: "Supported Signs",
    live: "LIVE",
    offline: "OFFLINE",
    tracking: "TRACKING",
    noHandStatus: "NO HAND",
    signs: "signs",
  },
  am: {
    title: "ምልክት",
    titleAccent: "ንግግር",
    subtitle: "ቅጽበታዊ ኤጅ AI ተርጓሚ",
    start: "ጀምር",
    stop: "አቁም",
    cameraInactive: "ካሜራ ጠፍቷል",
    pressStart: "ለመተርጎም ጀምር ይጫኑ",
    detectedSign: "የተለየ ምልክት",
    confidence: "እርግጠኝነት",
    noHand: "እጅ አልተገኘም",
    transcript: "ግልባጭ",
    speak: "ተናገር",
    signsWillAppear: "ምልክቶች እዚህ ይታያሉ...",
    supportedSigns: "የሚደገፉ ምልክቶች",
    live: "በቀጥታ",
    offline: "ከመስመር ውጭ",
    tracking: "በመከታተል",
    noHandStatus: "እጅ የለም",
    signs: "ምልክቶች",
  },
};
