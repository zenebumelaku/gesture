// Simple rule-based gesture recognition from MediaPipe hand landmarks
// In a production system, this would be replaced by an LSTM/Transformer model

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureResult {
  gesture: string;
  confidence: number;
}

// Finger tip and base indices for MediaPipe hand model
const FINGER_TIPS = [4, 8, 12, 16, 20]; // thumb, index, middle, ring, pinky
const FINGER_PIPS = [3, 6, 10, 14, 18];

function isFingerExtended(landmarks: Landmark[], tipIdx: number, pipIdx: number, isThumb = false): boolean {
  if (isThumb) {
    return Math.abs(landmarks[tipIdx].x - landmarks[0].x) > Math.abs(landmarks[pipIdx].x - landmarks[0].x);
  }
  return landmarks[tipIdx].y < landmarks[pipIdx].y;
}

function getExtendedFingers(landmarks: Landmark[]): boolean[] {
  return [
    isFingerExtended(landmarks, 4, 3, true),  // thumb
    isFingerExtended(landmarks, 8, 6),          // index
    isFingerExtended(landmarks, 12, 10),        // middle
    isFingerExtended(landmarks, 16, 14),        // ring
    isFingerExtended(landmarks, 20, 18),        // pinky
  ];
}

function distance(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
}

export function recognizeGesture(landmarks: Landmark[]): GestureResult {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: "", confidence: 0 };
  }

  const fingers = getExtendedFingers(landmarks);
  const [thumb, index, middle, ring, pinky] = fingers;
  const extendedCount = fingers.filter(Boolean).length;

  // Thumbs up: only thumb extended
  if (thumb && !index && !middle && !ring && !pinky) {
    return { gesture: "THUMBS UP", confidence: 0.88 };
  }

  // Open hand (Hello/Wave): all fingers extended
  if (extendedCount === 5) {
    return { gesture: "HELLO", confidence: 0.92 };
  }

  // Fist (S sign): no fingers extended
  if (extendedCount === 0) {
    return { gesture: "YES", confidence: 0.78 };
  }

  // Peace / V sign: index and middle extended
  if (!thumb && index && middle && !ring && !pinky) {
    return { gesture: "PEACE", confidence: 0.90 };
  }

  // Point (index only)
  if (!thumb && index && !middle && !ring && !pinky) {
    return { gesture: "YOU", confidence: 0.85 };
  }

  // I Love You: thumb, index, pinky extended
  if (thumb && index && !middle && !ring && pinky) {
    return { gesture: "I LOVE YOU", confidence: 0.91 };
  }

  // OK sign: thumb and index touching, others extended
  const thumbIndexDist = distance(landmarks[4], landmarks[8]);
  if (thumbIndexDist < 0.05 && middle && ring && pinky) {
    return { gesture: "OK", confidence: 0.86 };
  }

  // Three: index, middle, ring extended
  if (!thumb && index && middle && ring && !pinky) {
    return { gesture: "THREE", confidence: 0.82 };
  }

  // Four: all except thumb
  if (!thumb && index && middle && ring && pinky) {
    return { gesture: "FOUR", confidence: 0.80 };
  }

  // Rock: index and pinky extended
  if (!thumb && index && !middle && !ring && pinky) {
    return { gesture: "ROCK ON", confidence: 0.84 };
  }

  return { gesture: "UNKNOWN", confidence: 0.3 };
}

// Sequence buffer for temporal recognition
export class GestureSequenceBuffer {
  private buffer: GestureResult[] = [];
  private maxSize: number;
  private stableThreshold: number;

  constructor(maxSize = 10, stableThreshold = 5) {
    this.maxSize = maxSize;
    this.stableThreshold = stableThreshold;
  }

  add(result: GestureResult): string | null {
    this.buffer.push(result);
    if (this.buffer.length > this.maxSize) {
      this.buffer.shift();
    }

    // Check if the last N predictions are the same (stable prediction)
    if (this.buffer.length >= this.stableThreshold) {
      const recent = this.buffer.slice(-this.stableThreshold);
      const allSame = recent.every(r => r.gesture === recent[0].gesture && r.gesture !== "UNKNOWN" && r.gesture !== "");
      if (allSame) {
        return recent[0].gesture;
      }
    }

    return null;
  }

  clear() {
    this.buffer = [];
  }
}
