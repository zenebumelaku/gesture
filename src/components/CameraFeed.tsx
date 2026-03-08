import { useEffect, useRef, useCallback, useState } from "react";
import { Landmark, recognizeGesture, GestureResult, GestureSequenceBuffer } from "@/lib/gestureRecognizer";

interface CameraFeedProps {
  onGesture: (result: GestureResult) => void;
  onStableGesture: (gesture: string) => void;
  onFps: (fps: number) => void;
  onHandDetected: (detected: boolean) => void;
  isActive: boolean;
}

const HAND_CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
];

const CameraFeed = ({ onGesture, onStableGesture, onFps, onHandDetected, isActive }: CameraFeedProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);
  const bufferRef = useRef(new GestureSequenceBuffer());
  const lastGestureRef = useRef<string>("");
  const fpsCounterRef = useRef({ frames: 0, lastTime: performance.now() });
  const [cameraError, setCameraError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);

  const drawLandmarks = useCallback((ctx: CanvasRenderingContext2D, landmarks: Landmark[], width: number, height: number) => {
    // Draw connections with gradient effect
    for (const [start, end] of HAND_CONNECTIONS) {
      const gradient = ctx.createLinearGradient(
        landmarks[start].x * width, landmarks[start].y * height,
        landmarks[end].x * width, landmarks[end].y * height
      );
      gradient.addColorStop(0, "hsla(160, 84%, 44%, 0.7)");
      gradient.addColorStop(1, "hsla(200, 80%, 52%, 0.7)");
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(landmarks[start].x * width, landmarks[start].y * height);
      ctx.lineTo(landmarks[end].x * width, landmarks[end].y * height);
      ctx.stroke();
    }

    // Draw landmarks with glow
    for (let i = 0; i < landmarks.length; i++) {
      const x = landmarks[i].x * width;
      const y = landmarks[i].y * height;
      const isTip = [4, 8, 12, 16, 20].includes(i);
      
      if (isTip) {
        // Glow effect for fingertips
        ctx.beginPath();
        ctx.arc(x, y, 14, 0, 2 * Math.PI);
        ctx.fillStyle = "hsla(270, 65%, 55%, 0.12)";
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = "hsla(270, 65%, 55%, 0.25)";
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(x, y, isTip ? 5 : 3, 0, 2 * Math.PI);
      ctx.fillStyle = isTip ? "hsl(270, 65%, 60%)" : "hsl(160, 84%, 50%)";
      ctx.fill();
      
      // White center dot for tips
      if (isTip) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fillStyle = "hsla(0, 0%, 100%, 0.8)";
        ctx.fill();
      }
    }
  }, []);

  useEffect(() => {
    if (!isActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      cancelAnimationFrame(animFrameRef.current);
      setIsLoading(true);
      return;
    }

    let hands: any = null;
    let running = true;

    const init = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const { Hands } = await import("@mediapipe/hands");

        hands = new Hands({
          locateFile: (file: string) =>
            `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 0,
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.5,
        });

        hands.onResults((results: any) => {
          if (!canvasRef.current || !videoRef.current) return;
          const ctx = canvasRef.current.getContext("2d");
          if (!ctx) return;

          const w = canvasRef.current.width;
          const h = canvasRef.current.height;

          ctx.clearRect(0, 0, w, h);
          
          // Draw mirrored video
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(videoRef.current, -w, 0, w, h);
          ctx.restore();

          // Subtle dark overlay for better landmark visibility
          ctx.fillStyle = "hsla(225, 25%, 3%, 0.15)";
          ctx.fillRect(0, 0, w, h);

          // Scanline overlay
          ctx.fillStyle = "hsla(160, 84%, 39%, 0.015)";
          for (let y = 0; y < h; y += 3) {
            ctx.fillRect(0, y, w, 1);
          }

          setIsLoading(false);

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks: Landmark[] = results.multiHandLandmarks[0];
            const mirrored = landmarks.map((l: Landmark) => ({ ...l, x: 1 - l.x }));
            drawLandmarks(ctx, mirrored, w, h);
            onHandDetected(true);

            const gesture = recognizeGesture(landmarks);
            onGesture(gesture);

            const stable = bufferRef.current.add(gesture);
            if (stable && stable !== lastGestureRef.current) {
              lastGestureRef.current = stable;
              onStableGesture(stable);
            }
          } else {
            onHandDetected(false);
            onGesture({ gesture: "", confidence: 0 });
          }

          // FPS
          fpsCounterRef.current.frames++;
          const now = performance.now();
          if (now - fpsCounterRef.current.lastTime >= 1000) {
            onFps(fpsCounterRef.current.frames);
            fpsCounterRef.current.frames = 0;
            fpsCounterRef.current.lastTime = now;
          }
        });

        const processFrame = async () => {
          if (!running || !videoRef.current || videoRef.current.readyState < 2) {
            if (running) animFrameRef.current = requestAnimationFrame(processFrame);
            return;
          }
          await hands.send({ image: videoRef.current });
          if (running) animFrameRef.current = requestAnimationFrame(processFrame);
        };

        processFrame();
      } catch (err: any) {
        setCameraError(err.message || "Camera access denied");
        setIsLoading(false);
      }
    };

    init();

    return () => {
      running = false;
      cancelAnimationFrame(animFrameRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      if (hands) hands.close();
    };
  }, [isActive, onGesture, onStableGesture, onFps, onHandDetected, drawLandmarks]);

  if (cameraError) {
    return (
      <div className="flex items-center justify-center h-full glass-panel">
        <div className="text-center p-8">
          <div className="text-5xl mb-4">📷</div>
          <p className="text-destructive font-mono text-sm font-medium">{cameraError}</p>
          <p className="text-muted-foreground text-xs mt-3 max-w-xs">
            Please allow camera access to use SignSpeak
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden rounded-2xl">
      <video ref={videoRef} className="hidden" playsInline muted />
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="w-full h-full object-cover rounded-2xl"
      />

      {/* Loading overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-card/80 backdrop-blur-sm flex items-center justify-center rounded-2xl">
          <div className="text-center">
            <div className="w-10 h-10 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-mono text-muted-foreground">Initializing MediaPipe...</p>
          </div>
        </div>
      )}

      {/* Corner brackets overlay */}
      <div className="absolute inset-5 pointer-events-none">
        <div className="absolute top-0 left-0 w-10 h-10 border-t-2 border-l-2 border-primary/50 rounded-tl-lg" />
        <div className="absolute top-0 right-0 w-10 h-10 border-t-2 border-r-2 border-primary/50 rounded-tr-lg" />
        <div className="absolute bottom-0 left-0 w-10 h-10 border-b-2 border-l-2 border-primary/50 rounded-bl-lg" />
        <div className="absolute bottom-0 right-0 w-10 h-10 border-b-2 border-r-2 border-primary/50 rounded-br-lg" />
      </div>

      {/* Top gradient fade */}
      <div className="absolute top-0 left-0 right-0 h-16 bg-gradient-to-b from-background/30 to-transparent pointer-events-none rounded-t-2xl" />
    </div>
  );
};

export default CameraFeed;
