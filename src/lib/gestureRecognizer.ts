// Comprehensive ASL gesture recognition from MediaPipe hand landmarks
// Covers ASL alphabet (static signs), numbers, and common phrases

export interface Landmark {
  x: number;
  y: number;
  z: number;
}

export interface GestureResult {
  gesture: string;
  confidence: number;
}

// MediaPipe hand landmark indices
const WRIST = 0;
const THUMB_CMC = 1, THUMB_MCP = 2, THUMB_IP = 3, THUMB_TIP = 4;
const INDEX_MCP = 5, INDEX_PIP = 6, INDEX_DIP = 7, INDEX_TIP = 8;
const MIDDLE_MCP = 9, MIDDLE_PIP = 10, MIDDLE_DIP = 11, MIDDLE_TIP = 12;
const RING_MCP = 13, RING_PIP = 14, RING_DIP = 15, RING_TIP = 16;
const PINKY_MCP = 17, PINKY_PIP = 18, PINKY_DIP = 19, PINKY_TIP = 20;

function dist(a: Landmark, b: Landmark): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2);
}

function isExtended(landmarks: Landmark[], tip: number, pip: number, isThumb = false): boolean {
  if (isThumb) {
    return Math.abs(landmarks[tip].x - landmarks[WRIST].x) > Math.abs(landmarks[pip].x - landmarks[WRIST].x);
  }
  return landmarks[tip].y < landmarks[pip].y;
}

function isCurled(landmarks: Landmark[], tip: number, pip: number, mcp: number): boolean {
  return landmarks[tip].y > landmarks[pip].y && landmarks[tip].y > landmarks[mcp].y;
}

function isBent(landmarks: Landmark[], tip: number, dip: number, pip: number): boolean {
  // Finger is bent at DIP but not fully curled
  return landmarks[tip].y > landmarks[dip].y && landmarks[dip].y < landmarks[pip].y;
}

function areTouching(a: Landmark, b: Landmark, threshold = 0.05): boolean {
  return dist(a, b) < threshold;
}

function fingerSpread(landmarks: Landmark[], tip1: number, tip2: number): number {
  return dist(landmarks[tip1], landmarks[tip2]);
}

function getFingerStates(landmarks: Landmark[]) {
  const thumb = isExtended(landmarks, THUMB_TIP, THUMB_IP, true);
  const index = isExtended(landmarks, INDEX_TIP, INDEX_PIP);
  const middle = isExtended(landmarks, MIDDLE_TIP, MIDDLE_PIP);
  const ring = isExtended(landmarks, RING_TIP, RING_PIP);
  const pinky = isExtended(landmarks, PINKY_TIP, PINKY_PIP);

  const thumbCurled = !thumb;
  const indexCurled = isCurled(landmarks, INDEX_TIP, INDEX_PIP, INDEX_MCP);
  const middleCurled = isCurled(landmarks, MIDDLE_TIP, MIDDLE_PIP, MIDDLE_MCP);
  const ringCurled = isCurled(landmarks, RING_TIP, RING_PIP, RING_MCP);
  const pinkyCurled = isCurled(landmarks, PINKY_TIP, PINKY_PIP, PINKY_MCP);

  const extendedCount = [thumb, index, middle, ring, pinky].filter(Boolean).length;

  return {
    thumb, index, middle, ring, pinky,
    thumbCurled, indexCurled, middleCurled, ringCurled, pinkyCurled,
    extendedCount,
  };
}

export function recognizeGesture(landmarks: Landmark[]): GestureResult {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: "", confidence: 0 };
  }

  const f = getFingerStates(landmarks);
  const thumbIndexDist = dist(landmarks[THUMB_TIP], landmarks[INDEX_TIP]);
  const thumbMiddleDist = dist(landmarks[THUMB_TIP], landmarks[MIDDLE_TIP]);
  const thumbRingDist = dist(landmarks[THUMB_TIP], landmarks[RING_TIP]);
  const thumbPinkyDist = dist(landmarks[THUMB_TIP], landmarks[PINKY_TIP]);
  const indexMiddleDist = fingerSpread(landmarks, INDEX_TIP, MIDDLE_TIP);
  const thumbOnIndex = areTouching(landmarks[THUMB_TIP], landmarks[INDEX_PIP], 0.06);
  const thumbOnMiddle = areTouching(landmarks[THUMB_TIP], landmarks[MIDDLE_PIP], 0.06);
  const thumbOnRing = areTouching(landmarks[THUMB_TIP], landmarks[RING_PIP], 0.06);
  const thumbAcrossPalm = landmarks[THUMB_TIP].x > landmarks[INDEX_MCP].x && landmarks[THUMB_TIP].x < landmarks[PINKY_MCP].x;

  // ============ ASL ALPHABET (Static Signs) ============

  // A - Fist with thumb alongside (not tucked)
  if (f.extendedCount === 0 && !thumbAcrossPalm &&
      landmarks[THUMB_TIP].y < landmarks[INDEX_MCP].y) {
    return { gesture: "A", confidence: 0.80 };
  }

  // B - Four fingers up, thumb across palm
  if (!f.thumb && f.index && f.middle && f.ring && f.pinky &&
      indexMiddleDist < 0.04) {
    return { gesture: "B", confidence: 0.82 };
  }

  // C - Curved hand, fingers together forming C shape
  if (f.extendedCount >= 3 &&
      !areTouching(landmarks[THUMB_TIP], landmarks[INDEX_TIP], 0.08) &&
      dist(landmarks[THUMB_TIP], landmarks[PINKY_TIP]) > 0.08 &&
      landmarks[THUMB_TIP].x < landmarks[INDEX_TIP].x &&
      Math.abs(landmarks[INDEX_TIP].y - landmarks[PINKY_TIP].y) < 0.06) {
    return { gesture: "C", confidence: 0.72 };
  }

  // D - Index up, others curled touching thumb
  if (!f.thumb && f.index && !f.middle && !f.ring && !f.pinky &&
      areTouching(landmarks[THUMB_TIP], landmarks[MIDDLE_TIP], 0.06)) {
    return { gesture: "D", confidence: 0.83 };
  }

  // E - All fingers curled, thumb across front
  if (f.extendedCount === 0 && thumbAcrossPalm) {
    return { gesture: "E", confidence: 0.76 };
  }

  // F - OK sign variant: thumb+index touching, others extended
  if (thumbIndexDist < 0.045 && f.middle && f.ring && f.pinky) {
    return { gesture: "F", confidence: 0.84 };
  }

  // G - Index pointing sideways, thumb parallel
  if (f.thumb && f.index && !f.middle && !f.ring && !f.pinky &&
      Math.abs(landmarks[INDEX_TIP].y - landmarks[WRIST].y) < 0.1 &&
      Math.abs(landmarks[INDEX_TIP].x - landmarks[WRIST].x) > 0.12) {
    return { gesture: "G", confidence: 0.75 };
  }

  // H - Index and middle pointing sideways
  if (!f.thumb && f.index && f.middle && !f.ring && !f.pinky &&
      Math.abs(landmarks[INDEX_TIP].y - landmarks[WRIST].y) < 0.1) {
    return { gesture: "H", confidence: 0.74 };
  }

  // I - Pinky up only
  if (!f.thumb && !f.index && !f.middle && !f.ring && f.pinky) {
    return { gesture: "I", confidence: 0.86 };
  }

  // K - Index up, middle up angled, thumb between them
  if (f.thumb && f.index && f.middle && !f.ring && !f.pinky &&
      areTouching(landmarks[THUMB_TIP], landmarks[MIDDLE_PIP], 0.06)) {
    return { gesture: "K", confidence: 0.77 };
  }

  // L - L shape: thumb + index extended at right angle
  if (f.thumb && f.index && !f.middle && !f.ring && !f.pinky &&
      Math.abs(landmarks[THUMB_TIP].y - landmarks[INDEX_TIP].y) > 0.08) {
    return { gesture: "L", confidence: 0.85 };
  }

  // M - Three fingers over thumb
  if (f.extendedCount === 0 &&
      landmarks[INDEX_TIP].y > landmarks[THUMB_TIP].y &&
      landmarks[MIDDLE_TIP].y > landmarks[THUMB_TIP].y &&
      landmarks[RING_TIP].y > landmarks[THUMB_TIP].y &&
      areTouching(landmarks[THUMB_TIP], landmarks[PINKY_MCP], 0.07)) {
    return { gesture: "M", confidence: 0.70 };
  }

  // N - Two fingers over thumb  
  if (f.extendedCount === 0 &&
      landmarks[INDEX_TIP].y > landmarks[THUMB_TIP].y &&
      landmarks[MIDDLE_TIP].y > landmarks[THUMB_TIP].y &&
      landmarks[RING_TIP].y < landmarks[THUMB_TIP].y) {
    return { gesture: "N", confidence: 0.68 };
  }

  // O - All fingertips touching thumb forming O
  if (thumbIndexDist < 0.05 && thumbMiddleDist < 0.07 && thumbRingDist < 0.08 && thumbPinkyDist < 0.09) {
    return { gesture: "O", confidence: 0.78 };
  }

  // P - Like K but pointing down
  if (f.index && f.middle && !f.ring && !f.pinky &&
      landmarks[INDEX_TIP].y > landmarks[WRIST].y &&
      areTouching(landmarks[THUMB_TIP], landmarks[MIDDLE_PIP], 0.06)) {
    return { gesture: "P", confidence: 0.72 };
  }

  // Q - Like G but pointing down
  if (f.thumb && f.index && !f.middle && !f.ring && !f.pinky &&
      landmarks[INDEX_TIP].y > landmarks[WRIST].y) {
    return { gesture: "Q", confidence: 0.70 };
  }

  // R - Index and middle crossed
  if (!f.thumb && f.index && f.middle && !f.ring && !f.pinky &&
      indexMiddleDist < 0.025) {
    return { gesture: "R", confidence: 0.76 };
  }

  // S - Fist with thumb over fingers (classic fist)
  if (f.extendedCount === 0 &&
      landmarks[THUMB_TIP].y > landmarks[INDEX_PIP].y &&
      landmarks[THUMB_TIP].x > landmarks[INDEX_MCP].x) {
    return { gesture: "S", confidence: 0.75 };
  }

  // T - Thumb between index and middle
  if (f.extendedCount === 0 &&
      areTouching(landmarks[THUMB_TIP], landmarks[INDEX_PIP], 0.04) &&
      landmarks[THUMB_TIP].y < landmarks[INDEX_TIP].y) {
    return { gesture: "T", confidence: 0.73 };
  }

  // U - Index and middle up together
  if (!f.thumb && f.index && f.middle && !f.ring && !f.pinky &&
      indexMiddleDist < 0.04) {
    return { gesture: "U", confidence: 0.83 };
  }

  // V / PEACE - Index and middle spread
  if (!f.thumb && f.index && f.middle && !f.ring && !f.pinky &&
      indexMiddleDist >= 0.04) {
    return { gesture: "V", confidence: 0.88 };
  }

  // W - Index, middle, ring up spread
  if (!f.thumb && f.index && f.middle && f.ring && !f.pinky) {
    return { gesture: "W", confidence: 0.82 };
  }

  // X - Index bent at hook
  if (!f.thumb && !f.middle && !f.ring && !f.pinky &&
      isBent(landmarks, INDEX_TIP, INDEX_DIP, INDEX_PIP)) {
    return { gesture: "X", confidence: 0.74 };
  }

  // Y - Thumb and pinky extended (hang loose)
  if (f.thumb && !f.index && !f.middle && !f.ring && f.pinky) {
    return { gesture: "Y", confidence: 0.87 };
  }

  // ============ NUMBERS ============

  // 1 - Index only
  if (!f.thumb && f.index && !f.middle && !f.ring && !f.pinky &&
      landmarks[INDEX_TIP].y < landmarks[WRIST].y) {
    return { gesture: "1", confidence: 0.85 };
  }

  // 2 - Same as V
  // 3 - Thumb + index + middle
  if (f.thumb && f.index && f.middle && !f.ring && !f.pinky &&
      !areTouching(landmarks[THUMB_TIP], landmarks[MIDDLE_PIP], 0.06)) {
    return { gesture: "3", confidence: 0.82 };
  }

  // 4 - Four fingers, no thumb
  if (!f.thumb && f.index && f.middle && f.ring && f.pinky) {
    return { gesture: "4", confidence: 0.80 };
  }

  // 5 / HELLO - All fingers spread
  if (f.extendedCount === 5) {
    return { gesture: "5", confidence: 0.90 };
  }

  // 6 - Thumb + pinky touching, others extended  
  if (areTouching(landmarks[THUMB_TIP], landmarks[PINKY_TIP], 0.05) &&
      f.index && f.middle && f.ring) {
    return { gesture: "6", confidence: 0.78 };
  }

  // 7 - Thumb + ring touching, others extended
  if (areTouching(landmarks[THUMB_TIP], landmarks[RING_TIP], 0.05) &&
      f.index && f.middle && f.pinky) {
    return { gesture: "7", confidence: 0.76 };
  }

  // 8 - Thumb + middle touching, others extended
  if (areTouching(landmarks[THUMB_TIP], landmarks[MIDDLE_TIP], 0.05) &&
      f.index && f.ring && f.pinky) {
    return { gesture: "8", confidence: 0.76 };
  }

  // 9 - Thumb + index touching, others extended (same as F)
  // Already handled by F

  // 10 - Thumbs up (A with shake - static = thumbs up)
  if (f.thumb && !f.index && !f.middle && !f.ring && !f.pinky &&
      landmarks[THUMB_TIP].y < landmarks[THUMB_MCP].y) {
    return { gesture: "10", confidence: 0.82 };
  }

  // ============ COMMON PHRASES ============

  // I LOVE YOU - Thumb + index + pinky
  if (f.thumb && f.index && !f.middle && !f.ring && f.pinky) {
    return { gesture: "I LOVE YOU", confidence: 0.91 };
  }

  // ROCK ON - Index + pinky (no thumb)
  if (!f.thumb && f.index && !f.middle && !f.ring && f.pinky) {
    return { gesture: "ROCK ON", confidence: 0.84 };
  }

  // THUMBS UP
  if (f.thumb && !f.index && !f.middle && !f.ring && !f.pinky) {
    return { gesture: "THUMBS UP", confidence: 0.86 };
  }

  // HELLO / OPEN HAND
  if (f.extendedCount === 5) {
    return { gesture: "HELLO", confidence: 0.90 };
  }

  // YES / FIST
  if (f.extendedCount === 0) {
    return { gesture: "YES", confidence: 0.75 };
  }

  // POINT / YOU
  if (!f.thumb && f.index && !f.middle && !f.ring && !f.pinky) {
    return { gesture: "YOU", confidence: 0.83 };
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
