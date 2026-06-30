import { FrameTemplate, Sticker, Language } from '../types';
import { COLOR_PRESETS, STICKER_PRESETS, LOCALIZATION } from '../data';
import { 
  Palette, 
  Type, 
  Smile, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Plus, 
  Grid,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface TemplateEditorProps {
  template: FrameTemplate;
  onChange: (updatedTemplate: FrameTemplate) => void;
  language: Language;
}

export default function TemplateEditor({
  template,
  onChange,
  language
}: TemplateEditorProps) {
  const t = LOCALIZATION[language];

  const handleColorChange = (color: string) => {
    // Also auto-select contrast text colors
    const isDark = color.toLowerCase() === '#1e293b' || color.toLowerCase() === '#334155';
    onChange({
      ...template,
      backgroundColor: color,
      textColor: isDark ? '#ffffff' : '#1e293b'
    });
  };

  const handleTextChange = (text: string) => {
    onChange({
      ...template,
      textLabel: text
    });
  };

  const toggleWatermark = () => {
    onChange({
      ...template,
      watermarkEnabled: !template.watermarkEnabled
    });
  };

  const addSticker = (emoji: string) => {
    const newSticker: Sticker = {
      id: `sticker_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      emoji,
      x: 50, // Center
      y: 85, // Bottom area by default
      scale: 1.2,
      rotation: 0
    };

    onChange({
      ...template,
      stickers: [...template.stickers, newSticker]
    });
  };

  const updateSticker = (id: string, updates: Partial<Sticker>) => {
    const updated = template.stickers.map((st) => {
      if (st.id === id) {
        return { ...st, ...updates };
      }
      return st;
    });

    onChange({
      ...template,
      stickers: updated
    });
  };

  const deleteSticker = (id: string) => {
    onChange({
      ...template,
      stickers: template.stickers.filter((st) => st.id !== id)
    });
  };

  const clearAllStickers = () => {
    onChange({
      ...template,
      stickers: []
    });
  };

  return (
    <div className="flex flex-col gap-6" id="template-editor-container">
      {/* 1. Frame Background Color Presets */}
      <div className="space-y-3" id="color-selector">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Palette className="w-3.5 h-3.5 text-rose-400" />
          {t.frameColor}
        </h3>

        <div className="grid grid-cols-4 gap-2" id="color-presets-grid">
          {COLOR_PRESETS.map((color) => {
            const isSelected = template.backgroundColor === color.value;
            return (
              <button
                key={color.name}
                id={`frame-color-${color.name.replace(/\s+/g, '-')}`}
                onClick={() => handleColorChange(color.value)}
                className={`h-10 rounded-xl relative overflow-hidden border-2 transition-all duration-300 ${
                  isSelected 
                    ? 'border-rose-500 scale-105 shadow-md shadow-rose-500/10' 
                    : 'border-white/5 hover:border-white/20'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              >
                {isSelected && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                    <div className="w-2.5 h-2.5 bg-rose-500 rounded-full" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Custom label text editor */}
      <div className="space-y-3" id="label-editor">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Type className="w-3.5 h-3.5 text-indigo-400" />
          {t.customLabel}
        </h3>

        <div className="space-y-2" id="label-inputs">
          <input
            type="text"
            value={template.textLabel}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="E.g., SEOUL MEETS JAKARTA"
            maxLength={35}
            className="w-full px-3.5 py-2.5 text-xs bg-slate-900/60 text-white rounded-xl border border-white/10 focus:border-indigo-500/50 focus:outline-none transition-all"
            id="frame-label-input"
          />

          <button
            onClick={toggleWatermark}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-between border transition-all duration-300 ${
              template.watermarkEnabled
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                : 'bg-white/5 text-slate-400 border-white/5 hover:border-white/10'
            }`}
            id="toggle-watermark-btn"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Sertakan Watermark Logo Kios</span>
            </div>
            <div className={`w-4 h-4 rounded border flex items-center justify-center ${
              template.watermarkEnabled ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-500'
            }`}>
              {template.watermarkEnabled && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
            </div>
          </button>
        </div>
      </div>

      {/* 3. Sticker tray catalog */}
      <div className="space-y-3" id="sticker-selector">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Smile className="w-3.5 h-3.5 text-pink-400" />
            {t.stickers}
          </h3>
          {template.stickers.length > 0 && (
            <button
              onClick={clearAllStickers}
              className="text-[10px] text-slate-500 hover:text-rose-400 font-semibold uppercase tracking-wide flex items-center gap-1 transition-colors"
              id="clear-stickers-btn"
            >
              <Trash2 className="w-3 h-3" />
              Bersihkan
            </button>
          )}
        </div>

        <div className="grid grid-cols-6 gap-2 p-2.5 rounded-2xl bg-slate-950/60 border border-white/5" id="sticker-presets-grid">
          {STICKER_PRESETS.map((sticker) => (
            <button
              key={sticker.id}
              id={`add-sticker-${sticker.id}`}
              onClick={() => addSticker(sticker.emoji)}
              className="h-10 text-xl flex items-center justify-center rounded-xl bg-white/5 border border-white/5 hover:border-rose-500/30 hover:bg-white/10 active:scale-90 transition-all duration-200"
              title={`Tambah ${sticker.id}`}
            >
              {sticker.emoji}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Active stickers controls layer (Tactile & Kiosk-friendly) */}
      {template.stickers.length > 0 && (
        <div className="space-y-3" id="active-stickers-controls">
          <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Grid className="w-3 h-3 text-emerald-400" />
            STIKER YANG TERPASANG ({template.stickers.length})
          </h4>

          <div className="space-y-3.5 max-h-[180px] overflow-y-auto pr-1" id="active-stickers-list">
            {template.stickers.map((sticker, idx) => (
              <div 
                key={sticker.id} 
                className="p-3 rounded-xl bg-white/5 border border-white/5 space-y-2.5 text-xs relative"
                id={`active-sticker-ctrl-${sticker.id}`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-lg bg-slate-900 p-1 rounded-md">{sticker.emoji}</span>
                    <span className="font-bold text-slate-300">Stiker #{idx + 1}</span>
                  </div>
                  <button
                    onClick={() => deleteSticker(sticker.id)}
                    className="p-1 rounded bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-all"
                    id={`delete-sticker-${sticker.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Tactile Positioning and Sizing controls */}
                <div className="grid grid-cols-2 gap-3" id="sticker-positioning-sliders">
                  {/* Position X */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Posisi X:</span>
                      <span>{sticker.x}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="95" 
                      value={sticker.x}
                      onChange={(e) => updateSticker(sticker.id, { x: Number(e.target.value) })}
                      className="w-full accent-rose-500 cursor-pointer h-1 rounded bg-slate-800"
                    />
                  </div>

                  {/* Position Y */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Posisi Y:</span>
                      <span>{sticker.y}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="5" 
                      max="95" 
                      value={sticker.y}
                      onChange={(e) => updateSticker(sticker.id, { y: Number(e.target.value) })}
                      className="w-full accent-rose-500 cursor-pointer h-1 rounded bg-slate-800"
                    />
                  </div>

                  {/* Scale */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Ukuran:</span>
                      <span>{sticker.scale.toFixed(1)}x</span>
                    </div>
                    <input 
                      type="range" 
                      min="0.5" 
                      max="3.0" 
                      step="0.1"
                      value={sticker.scale}
                      onChange={(e) => updateSticker(sticker.id, { scale: Number(e.target.value) })}
                      className="w-full accent-rose-500 cursor-pointer h-1 rounded bg-slate-800"
                    />
                  </div>

                  {/* Rotation */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Putaran:</span>
                      <span>{sticker.rotation}°</span>
                    </div>
                    <input 
                      type="range" 
                      min="-180" 
                      max="180" 
                      value={sticker.rotation}
                      onChange={(e) => updateSticker(sticker.id, { rotation: Number(e.target.value) })}
                      className="w-full accent-rose-500 cursor-pointer h-1 rounded bg-slate-800"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
