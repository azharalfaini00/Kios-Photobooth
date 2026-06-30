import { BeautySettings, Language } from '../types';
import { COLOR_GRADING_PRESETS, LOCALIZATION } from '../data';
import { 
  Sparkles, 
  Sun, 
  Contrast, 
  Layers, 
  Smile, 
  Maximize, 
  Eye, 
  Video,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface BeautySelectorProps {
  settings: BeautySettings;
  onChange: (newSettings: BeautySettings) => void;
  language: Language;
}

export default function BeautySelector({
  settings,
  onChange,
  language
}: BeautySelectorProps) {
  const t = LOCALIZATION[language];

  const updateSetting = <K extends keyof BeautySettings>(key: K, value: BeautySettings[K]) => {
    onChange({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="flex flex-col gap-6" id="beauty-selector-container">
      {/* Smart AI Shutter & Centering Bento Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="ai-smart-cards">
        <div 
          onClick={() => updateSetting('smileDetection', !settings.smileDetection)}
          className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all duration-300 border ${
            settings.smileDetection 
              ? 'bg-rose-500/10 border-rose-500/30' 
              : 'bg-white/5 border-white/5 hover:border-white/10'
          }`}
          id="toggle-smile-detection"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${settings.smileDetection ? 'bg-rose-500 text-white' : 'bg-white/5 text-slate-400'}`}>
              <Smile className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-tight">{t.smileAuto}</h4>
              <p className="text-xs text-slate-400 mt-0.5">Auto-snap on smiling</p>
            </div>
          </div>
          <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
            settings.smileDetection ? 'border-rose-500 bg-rose-500' : 'border-slate-600'
          }`}>
            {settings.smileDetection && <div className="w-2 h-2 bg-white rounded-full" />}
          </div>
        </div>

        <div 
          onClick={() => updateSetting('aiFaceCenter', !settings.aiFaceCenter)}
          className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all duration-300 border ${
            settings.aiFaceCenter 
              ? 'bg-purple-500/10 border-purple-500/30' 
              : 'bg-white/5 border-white/5 hover:border-white/10'
          }`}
          id="toggle-face-center"
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${settings.aiFaceCenter ? 'bg-purple-500 text-white' : 'bg-white/5 text-slate-400'}`}>
              <Maximize className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white leading-tight">{t.faceCenterAuto}</h4>
              <p className="text-xs text-slate-400 mt-0.5">Crop and center face</p>
            </div>
          </div>
          <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 ${
            settings.aiFaceCenter ? 'border-purple-500 bg-purple-500' : 'border-slate-600'
          }`}>
            {settings.aiFaceCenter && <div className="w-2 h-2 bg-white rounded-full" />}
          </div>
        </div>
      </div>

      {/* sliders */}
      <div className="space-y-4" id="sliders-adjustment">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-rose-400" />
          {t.adjustments}
        </h3>

        {/* Skin Smoothing */}
        <div className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/5" id="smoothing-adjust">
          <div className="flex justify-between text-sm">
            <span className="text-slate-300 font-medium flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              {t.smoothing}
            </span>
            <span className="text-rose-400 font-bold font-mono text-xs">{settings.smoothing}%</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={settings.smoothing}
            onChange={(e) => updateSetting('smoothing', Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </div>

        {/* Brightness */}
        <div className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/5" id="brightness-adjust">
          <div className="flex justify-between text-sm">
            <span className="text-slate-300 font-medium flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              {t.brightness}
            </span>
            <span className="text-amber-400 font-bold font-mono text-xs">{settings.brightness}%</span>
          </div>
          <input 
            type="range" 
            min="50" 
            max="150" 
            value={settings.brightness}
            onChange={(e) => updateSetting('brightness', Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </div>

        {/* Contrast */}
        <div className="space-y-1.5 p-3 rounded-xl bg-white/5 border border-white/5" id="contrast-adjust">
          <div className="flex justify-between text-sm">
            <span className="text-slate-300 font-medium flex items-center gap-2">
              <Contrast className="w-4 h-4 text-cyan-400" />
              {t.contrast}
            </span>
            <span className="text-cyan-400 font-bold font-mono text-xs">{settings.contrast}%</span>
          </div>
          <input 
            type="range" 
            min="50" 
            max="150" 
            value={settings.contrast}
            onChange={(e) => updateSetting('contrast', Number(e.target.value))}
            className="w-full accent-rose-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Cinematic Color Grading presets */}
      <div className="space-y-3" id="color-grading-presets">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Video className="w-3.5 h-3.5 text-indigo-400" />
          {t.colorGrading}
        </h3>

        <div className="grid grid-cols-2 gap-2" id="grading-preset-grid">
          {COLOR_GRADING_PRESETS.map((preset) => {
            const isSelected = settings.colorGrading === preset.id;
            return (
              <button
                key={preset.id}
                id={`grading-${preset.id}`}
                onClick={() => updateSetting('colorGrading', preset.id as any)}
                className={`py-2 px-3 text-left rounded-xl transition-all duration-300 text-xs font-semibold flex items-center justify-between border ${
                  isSelected 
                    ? 'bg-indigo-500/20 text-white border-indigo-500/50 shadow-sm shadow-indigo-500/10' 
                    : 'bg-white/5 text-slate-300 border-white/5 hover:border-white/10'
                }`}
              >
                <span>{preset.label[language]}</span>
                {isSelected && <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* AI Bokeh Background Blur & Film Grain */}
      <div className="space-y-3 p-4 rounded-2xl bg-white/5 border border-white/5" id="ai-filters-extra">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-fuchsia-400" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{t.bokeh}</span>
          </div>
          <button
            onClick={() => updateSetting('aiBokeh', !settings.aiBokeh)}
            className={`w-10 h-6 rounded-full p-1 transition-all duration-300 ${
              settings.aiBokeh ? 'bg-fuchsia-500' : 'bg-slate-700'
            }`}
            id="toggle-bokeh"
          >
            <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
              settings.aiBokeh ? 'translate-x-4' : 'translate-x-0'
            }`} />
          </button>
        </div>

        {settings.aiBokeh && (
          <div className="pt-2" id="bokeh-slider-panel">
            <input 
              type="range" 
              min="0" 
              max="10" 
              value={settings.bokehStrength}
              onChange={(e) => updateSetting('bokehStrength', Number(e.target.value))}
              className="w-full accent-fuchsia-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>Soft Focus</span>
              <span>Ultra Bokeh</span>
            </div>
          </div>
        )}

        <hr className="border-white/5 my-2" />

        <div className="flex justify-between items-center" id="grain-setting-toggle">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">{t.filmGrain}</span>
          </div>
          <button
            onClick={() => updateSetting('filmGrain', !settings.filmGrain)}
            className={`w-10 h-6 rounded-full p-1 transition-all duration-300 ${
              settings.filmGrain ? 'bg-amber-500' : 'bg-slate-700'
            }`}
            id="toggle-film-grain"
          >
            <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-300 ${
              settings.filmGrain ? 'translate-x-4' : 'translate-x-0'
            }`} />
          </button>
        </div>
      </div>
    </div>
  );
}
