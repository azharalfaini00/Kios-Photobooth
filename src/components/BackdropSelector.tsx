import { useState, CSSProperties } from 'react';
import { Backdrop, Language } from '../types';
import { BACKDROP_PRESETS, LOCALIZATION } from '../data';
import { Sparkles, Image, Check, RefreshCw, AlertCircle } from 'lucide-react';

interface BackdropSelectorProps {
  selectedBackdropId: string;
  onSelectBackdrop: (backdrop: Backdrop) => void;
  customBackdrops: Backdrop[];
  onAddCustomBackdrop: (backdrop: Backdrop) => void;
  language: Language;
}

export default function BackdropSelector({
  selectedBackdropId,
  onSelectBackdrop,
  customBackdrops,
  onAddCustomBackdrop,
  language
}: BackdropSelectorProps) {
  const t = LOCALIZATION[language];
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allBackdrops = [...BACKDROP_PRESETS, ...customBackdrops];

  const handleGenerateAiBackdrop = async () => {
    if (!aiPrompt.trim()) return;

    setIsGenerating(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/background/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.details || data.error || 'Server error generating backdrop');
      }

      if (data.imageUrl) {
        // AI image generation succeeded! Add as custom backdrop
        const newBackdrop: Backdrop = {
          id: `ai_${Date.now()}`,
          name: {
            id: `AI: ${aiPrompt}`,
            en: `AI: ${aiPrompt}`,
            ko: `AI: ${aiPrompt}`
          },
          type: 'image',
          value: data.imageUrl,
          isAiGenerated: true
        };
        onAddCustomBackdrop(newBackdrop);
        onSelectBackdrop(newBackdrop);
        setAiPrompt('');
      } else if (data.warning) {
        // Fallback triggered when Gemini API key is not set
        const randomGradients = [
          'linear-gradient(135deg, #f472b6 0%, #db2777 100%)',
          'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
          'linear-gradient(135deg, #38bdf8 0%, #0284c7 100%)',
          'linear-gradient(135deg, #34d399 0%, #059669 100%)',
          'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)'
        ];
        const fallbackValue = randomGradients[Math.floor(Math.random() * randomGradients.length)];
        
        const fallbackBackdrop: Backdrop = {
          id: `ai_fallback_${Date.now()}`,
          name: {
            id: `Premium Preset: ${aiPrompt}`,
            en: `Premium Preset: ${aiPrompt}`,
            ko: `스튜디오 프리셋: ${aiPrompt}`
          },
          type: 'gradient',
          value: fallbackValue,
          isAiGenerated: true
        };
        
        onAddCustomBackdrop(fallbackBackdrop);
        onSelectBackdrop(fallbackBackdrop);
        setAiPrompt('');
        
        // Show info warning
        setErrorMsg(data.warning);
        setTimeout(() => setErrorMsg(null), 5000);
      }
    } catch (error: any) {
      console.error(error);
      setErrorMsg(error.message || 'Gagal men-generate background. Silakan coba lagi.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col gap-6" id="backdrop-selector-container">
      {/* AI Backdrop Generator Form */}
      <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-500/10 to-purple-500/5 border border-indigo-500/15" id="ai-generator-panel">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          <h4 className="text-sm font-bold text-white tracking-wide">{t.aiRemoveBg}</h4>
        </div>
        
        <p className="text-xs text-slate-400 mb-3.5 leading-relaxed">
          Ganti background foto secara real-time dengan melambaikan tangan di layar hijau, atau tulis ide untuk dibuatkan oleh AI.
        </p>

        <div className="space-y-2" id="ai-input-form">
          <textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder={t.aiBgPlaceholder}
            disabled={isGenerating}
            rows={2}
            className="w-full px-3.5 py-2.5 text-xs bg-slate-900/60 text-white rounded-xl border border-white/10 focus:border-indigo-500/50 focus:outline-none resize-none transition-all placeholder:text-slate-500"
          />

          <button
            onClick={handleGenerateAiBackdrop}
            disabled={isGenerating || !aiPrompt.trim()}
            className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 transition-all duration-300 ${
              isGenerating || !aiPrompt.trim()
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-md shadow-indigo-600/15 hover:shadow-indigo-600/30'
            }`}
            id="generate-ai-backdrop-btn"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Membayangkan Latar Belakang...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t.aiBgBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Warning messages */}
        {errorMsg && (
          <div className="mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[10px] text-indigo-300 leading-normal" id="ai-info-box">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 text-indigo-400" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Grid of Preset Backdrops */}
      <div className="space-y-3" id="preset-backdrops">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Image className="w-3.5 h-3.5 text-rose-400" />
          PILIH BACKGROUND GREEN SCREEN
        </h3>

        <div className="grid grid-cols-2 gap-3" id="backdrops-grid">
          {allBackdrops.map((backdrop) => {
            const isSelected = selectedBackdropId === backdrop.id;
            
            // Generate visual style
            let bgStyle: CSSProperties = {};
            if (backdrop.type === 'color') {
              bgStyle = { backgroundColor: backdrop.value };
            } else if (backdrop.type === 'gradient') {
              bgStyle = { backgroundImage: backdrop.value };
            } else if (backdrop.type === 'image') {
              bgStyle = { 
                backgroundImage: `url(${backdrop.value})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              };
            }

            return (
              <div
                key={backdrop.id}
                id={`backdrop-${backdrop.id}`}
                onClick={() => onSelectBackdrop(backdrop)}
                className={`relative group h-20 rounded-2xl cursor-pointer overflow-hidden border-2 transition-all duration-300 ${
                  isSelected 
                    ? 'border-rose-500 shadow-lg shadow-rose-500/15 scale-102' 
                    : 'border-white/5 hover:border-white/25 hover:scale-101'
                }`}
              >
                <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-110" style={bgStyle} />
                
                {/* Visual Glass Tint Overlay */}
                <div className="absolute inset-x-0 bottom-0 p-2 bg-slate-950/80 backdrop-blur-xs border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold text-white truncate pr-2 leading-none">
                      {backdrop.name[language]}
                    </p>
                    {isSelected && (
                      <div className="w-3.5 h-3.5 bg-rose-500 rounded-full flex items-center justify-center text-white">
                        <Check className="w-2 h-2 stroke-[3]" />
                      </div>
                    )}
                  </div>
                </div>

                {backdrop.isAiGenerated && (
                  <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-indigo-600 text-white font-mono text-[8px] font-bold tracking-wide flex items-center gap-1 shadow">
                    <Sparkles className="w-2 h-2" />
                    AI
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
