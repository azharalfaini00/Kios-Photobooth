export type Language = 'id' | 'en' | 'ko';

export type CaptureMode = 
  | 'photo_strip' // Korean 4-Cut Strip
  | 'polaroid'    // Classic Single Polaroid
  | 'gif_loop'    // Boomerang GIF
  | 'video_booth'; // Short Video with Slow Motion/Boomerang

export interface BeautySettings {
  smoothing: number;      // 0-100 (Canvas blur/smoothing overlay)
  brightness: number;     // 50-150% (Canvas filter)
  contrast: number;       // 50-150% (Canvas filter)
  saturation: number;     // 50-150% (Canvas filter)
  colorGrading: 'none' | 'vintage' | 'cinematic' | 'korean_sweet' | 'noir' | 'warm_nordic';
  filmGrain: boolean;     // Add canvas noise overlay
  aiBokeh: boolean;       // Mock bokeh depth-of-field
  bokehStrength: number;  // 0-10
  aiFaceCenter: boolean;  // Simulate automatic face centering
  smileDetection: boolean; // Auto-trigger shutter when smile score > 80
}

export interface Backdrop {
  id: string;
  name: { [key in Language]: string };
  type: 'color' | 'gradient' | 'image';
  value: string; // CSS color, gradient, or image URL
  isAiGenerated?: boolean;
}

export interface Sticker {
  id: string;
  emoji: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  scale: number; // 0.5 - 3
  rotation: number; // degrees -180 to 180
}

export interface FrameTemplate {
  id: string;
  name: string;
  layout: '4-cut' | 'polaroid' | 'classic-grid';
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  textLabel: string;
  watermarkEnabled: boolean;
  watermarkText: string;
  logoUrl?: string;
  stickers: Sticker[];
}

export interface SavedSession {
  id: string;
  timestamp: string;
  mode: CaptureMode;
  images: string[]; // Base64 strings of the captured photos/video
  stripUrl: string; // Rendered final strip base64 or URL
  videoUrl?: string; // If video/gif mode
}
