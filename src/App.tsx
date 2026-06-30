import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Sparkles, 
  Palette, 
  Smile, 
  History, 
  ArrowLeft, 
  ArrowRight,
  RefreshCw,
  QrCode,
  Download,
  Printer,
  FileText,
  Volume2,
  Tv,
  X,
  Play,
  Languages,
  Check,
  Video
} from 'lucide-react';
import QRCode from 'qrcode';

import { 
  Language, 
  CaptureMode, 
  BeautySettings, 
  Backdrop, 
  FrameTemplate, 
  SavedSession, 
  Sticker 
} from './types';

import { LOCALIZATION, BACKDROP_PRESETS } from './data';
import LanguageSelector from './components/LanguageSelector';
import BeautySelector from './components/BeautySelector';
import BackdropSelector from './components/BackdropSelector';
import TemplateEditor from './components/TemplateEditor';
import SavedSessions from './components/SavedSessions';
import CameraView from './components/CameraView';
import StripRenderer from './components/StripRenderer';

// Default initial beauty adjustments
const DEFAULT_BEAUTY_SETTINGS: BeautySettings = {
  smoothing: 40,
  brightness: 105,
  contrast: 100,
  saturation: 105,
  colorGrading: 'none',
  filmGrain: true,
  aiBokeh: false,
  bokehStrength: 4,
  aiFaceCenter: true,
  smileDetection: false
};

// Default template presets
const DEFAULT_TEMPLATE: FrameTemplate = {
  id: 'template_default',
  name: 'Default Pastels',
  layout: '4-cut',
  backgroundColor: '#ffffff',
  borderColor: '#e2e8f0',
  textColor: '#1e293b',
  textLabel: 'SUMMER MEMORIES',
  watermarkEnabled: true,
  watermarkText: 'PHOTOBOOTH KOREA',
  stickers: []
};

export default function App() {
  // Screen views: 'home' | 'choose_mode' | 'shooting_booth' | 'results'
  const [activeScreen, setActiveScreen] = useState<'home' | 'choose_mode' | 'shooting_booth' | 'results'>('home');
  const [language, setLanguage] = useState<Language>('id');
  const [captureMode, setCaptureMode] = useState<CaptureMode>('photo_strip');

  // Active configurations
  const [beautySettings, setBeautySettings] = useState<BeautySettings>(DEFAULT_BEAUTY_SETTINGS);
  const [selectedBackdrop, setSelectedBackdrop] = useState<Backdrop>(BACKDROP_PRESETS[0]);
  const [customBackdrops, setCustomBackdrops] = useState<Backdrop[]>([]);
  const [frameTemplate, setFrameTemplate] = useState<FrameTemplate>(DEFAULT_TEMPLATE);

  // Active capturing session variables
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [capturedVideoUrl, setCapturedVideoUrl] = useState<string>('');
  const [finalRenderedStrip, setFinalRenderedStrip] = useState<string>('');

  // Local Offline History sessions
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);

  // Sharing & Download States
  const [uploadingToCloud, setUploadingToCloud] = useState(false);
  const [cloudDownloadUrl, setCloudDownloadUrl] = useState('');
  const [shareQrBase64, setShareQrBase64] = useState('');

  const t = LOCALIZATION[language];

  // 1. Load Local Sessions on mount (Offline Mode Storage)
  useEffect(() => {
    try {
      const stored = localStorage.getItem('korean_photobooth_history');
      if (stored) {
        setSavedSessions(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed loading local history:", e);
    }
  }, []);

  // Sync templates layout according to selected capture mode
  useEffect(() => {
    setFrameTemplate((prev) => ({
      ...prev,
      layout: captureMode === 'polaroid' ? 'polaroid' : '4-cut',
      textLabel: captureMode === 'polaroid' ? 'SMILE!' : 'SUMMER MEMORIES'
    }));
  }, [captureMode]);

  // Add custom Generated AI Background to list
  const handleAddCustomBackdrop = (newBackdrop: Backdrop) => {
    setCustomBackdrops((prev) => [newBackdrop, ...prev]);
  };

  // Delete captured session
  const handleDeleteSession = (id: string) => {
    const updated = savedSessions.filter((s) => s.id !== id);
    setSavedSessions(updated);
    try {
      localStorage.setItem('korean_photobooth_history', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  // Triggered when camera captures snapshots
  const handlePhotosCaptured = (photos: string[]) => {
    setCapturedPhotos(photos);
    setCapturedVideoUrl('');
    // Auto transition to results stage where StripRenderer will compile it
    setActiveScreen('results');
  };

  // Triggered when video booth capture completes
  const handleVideoCaptured = (videoUrl: string) => {
    setCapturedVideoUrl(videoUrl);
    setCapturedPhotos([]);
    setFinalRenderedStrip(''); // No strip layout needed for raw video booth
    setActiveScreen('results');
  };

  // Triggered when StripRenderer compiles high-res PNG image base64
  const handleRenderComplete = async (stripBase64: string) => {
    setFinalRenderedStrip(stripBase64);
    
    // Auto initiate backend upload to generate QR code sharing links dynamically
    setUploadingToCloud(true);
    setCloudDownloadUrl('');
    setShareQrBase64('');
    
    try {
      const res = await fetch('/api/photo/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: stripBase64, mimeType: 'image/png' })
      });

      if (res.ok) {
        const data = await res.json();
        setCloudDownloadUrl(data.downloadUrl);
        
        // Render high contrast QR Code
        const qrCodeData = await QRCode.toDataURL(data.downloadUrl, {
          width: 300,
          margin: 2,
          color: {
            dark: '#1e293b',
            light: '#ffffff'
          }
        });
        setShareQrBase64(qrCodeData);
      }
    } catch (e) {
      console.warn("Offline fallback for QR Code generation:", e);
    } finally {
      setUploadingToCloud(false);
    }
  };

  // Save rendering to Local Kiosk Storage (Offline persistence)
  const handleSaveToKiosk = () => {
    const newSession: SavedSession = {
      id: `session_${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: captureMode,
      images: capturedPhotos,
      stripUrl: finalRenderedStrip || capturedPhotos[0] || '',
      videoUrl: capturedVideoUrl
    };

    const updated = [newSession, ...savedSessions];
    setSavedSessions(updated);
    try {
      localStorage.setItem('korean_photobooth_history', JSON.stringify(updated));
      alert("Foto berhasil disimpan ke galeri lokal Kios!");
    } catch (e) {
      console.error(e);
      alert("Gagal menyimpan secara lokal. Penyimpanan browser penuh.");
    }
  };

  // Native Print trigger
  const handlePrint = () => {
    const printUrl = finalRenderedStrip || capturedPhotos[0];
    if (!printUrl) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>Cetak Foto - Korean Photobooth</title>
          <style>
            body { margin: 0; display: flex; justify-content: center; align-items: center; background: white; height: 100vh; }
            img { max-height: 98vh; max-width: 98vw; object-fit: contain; }
            @page { size: auto; margin: 0mm; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <img src="${printUrl}" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-[#fdfbfb] to-[#ebedee] text-[#1d1d1f] selection:bg-[#6633ff] selection:text-white flex flex-col font-sans relative ${beautySettings.filmGrain ? 'film-grain' : ''}`} id="photobooth-root">
      
      {/* 1. Header Bar: Multi-language & Touchscreen Status */}
      <header className="px-6 py-4 border-b border-black/5 flex items-center justify-between glass-panel sticky top-0 z-40" id="global-header">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff3366] to-[#6633ff] flex items-center justify-center shadow-lg shadow-pink-500/10">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wider uppercase font-display bg-gradient-to-r from-[#ff3366] to-[#6633ff] -webkit-background-clip-text text-transparent">
              {language === 'ko' ? "인생네컷" : "Korean Kiosk"}
            </h1>
            <p className="text-[10px] text-[#86868b] font-mono tracking-widest uppercase flex items-center gap-1 leading-none mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
              {t.kioskMode}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Language selector popup */}
          <LanguageSelector currentLanguage={language} onLanguageChange={setLanguage} />
        </div>
      </header>

      {/* 2. Primary Layout Stage with transitions */}
      <main className="flex-grow flex items-center justify-center p-4 sm:p-6" id="viewports-stage">
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: KIOSK HOME/BERANDA */}
          {activeScreen === 'home' && (
            <motion.div
              key="home-screen"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
              id="viewport-home"
            >
              {/* Left Column: Big Start Button Call To Action */}
              <div className="md:col-span-7 flex flex-col justify-between p-8 sm:p-10 rounded-3xl glass-panel border border-white/50 shadow-2xl relative overflow-hidden" id="start-cta-card">
                {/* Background ambient lighting effects */}
                <div className="absolute -top-16 -left-16 w-52 h-52 bg-[#ff3366]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-16 -right-16 w-52 h-52 bg-[#6633ff]/10 rounded-full blur-3xl pointer-events-none" />

                <div className="space-y-4 relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1d1d1f] text-[10px] font-bold tracking-widest text-[#00ffcc] uppercase shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    Kiosk Premium Edition
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-extrabold font-display leading-tight tracking-tight text-[#1d1d1f]">
                    {t.title}
                  </h1>
                  
                  <p className="text-slate-600 text-sm leading-relaxed max-w-md">
                    {t.subtitle}
                  </p>
                </div>

                <div className="mt-8 relative z-10 space-y-4">
                  <button
                    onClick={() => setActiveScreen('choose_mode')}
                    className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-gradient-to-r from-[#6633ff] to-[#ff3366] hover:brightness-110 text-white font-bold font-display text-sm tracking-wider flex items-center justify-center gap-3 transition-all duration-300 shadow-xl shadow-indigo-500/10 hover:scale-[1.01] active:scale-95 cursor-pointer border-none"
                    id="start-button-trigger"
                  >
                    <span>{t.startBtn}</span>
                    <ArrowRight className="w-5 h-5 animate-pulse" />
                  </button>

                  <div className="flex justify-center items-center gap-6 text-[10px] text-slate-500 font-mono tracking-wider">
                    <span>⚡ AI Backgrounds</span>
                    <span>✨ Beauty Filters</span>
                    <span>🏷️ 4-Cut Strip</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Local Gallery History */}
              <div className="md:col-span-5 p-6 rounded-3xl glass-panel-light border border-white/40 flex flex-col justify-between max-h-[500px]" id="gallery-history-card">
                <div className="space-y-4 flex-grow flex flex-col">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <History className="w-3.5 h-3.5 text-[#ff3366]" />
                      {t.history}
                    </h3>
                    <span className="text-[10px] font-mono text-[#ff3366] bg-[#ff3366]/10 px-2 py-0.5 rounded-full font-bold">
                      {savedSessions.length} Saved
                    </span>
                  </div>

                  <div className="flex-grow overflow-y-auto pr-1" id="saved-history-scroller">
                    <SavedSessions 
                      sessions={savedSessions} 
                      onDeleteSession={handleDeleteSession} 
                      language={language} 
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: CHOOSE PRINT & CAPTURE MODE */}
          {activeScreen === 'choose_mode' && (
            <motion.div
              key="choose-mode-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full max-w-4xl space-y-6"
              id="viewport-choose-mode"
            >
              <div className="flex items-center justify-between" id="choose-mode-header">
                <button
                  onClick={() => setActiveScreen('home')}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-500 hover:text-[#1d1d1f] rounded-xl bg-white border border-black/5 shadow-sm transition-all cursor-pointer"
                  id="back-home-from-choose"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.backToHome}</span>
                </button>

                <h2 className="text-xs font-extrabold font-display tracking-widest text-[#86868b] uppercase">
                  {t.chooseMode}
                </h2>
              </div>

              {/* Grid of modes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="capture-modes-grid">
                
                {/* Mode 1: Korean 4-Cut Strip */}
                <div 
                  onClick={() => {
                    setCaptureMode('photo_strip');
                    setActiveScreen('shooting_booth');
                  }}
                  className={`p-6 rounded-3xl border cursor-pointer flex gap-4 items-start transition-all duration-300 relative overflow-hidden group ${
                    captureMode === 'photo_strip' 
                      ? 'bg-white border-[#6633ff] shadow-xl shadow-[#6633ff]/5' 
                      : 'glass-panel-light border-white/50 hover:border-slate-300'
                  }`}
                  id="mode-card-photo-strip"
                >
                  <div className="p-3 rounded-2xl bg-gradient-to-tr from-[#6633ff] to-[#ff3366] text-white shrink-0 group-hover:scale-110 transition-transform">
                    <Palette className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-[#1d1d1f]">{t.modePhotoStrip}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{t.modeDescPhotoStrip}</p>
                    <span className="inline-block mt-1.5 text-[9px] font-mono text-[#6633ff] font-bold tracking-wider bg-[#6633ff]/10 px-2 py-0.5 rounded">RECOMMENDED</span>
                  </div>
                </div>

                {/* Mode 2: Polaroid */}
                <div 
                  onClick={() => {
                    setCaptureMode('polaroid');
                    setActiveScreen('shooting_booth');
                  }}
                  className={`p-6 rounded-3xl border cursor-pointer flex gap-4 items-start transition-all duration-300 relative overflow-hidden group ${
                    captureMode === 'polaroid' 
                      ? 'bg-white border-amber-500 shadow-xl shadow-amber-500/5' 
                      : 'glass-panel-light border-white/50 hover:border-slate-300'
                  }`}
                  id="mode-card-polaroid"
                >
                  <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white shrink-0 group-hover:scale-110 transition-transform">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-[#1d1d1f]">{t.modePolaroid}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{t.modeDescPolaroid}</p>
                    <span className="inline-block mt-1.5 text-[9px] font-mono text-amber-500 font-bold tracking-wider bg-amber-500/10 px-2 py-0.5 rounded">RETRO STYLE</span>
                  </div>
                </div>

                {/* Mode 3: GIF Boomerang */}
                <div 
                  onClick={() => {
                    setCaptureMode('gif_loop');
                    setActiveScreen('shooting_booth');
                  }}
                  className={`p-6 rounded-3xl border cursor-pointer flex gap-4 items-start transition-all duration-300 relative overflow-hidden group ${
                    captureMode === 'gif_loop' 
                      ? 'bg-white border-cyan-500 shadow-xl shadow-cyan-500/5' 
                      : 'glass-panel-light border-white/50 hover:border-slate-300'
                  }`}
                  id="mode-card-gif-loop"
                >
                  <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-500 text-white shrink-0 group-hover:scale-110 transition-transform">
                    <Smile className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-[#1d1d1f]">{t.modeGifLoop}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{t.modeDescGifLoop}</p>
                    <span className="inline-block mt-1.5 text-[9px] font-mono text-cyan-500 font-bold tracking-wider bg-cyan-500/10 px-2 py-0.5 rounded">BOOMERANG</span>
                  </div>
                </div>

                {/* Mode 4: Video Booth */}
                <div 
                  onClick={() => {
                    setCaptureMode('video_booth');
                    setActiveScreen('shooting_booth');
                  }}
                  className={`p-6 rounded-3xl border cursor-pointer flex gap-4 items-start transition-all duration-300 relative overflow-hidden group ${
                    captureMode === 'video_booth' 
                      ? 'bg-white border-purple-500 shadow-xl shadow-purple-500/5' 
                      : 'glass-panel-light border-white/50 hover:border-slate-300'
                  }`}
                  id="mode-card-video-booth"
                >
                  <div className="p-3 rounded-2xl bg-gradient-to-tr from-purple-500 to-indigo-500 text-white shrink-0 group-hover:scale-110 transition-transform">
                    <Video className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-[#1d1d1f]">{t.modeVideoBooth}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{t.modeDescVideoBooth}</p>
                    <span className="inline-block mt-1.5 text-[9px] font-mono text-purple-500 font-bold tracking-wider bg-purple-500/10 px-2 py-0.5 rounded">HD RECORDING</span>
                  </div>
                </div>

              </div>
            </motion.div>
          )}

          {/* SCREEN 3: INTERACTIVE SHOOTING BOOTH */}
          {activeScreen === 'shooting_booth' && (
            <motion.div
              key="shooting-booth-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
              id="viewport-shooting"
            >
              {/* Back controls */}
              <div className="lg:col-span-12 flex justify-between items-center" id="shooting-header-controls">
                <button
                  onClick={() => setActiveScreen('choose_mode')}
                  className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-slate-500 hover:text-[#1d1d1f] rounded-xl bg-white border border-black/5 shadow-sm transition-all cursor-pointer"
                  id="back-choose-mode"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Ubah Mode</span>
                </button>

                <div className="text-xs text-slate-500 font-mono tracking-widest uppercase">
                  AKTIF: <span className="text-[#ff3366] font-bold">{captureMode.replace('_', ' ').toUpperCase()}</span>
                </div>
              </div>

              {/* Left Side: LIVE CAMERA FEED VIEWPORT */}
              <div className="lg:col-span-7 flex flex-col justify-center" id="shooting-camera-col">
                <CameraView
                  mode={captureMode}
                  settings={beautySettings}
                  backdrop={selectedBackdrop}
                  onPhotosCaptured={handlePhotosCaptured}
                  onVideoCaptured={handleVideoCaptured}
                  language={language}
                />
              </div>

              {/* Right Side: ADJUSTMENTS & FILTER SETTING PANEL */}
              <div className="lg:col-span-5 flex flex-col gap-4" id="shooting-adjustments-col">
                <div className="flex-grow p-6 rounded-3xl glass-panel border border-white/50 flex flex-col shadow-xl" id="adjustments-panel-card">
                  
                  {/* Dynamic Tab controllers */}
                  <div className="flex gap-1.5 p-1 rounded-xl bg-black/5 border border-black/5 mb-6" id="adjustments-tab-buttons">
                    <button
                      onClick={() => {}}
                      className="flex-grow py-2 px-3 rounded-lg text-xs font-bold bg-gradient-to-r from-[#6633ff] to-[#ff3366] text-white shadow-md border-none cursor-default"
                    >
                      Filter & AI Kiosk
                    </button>
                  </div>

                  <div className="flex-grow overflow-y-auto max-h-[420px] pr-1 space-y-8" id="settings-scroller">
                    {/* Beauty Settings */}
                    <BeautySelector 
                      settings={beautySettings} 
                      onChange={setBeautySettings} 
                      language={language} 
                    />

                    <hr className="border-black/5" />

                    {/* Background chroma key controls */}
                    <BackdropSelector
                      selectedBackdropId={selectedBackdrop.id}
                      onSelectBackdrop={setSelectedBackdrop}
                      customBackdrops={customBackdrops}
                      onAddCustomBackdrop={handleAddCustomBackdrop}
                      language={language}
                    />

                    {/* Template Customizer only for photo strip and polaroid layout */}
                    {captureMode !== 'video_booth' && (
                      <>
                        <hr className="border-black/5" />
                        <TemplateEditor
                          template={frameTemplate}
                          onChange={setFrameTemplate}
                          language={language}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 4: RENDERED RESULTS & SHARING STATION */}
          {activeScreen === 'results' && (
            <motion.div
              key="results-screen"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch"
              id="viewport-results"
            >
              {/* Left Column: Output Display rendering card */}
              <div className="md:col-span-6 p-6 rounded-3xl glass-panel border border-white/50 flex flex-col items-center justify-center min-h-[400px] shadow-2xl" id="results-render-col">
                
                {/* If captured static photos, render them into standard photostrip */}
                {capturedPhotos.length > 0 && (
                  <StripRenderer
                    capturedPhotos={capturedPhotos}
                    template={frameTemplate}
                    mode={captureMode}
                    onRenderComplete={handleRenderComplete}
                  />
                )}

                {/* If captured video booth recording, display video loop directly */}
                {capturedVideoUrl && (
                  <div className="w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-black/10 aspect-square bg-black relative" id="results-video-wrapper">
                    <video
                      src={capturedVideoUrl}
                      autoPlay
                      loop
                      controls
                      className="w-full h-full object-cover transform scale-x-[-1]"
                    />
                    <div className="absolute top-4 left-4 px-2.5 py-1 rounded bg-[#ff3366] text-white font-mono text-[9px] font-bold tracking-widest flex items-center gap-1">
                      <Tv className="w-3.5 h-3.5" />
                      LIVE REPLAY
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Downloads, Mobile QR codes, & Prints */}
              <div className="md:col-span-6 p-8 rounded-3xl glass-panel border border-white/50 flex flex-col justify-between shadow-2xl" id="results-sharing-col">
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold font-display leading-tight text-[#1d1d1f]">Yee-haw! Foto Cantikmu Sudah Jadi! 🎉</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Cetak langsung atau pindai QR Code di bawah untuk menyimpan versi HD ke ponselmu.
                    </p>
                  </div>

                  <hr className="border-black/5" />

                  {/* High-tech QR Sharing Station */}
                  <div className="p-4 rounded-2xl bg-black/5 border border-black/5 flex flex-col items-center text-center space-y-3" id="share-station-panel">
                    {uploadingToCloud ? (
                      <div className="h-40 flex flex-col items-center justify-center gap-3">
                        <RefreshCw className="w-7 h-7 text-[#ff3366] animate-spin" />
                        <span className="text-xs text-slate-500 font-semibold">{t.processing}</span>
                      </div>
                    ) : shareQrBase64 ? (
                      <div className="space-y-3">
                        <div className="w-40 h-40 bg-white p-2.5 rounded-2xl inline-block shadow-lg">
                          <img src={shareQrBase64} alt="Scan QR" className="w-full h-full" id="result-qr-img" />
                        </div>
                        <p className="text-xs font-bold text-slate-800 flex items-center justify-center gap-1.5">
                          <QrCode className="w-4 h-4 text-[#ff3366]" />
                          <span>{t.shareQr}</span>
                        </p>
                        <p className="text-[10px] text-slate-500 max-w-[260px] leading-normal mx-auto">
                          Arahkan kamera HP ke QR Code untuk melihat dan mengunduh foto strip kamu secara nirkabel!
                        </p>
                      </div>
                    ) : (
                      <div className="py-8 text-xs text-slate-400">
                        Pemuatan QR code gagal. Gunakan tombol download lokal di bawah untuk mengunduh.
                      </div>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="space-y-3 mt-8">
                  <div className="grid grid-cols-2 gap-3" id="results-actions-grid">
                    <button
                      onClick={handleSaveToKiosk}
                      className="py-3 px-4 rounded-xl text-xs font-bold bg-black/5 hover:bg-black/10 text-slate-700 border border-black/5 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      id="save-local-history-btn"
                    >
                      <Check className="w-4 h-4 text-[#ff3366]" />
                      <span>{t.saveLocal}</span>
                    </button>

                    <button
                      onClick={handlePrint}
                      className="py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-[#6633ff] to-[#ff3366] hover:brightness-110 text-white flex items-center justify-center gap-2 transition-all shadow-md shadow-pink-500/10 cursor-pointer border-none"
                      id="print-action-btn"
                    >
                      <Printer className="w-4 h-4" />
                      <span>{t.printBtn}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-3" id="results-re-actions">
                    <button
                      onClick={() => setActiveScreen('shooting_booth')}
                      className="py-3 px-4 rounded-xl text-xs font-bold bg-black/5 hover:bg-black/10 text-slate-600 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      id="retake-action-btn"
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>{t.retake}</span>
                    </button>

                    <button
                      onClick={() => {
                        setCapturedPhotos([]);
                        setCapturedVideoUrl('');
                        setFinalRenderedStrip('');
                        setActiveScreen('home');
                      }}
                      className="py-3 px-4 rounded-xl text-xs font-bold bg-black/5 hover:bg-black/10 text-slate-600 flex items-center justify-center gap-2 transition-all cursor-pointer"
                      id="home-action-btn"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{t.backToHome}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 3. Footer branding info */}
      <footer className="px-6 py-4 text-center text-[10px] text-slate-500 border-t border-black/5 glass-panel" id="global-footer">
        © 2026 Korean Photobooth Kiosk • Crafted with React & Tailwind CSS • Premium Event Suite
      </footer>
    </div>
  );
}
