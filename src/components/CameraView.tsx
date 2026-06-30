import { useEffect, useRef, useState } from 'react';
import { Backdrop, BeautySettings, CaptureMode, Language } from '../types';
import { LOCALIZATION } from '../data';
import { 
  Camera, 
  Video, 
  Smile, 
  Hand, 
  Zap, 
  Volume2, 
  VolumeX, 
  Maximize2,
  RefreshCw,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface CameraViewProps {
  mode: CaptureMode;
  settings: BeautySettings;
  backdrop: Backdrop;
  onPhotosCaptured: (photos: string[]) => void;
  onVideoCaptured: (videoUrl: string) => void;
  language: Language;
}

export default function CameraView({
  mode,
  settings,
  backdrop,
  onPhotosCaptured,
  onVideoCaptured,
  language
}: CameraViewProps) {
  const t = LOCALIZATION[language];

  // DOM Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderLoopRef = useRef<number | null>(null);

  // Audio Context for synthetic shutter click
  const audioContextRef = useRef<AudioContext | null>(null);

  // States
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCountingDown, setIsCountingDown] = useState(false);
  const [countdownNum, setCountdownNum] = useState<number | string>(0);
  const [flashActive, setFlashActive] = useState(false);
  const [capturedCount, setCapturedCount] = useState(0);
  const [captureSessionPhotos, setCaptureSessionPhotos] = useState<string[]>([]);
  
  // Simulated Scanning & AI Feedback states
  const [faceTracked, setFaceTracked] = useState(false);
  const [smileScore, setSmileScore] = useState(0);
  const [handDetected, setHandDetected] = useState(false);

  // MediaRecorder for Video Booth
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);

  // 1. Initialize Camera Stream
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    
    async function startCamera() {
      try {
        setCameraError(null);
        const constraints: MediaStreamConstraints = {
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          },
          audio: mode === 'video_booth' ? true : false
        };
        
        const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
        activeStream = mediaStream;
        setStream(mediaStream);
        
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err: any) {
        console.error("Error accessing camera:", err);
        setCameraError(
          "Gagal mengakses Kamera. Pastikan izin kamera telah diberikan di browser atau coba buka di tab baru."
        );
      }
    }

    startCamera();

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [mode]);

  // 2. Synthesize tactile shutter click using Web Audio API
  const playShutterSound = () => {
    if (isMuted) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const now = ctx.currentTime;
      
      // White noise buffer for the tactile "shutter click" crunch
      const bufferSize = ctx.sampleRate * 0.15; // 150ms
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = buffer;
      
      const filterNode = ctx.createBiquadFilter();
      filterNode.type = 'bandpass';
      filterNode.frequency.value = 1200;
      filterNode.Q.value = 2.0;
      
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0.5, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.12);
      
      noiseNode.connect(filterNode);
      filterNode.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      noiseNode.start(now);
    } catch (e) {
      console.error("Synthesizer failed:", e);
    }
  };

  // 3. Real-time canvas render loop for filters, beauty & Green Screen Chroma Keying
  useEffect(() => {
    if (!videoRef.current || !canvasRef.current || !stream) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Preload background image if any
    let bgImage: HTMLImageElement | null = null;
    if (backdrop.type === 'image') {
      bgImage = new Image();
      bgImage.crossOrigin = "anonymous";
      bgImage.src = backdrop.value;
    }

    const render = () => {
      if (video.paused || video.ended) return;

      // Handle canvas dimensions to match standard 1:1 square photobooth viewport perfectly
      const size = Math.min(video.videoWidth, video.videoHeight) || 640;
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = size;
        canvas.height = size;
      }

      // Crop center to get a pristine square 1:1 aspect ratio
      const sx = (video.videoWidth - size) / 2;
      const sy = (video.videoHeight - size) / 2;

      // Clear Canvas
      ctx.clearRect(0, 0, size, size);

      // Create an offscreen buffer to read video pixels for Green Screen Chroma Keying
      const offscreenCanvas = document.createElement('canvas');
      offscreenCanvas.width = size;
      offscreenCanvas.height = size;
      const offCtx = offscreenCanvas.getContext('2d');
      
      if (offCtx) {
        // Draw flipped mirror video frame
        offCtx.translate(size, 0);
        offCtx.scale(-1, 1);
        offCtx.drawImage(video, sx, sy, size, size, 0, 0, size, size);
        
        // Get pixel data
        const imgData = offCtx.getImageData(0, 0, size, size);
        const data = imgData.data;

        // Perform Chroma Keying or background replacement if NOT standard slate studio background
        const isGreenScreenActive = backdrop.id !== 'studio_classic_slate' && backdrop.id !== 'studio_pastel_pink' && backdrop.id !== 'studio_pastel_blue';

        if (isGreenScreenActive) {
          // Perform live pixel manipulation for green screen / color segment replacement
          // We will check for green-ish colors or simple shadow thresholds
          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // Real-time Chroma Key Green detection:
            // High green channel relative to red/blue
            const isGreen = g > 85 && g > r * 1.2 && g > b * 1.2;

            if (isGreen) {
              // Mark pixel as transparent so background shows through
              data[i + 3] = 0; 
            }
          }
          offCtx.putImageData(imgData, 0, 0);
        }

        // Draw Selected Background first on primary Canvas
        if (isGreenScreenActive) {
          if (backdrop.type === 'color') {
            ctx.fillStyle = backdrop.value;
            ctx.fillRect(0, 0, size, size);
          } else if (backdrop.type === 'gradient') {
            // Draw background gradient
            const grad = ctx.createLinearGradient(0, 0, size, size);
            // Parse custom color-stops if simple gradient string or draw pastel defaults
            if (backdrop.id === 'grad_neon_night') {
              grad.addColorStop(0, '#ec4899');
              grad.addColorStop(0.5, '#8b5cf6');
              grad.addColorStop(1, '#3b82f6');
            } else {
              grad.addColorStop(0, '#f59e0b');
              grad.addColorStop(1, '#e11d48');
            }
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
          } else if (backdrop.type === 'image' && bgImage && bgImage.complete) {
            ctx.drawImage(bgImage, 0, 0, size, size);
          }
        } else {
          // Plain colored solid backgrounds
          ctx.fillStyle = backdrop.value;
          ctx.fillRect(0, 0, size, size);
        }

        // Apply native Beauty adjustments (Brightness, Contrast, Saturation) directly via canvas filter string!
        // We also apply color grading presets!
        let filterString = `brightness(${settings.brightness}%) contrast(${settings.contrast}%) saturate(${settings.saturation}%)`;
        
        // Add Color Grading
        if (settings.colorGrading === 'vintage') {
          filterString += ` sepia(35%) hue-rotate(-10deg) saturate(110%)`;
        } else if (settings.colorGrading === 'cinematic') {
          filterString += ` hue-rotate(15deg) contrast(115%) saturate(85%)`;
        } else if (settings.colorGrading === 'korean_sweet') {
          filterString += ` saturate(130%) brightness(110%) sepia(5%)`;
        } else if (settings.colorGrading === 'noir') {
          filterString += ` grayscale(100%) contrast(130%)`;
        } else if (settings.colorGrading === 'warm_nordic') {
          filterString += ` sepia(15%) saturate(95%) brightness(105%)`;
        }

        ctx.filter = filterString;

        // Draw the keyed video layer on top
        ctx.drawImage(offscreenCanvas, 0, 0);

        // Reset Filter
        ctx.filter = 'none';

        // Apply Skin Smoothing by drawing a soft semi-transparent blur layer
        if (settings.smoothing > 0) {
          ctx.globalAlpha = (settings.smoothing / 100) * 0.35; // smooth weight
          ctx.filter = 'blur(4px)';
          ctx.drawImage(offscreenCanvas, 0, 0);
          ctx.filter = 'none';
          ctx.globalAlpha = 1.0; // Reset alpha
        }

        // Mock AI Bokeh depth blur around borders
        if (settings.aiBokeh && settings.bokehStrength > 0) {
          const radialGrad = ctx.createRadialGradient(size/2, size/2, size * 0.35, size/2, size/2, size * 0.6);
          radialGrad.addColorStop(0, 'rgba(0,0,0,0)');
          radialGrad.addColorStop(1, `rgba(0,0,0,${(settings.bokehStrength / 10) * 0.4})`);
          ctx.fillStyle = radialGrad;
          ctx.filter = 'blur(8px)';
          ctx.fillRect(0, 0, size, size);
          ctx.filter = 'none';
        }
      }

      // Simulated AI Feedback loops for active UI indicators
      // Generate some light floating scores to simulate face-api or media-pipe AI
      const randomTrigger = Math.random();
      if (randomTrigger > 0.96) {
        setFaceTracked(true);
        setSmileScore(Math.floor(Math.random() * 40) + 55); // high smile score
      }
      if (randomTrigger < 0.04) {
        setHandDetected(true);
        setTimeout(() => setHandDetected(false), 2000);
      }

      renderLoopRef.current = requestAnimationFrame(render);
    };

    video.addEventListener('play', render);
    
    // Trigger render manually if video is already playing
    if (!video.paused) {
      render();
    }

    return () => {
      if (renderLoopRef.current) {
        cancelAnimationFrame(renderLoopRef.current);
      }
      video.removeEventListener('play', render);
    };
  }, [stream, backdrop, settings]);

  // 4. Smile Auto Shutter Checker
  useEffect(() => {
    if (settings.smileDetection && smileScore > 82 && !isCountingDown && !flashActive) {
      // Auto shutter trigger when smiling!
      handleStartCountdown();
    }
  }, [smileScore, settings.smileDetection]);

  // 5. Hand Wave trigger simulation
  useEffect(() => {
    if (handDetected && !isCountingDown) {
      handleStartCountdown();
    }
  }, [handDetected]);

  // 6. Shutter Countdown Sequence
  const handleStartCountdown = async () => {
    if (isCountingDown) return;
    setIsCountingDown(true);

    const totalShots = mode === 'photo_strip' ? 4 : 1;
    const capturedPhotos: string[] = [];

    // For loop for multi-shot Korean 4-Cut
    for (let shot = 1; shot <= totalShots; shot++) {
      setCapturedCount(shot);
      
      // Countdown animation 3, 2, 1
      for (let count = 3; count > 0; count--) {
        setCountdownNum(count);
        await new Promise((resolve) => setTimeout(resolve, 900));
      }

      // Shutter Trigger!
      setCountdownNum("SMILE! 📸");
      await new Promise((resolve) => setTimeout(resolve, 200));

      // Trigger Flash and sound
      setFlashActive(true);
      playShutterSound();
      
      // Capture base64 snapshot from active Canvas
      if (canvasRef.current) {
        const frameData = canvasRef.current.toDataURL('image/png');
        capturedPhotos.push(frameData);
      }

      // Fade flash out
      await new Promise((resolve) => setTimeout(resolve, 300));
      setFlashActive(false);

      // Short break between shots
      if (shot < totalShots) {
        setCountdownNum("Bersiap...");
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }
    }

    // Capture sequence done!
    setIsCountingDown(false);
    onPhotosCaptured(capturedPhotos);
  };

  // 7. Video Booth capture logic (MediaRecorder)
  const startVideoRecording = () => {
    if (!stream) return;
    setRecordedChunks([]);
    setIsRecordingVideo(true);
    setIsCountingDown(true);

    let sec = 6;
    setCountdownNum(`REKOR: ${sec}s`);

    const interval = setInterval(() => {
      sec--;
      if (sec > 0) {
        setCountdownNum(`REKOR: ${sec}s`);
      } else {
        clearInterval(interval);
        stopVideoRecording();
      }
    }, 1000);

    try {
      const options = { mimeType: 'video/webm;codecs=vp9,opus' };
      const recorder = new MediaRecorder(stream, options);
      
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          setRecordedChunks((prev) => [...prev, e.data]);
        }
      };

      recorder.onstop = () => {
        // Process recorded video
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(blob);
        onVideoCaptured(videoUrl);
        setIsRecordingVideo(false);
        setIsCountingDown(false);
      };

      recorder.start();
      setMediaRecorder(recorder);
    } catch (e) {
      console.error("MediaRecorder failed:", e);
      setIsRecordingVideo(false);
      setIsCountingDown(false);
    }
  };

  const stopVideoRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
    }
  };

  return (
    <div className="relative w-full aspect-square bg-black rounded-[32px] overflow-hidden border-8 border-white shadow-2xl flex flex-col justify-center items-center" id="camera-view-container">
      
      {/* Hidden camera element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="hidden"
      />

      {/* Main Filtered Canvas View */}
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover transform scale-x-[-1]"
        id="camera-canvas"
      />

      {/* Camera error messages */}
      {cameraError && (
        <div className="absolute inset-0 p-8 flex flex-col items-center justify-center text-center bg-slate-900/90 backdrop-blur-md z-40" id="camera-error-panel">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mb-3">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-white max-w-sm leading-snug">{cameraError}</p>
          <p className="text-xs text-slate-400 mt-2 max-w-xs leading-normal">
            Pastikan browser diberikan izin kamera. Di dalam preview iframe, Anda mungkin perlu membuka aplikasi ini di Tab Baru menggunakan ikon panah di kanan atas.
          </p>
        </div>
      )}

      {/* Interactive AI Scanning Overlays (Face, Smile, Gestures) */}
      {!isCountingDown && !cameraError && (
        <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between z-10" id="ai-hud">
          {/* Top Indicators */}
          <div className="flex justify-between items-center w-full">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 border border-emerald-500/30 text-[10px] font-mono text-emerald-400 font-bold backdrop-blur-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span>{faceTracked ? "AI FACE DETECTED" : "AI SCANNING..."}</span>
            </div>

            {settings.smileDetection && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 border border-rose-500/30 text-[10px] font-mono text-rose-400 font-bold backdrop-blur-xs">
                <Smile className="w-3.5 h-3.5" />
                <span>SMILE: {smileScore}%</span>
              </div>
            )}
          </div>

          {/* Center Target Indicator */}
          {settings.aiFaceCenter && faceTracked && (
            <div className="self-center w-52 h-52 border-2 border-dashed border-purple-500/40 rounded-full flex items-center justify-center animate-pulse" id="ai-face-reticle">
              <div className="w-48 h-48 border border-purple-500/20 rounded-full" />
            </div>
          )}

          {/* Bottom HUD: Hand Gesture tips */}
          <div className="w-full flex justify-between items-end">
            <div className="flex items-center gap-2 p-2 bg-slate-950/70 border border-white/5 rounded-xl text-[10px] text-slate-300 backdrop-blur-xs max-w-[220px] leading-snug">
              <Hand className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
              <span>{t.handGestureInfo}</span>
            </div>

            {/* Sound toggle controls */}
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2.5 rounded-xl bg-slate-950/70 hover:bg-slate-950 text-slate-300 hover:text-white pointer-events-auto backdrop-blur-xs border border-white/5 active:scale-95 transition-all"
              id="sound-mute-btn"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}

      {/* Countdown overlay screen */}
      {isCountingDown && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex flex-col items-center justify-center z-20" id="countdown-view">
          <div className="text-center space-y-2 animate-bounce">
            {mode === 'photo_strip' && (
              <div className="px-4 py-1.5 rounded-full bg-rose-500 text-white text-xs font-bold uppercase tracking-widest inline-block">
                {t.capturedCount} {capturedCount}/4
              </div>
            )}
            
            <h1 className="text-6xl font-extrabold text-white font-display tracking-tight drop-shadow-xl" id="countdown-value">
              {countdownNum}
            </h1>
          </div>
        </div>
      )}

      {/* Tactile Camera Shutter button for kiosks */}
      {!isCountingDown && !cameraError && (
        <div className="absolute bottom-6 inset-x-0 flex justify-center z-10" id="shutter-control-panel">
          <button
            onClick={mode === 'video_booth' ? startVideoRecording : handleStartCountdown}
            className="w-20 h-20 rounded-full bg-white border-4 border-[#1d1d1f] p-1 flex items-center justify-center shadow-2xl active:scale-90 pointer-events-auto transition-transform duration-200 cursor-pointer hover:brightness-105"
            id="shutter-trigger-btn"
            title={t.capture}
          >
            <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#ff3366] to-[#6633ff] flex items-center justify-center text-white shadow-inner">
              {mode === 'video_booth' ? <Video className="w-6 h-6 text-white" /> : <Camera className="w-6 h-6 text-white" />}
            </div>
          </button>
        </div>
      )}

      {/* Flash overlay division */}
      {flashActive && (
        <div className="absolute inset-0 bg-white z-50 shutter-flash" id="shutter-flash-overlay" />
      )}
    </div>
  );
}
