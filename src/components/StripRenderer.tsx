import { useEffect, useRef, useState } from 'react';
import { FrameTemplate, CaptureMode } from '../types';
import { Sparkles, CheckCircle } from 'lucide-react';

interface StripRendererProps {
  capturedPhotos: string[];
  template: FrameTemplate;
  mode: CaptureMode;
  onRenderComplete: (stripBase64: string) => void;
}

export default function StripRenderer({
  capturedPhotos,
  template,
  mode,
  onRenderComplete
}: StripRendererProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);

  // Trigger high-resolution rendering onto a hidden offscreen canvas
  useEffect(() => {
    if (capturedPhotos.length === 0) return;

    // Wait slightly for any font rendering
    const timer = setTimeout(() => {
      compileHighResStrip();
    }, 1000);

    return () => clearTimeout(timer);
  }, [capturedPhotos, template, mode]);

  const compileHighResStrip = async () => {
    setIsCompiling(true);
    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const scale = 2.0; // Scale up for high-definition print resolution

      if (mode === 'photo_strip') {
        // High-res layout dimensions for a standard Korean 4-Cut Strip (ideal ratio ~1:3)
        const photoWidth = 500 * scale;
        const photoHeight = 500 * scale; // square cuts
        const padding = 20 * scale;
        const gap = 15 * scale;
        const footerHeight = 120 * scale;

        const totalWidth = photoWidth + (padding * 2);
        const totalHeight = (photoHeight * 4) + (gap * 3) + (padding * 2) + footerHeight;

        canvas.width = totalWidth;
        canvas.height = totalHeight;

        // 1. Draw Frame Background Color
        ctx.fillStyle = template.backgroundColor;
        ctx.fillRect(0, 0, totalWidth, totalHeight);

        // 2. Draw Captured Photos sequentially
        for (let i = 0; i < 4; i++) {
          const photoSrc = capturedPhotos[i] || capturedPhotos[0]; // fallback
          if (photoSrc) {
            const img = await loadImage(photoSrc);
            const dx = padding;
            const dy = padding + (i * (photoHeight + gap));
            ctx.drawImage(img, dx, dy, photoWidth, photoHeight);
          }
        }

        // 3. Draw Bottom Frame Text Label
        ctx.fillStyle = template.textColor;
        ctx.font = `bold ${24 * scale}px "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        const textY = totalHeight - (footerHeight / 2) - (template.watermarkEnabled ? 15 * scale : 0);
        ctx.fillText(template.textLabel.toUpperCase(), totalWidth / 2, textY);

        // 4. Draw optional watermark
        if (template.watermarkEnabled) {
          ctx.fillStyle = template.textColor + '80'; // 50% opacity
          ctx.font = `500 ${10 * scale}px "JetBrains Mono", monospace`;
          ctx.fillText("✨ KOREAN KIOSK PHOTOBOOTH ✨", totalWidth / 2, totalHeight - (25 * scale));
        }

        // 5. Draw decorative stickers with correct positions, scale, and rotations
        for (const sticker of template.stickers) {
          ctx.save();
          // Map sticker percentages (0-100) to actual canvas dimensions
          const stickerX = (sticker.x / 100) * totalWidth;
          const stickerY = (sticker.y / 100) * totalHeight;

          ctx.translate(stickerX, stickerY);
          ctx.rotate((sticker.rotation * Math.PI) / 180);
          
          const fontSize = 32 * scale * sticker.scale;
          ctx.font = `${fontSize}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sticker.emoji, 0, 0);
          ctx.restore();
        }

      } else {
        // Polaroid Layout (ideal ratio ~4:5)
        const photoWidth = 700 * scale;
        const photoHeight = 700 * scale;
        const padding = 35 * scale;
        const bottomPadding = 180 * scale;

        const totalWidth = photoWidth + (padding * 2);
        const totalHeight = photoHeight + (padding * 2) + bottomPadding;

        canvas.width = totalWidth;
        canvas.height = totalHeight;

        // 1. Draw Frame Background Color
        ctx.fillStyle = template.backgroundColor;
        ctx.fillRect(0, 0, totalWidth, totalHeight);

        // 2. Draw single captured frame
        const photoSrc = capturedPhotos[0];
        if (photoSrc) {
          const img = await loadImage(photoSrc);
          ctx.drawImage(img, padding, padding, photoWidth, photoHeight);
        }

        // 3. Draw polaroid bottom label
        ctx.fillStyle = template.textColor;
        ctx.font = `bold ${32 * scale}px "Playfair Display", serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const textY = totalHeight - (bottomPadding / 2) - 10 * scale;
        ctx.fillText(template.textLabel, totalWidth / 2, textY);

        // 4. Draw watermark
        if (template.watermarkEnabled) {
          ctx.fillStyle = template.textColor + '80';
          ctx.font = `500 ${10 * scale}px "JetBrains Mono", monospace`;
          ctx.fillText("✨ RETRO POLAROID KIOSK ✨", totalWidth / 2, totalHeight - (35 * scale));
        }

        // 5. Draw stickers
        for (const sticker of template.stickers) {
          ctx.save();
          const stickerX = (sticker.x / 100) * totalWidth;
          const stickerY = (sticker.y / 100) * totalHeight;

          ctx.translate(stickerX, stickerY);
          ctx.rotate((sticker.rotation * Math.PI) / 180);
          
          const fontSize = 36 * scale * sticker.scale;
          ctx.font = `${fontSize}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sticker.emoji, 0, 0);
          ctx.restore();
        }
      }

      // Convert Canvas compilation to High Resolution base64 image URL
      const base64Url = canvas.toDataURL('image/png');
      onRenderComplete(base64Url);

    } catch (e) {
      console.error("Failed compiling high-res strip:", e);
    } finally {
      setIsCompiling(false);
    }
  };

  // Helper utility to load images asynchronously in canvas
  const loadImage = (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = (e) => reject(e);
      img.src = src;
    });
  };

  return (
    <div className="flex flex-col items-center" id="strip-renderer-view">
      {/* Visual Render Preview (Interactive for placing stickers) */}
      <div 
        ref={containerRef}
        className="relative overflow-hidden transition-all duration-500 rounded-2xl shadow-2xl border border-white/10"
        style={{
          width: mode === 'photo_strip' ? '240px' : '320px',
          backgroundColor: template.backgroundColor,
          color: template.textColor,
          padding: mode === 'photo_strip' ? '12px' : '18px',
          aspectRatio: mode === 'photo_strip' ? '1/3' : '4/5',
          fontFamily: mode === 'photo_strip' ? '"Space Grotesk", sans-serif' : '"Playfair Display", serif'
        }}
        id="frame-rendered-preview"
      >
        {mode === 'photo_strip' ? (
          /* Photo Strip Layout rendering preview */
          <div className="h-full flex flex-col justify-between" id="rendered-4cut-wrapper">
            <div className="space-y-2 flex-grow" id="rendered-4cut-photos">
              {Array.from({ length: 4 }).map((_, idx) => {
                const photoSrc = capturedPhotos[idx];
                return (
                  <div key={idx} className="aspect-square bg-slate-950/40 rounded overflow-hidden shadow-inner">
                    {photoSrc && (
                      <img src={photoSrc} alt="Snap" className="w-full h-full object-cover transform scale-x-[-1]" />
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Label and optional watermark */}
            <div className="text-center pt-3 pb-1" id="rendered-4cut-footer">
              <h4 className="text-xs font-bold uppercase tracking-wider truncate leading-tight">
                {template.textLabel || "MEMORIES"}
              </h4>
              {template.watermarkEnabled && (
                <p className="text-[7px] font-mono opacity-50 mt-1 leading-none tracking-tight">
                  ✨ PHOTOBOOTH KOREA ✨
                </p>
              )}
            </div>
          </div>
        ) : (
          /* Classic Polaroid layout rendering preview */
          <div className="h-full flex flex-col justify-between" id="rendered-polaroid-wrapper">
            <div className="aspect-square bg-slate-950/40 rounded overflow-hidden shadow-inner">
              {capturedPhotos[0] && (
                <img src={capturedPhotos[0]} alt="Snap" className="w-full h-full object-cover transform scale-x-[-1]" />
              )}
            </div>
            
            <div className="text-center pt-6 pb-2" id="rendered-polaroid-footer">
              <h4 className="text-sm font-bold italic tracking-wide truncate leading-tight">
                {template.textLabel || "Hello!"}
              </h4>
              {template.watermarkEnabled && (
                <p className="text-[7px] font-mono opacity-50 mt-1.5 leading-none">
                  ✨ RETRO POLAROID ✨
                </p>
              )}
            </div>
          </div>
        )}

        {/* Live render overlays of user stickers */}
        {template.stickers.map((sticker) => (
          <div
            key={sticker.id}
            id={`rendered-sticker-${sticker.id}`}
            className="absolute pointer-events-none transition-all duration-300 select-none text-xl"
            style={{
              left: `${sticker.x}%`,
              top: `${sticker.y}%`,
              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
              transformOrigin: 'center center',
              zIndex: 30
            }}
          >
            {sticker.emoji}
          </div>
        ))}
      </div>

      {isCompiling && (
        <div className="mt-3 flex items-center gap-1.5 text-xs text-rose-400 font-semibold animate-pulse" id="compiling-loader">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Mengompilasi foto resolusi tinggi...</span>
        </div>
      )}
    </div>
  );
}
