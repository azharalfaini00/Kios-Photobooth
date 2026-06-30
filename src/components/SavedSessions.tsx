import { useState } from 'react';
import { SavedSession, Language } from '../types';
import { LOCALIZATION } from '../data';
import { Trash2, Calendar, FileText, Download, Printer, ExternalLink, RefreshCw, X } from 'lucide-react';
import QRCode from 'qrcode';

interface SavedSessionsProps {
  sessions: SavedSession[];
  onDeleteSession: (id: string) => void;
  language: Language;
}

export default function SavedSessions({
  sessions,
  onDeleteSession,
  language
}: SavedSessionsProps) {
  const t = LOCALIZATION[language];
  const [selectedSession, setSelectedSession] = useState<SavedSession | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isGeneratingQr, setIsGeneratingQr] = useState(false);

  const handleSelectSession = async (session: SavedSession) => {
    setSelectedSession(session);
    setQrCodeUrl('');
    setIsGeneratingQr(true);

    try {
      // First try uploading to server for true mobile scanning, or fallback to offline raw download link
      const uploadRes = await fetch('/api/photo/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: session.stripUrl })
      });

      if (uploadRes.ok) {
        const data = await uploadRes.json();
        const qrCodeData = await QRCode.toDataURL(data.downloadUrl, {
          width: 256,
          margin: 2,
          color: {
            dark: '#1e293b',
            light: '#ffffff'
          }
        });
        setQrCodeUrl(qrCodeData);
      } else {
        throw new Error('Server upload failed');
      }
    } catch (err) {
      console.warn('QR Code fell back to offline local file download link:', err);
      try {
        // Fallback to local base64 QR code directly (some scanners support base64, though they are large)
        const qrCodeData = await QRCode.toDataURL(session.stripUrl.substring(0, 2000), {
          width: 256,
          margin: 2
        });
        setQrCodeUrl(qrCodeData);
      } catch (e) {
        console.error(e);
      }
    } finally {
      setIsGeneratingQr(false);
    }
  };

  const handlePrint = (stripUrl: string) => {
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
          <img src="${stripUrl}" />
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-4" id="saved-sessions-container">
      {sessions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center" id="no-sessions-view">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4 text-slate-500">
            <FileText className="w-8 h-8" />
          </div>
          <p className="text-sm font-semibold text-slate-300">{t.noHistory}</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs leading-normal">
            Hasil jepretan Anda akan tersimpan secara offline di browser lokal kios ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[350px] overflow-y-auto p-1" id="sessions-grid">
          {sessions.map((session) => (
            <div
              key={session.id}
              id={`session-card-${session.id}`}
              className="group relative bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 overflow-hidden transition-all duration-300 cursor-pointer"
              onClick={() => handleSelectSession(session)}
            >
              <div className="aspect-[3/4] overflow-hidden bg-slate-950 flex items-center justify-center p-2">
                <img 
                  src={session.stripUrl} 
                  alt="Captured strip" 
                  className="max-h-full max-w-full object-contain rounded shadow transition-transform duration-500 group-hover:scale-105" 
                />
              </div>

              {/* info bar */}
              <div className="p-3 bg-slate-900/60 backdrop-blur-xs border-t border-white/5 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-mono text-slate-400 capitalize flex items-center gap-1 leading-none">
                    <Calendar className="w-2.5 h-2.5 text-rose-400" />
                    {new Date(session.timestamp).toLocaleDateString(language === 'ko' ? 'ko-KR' : 'id-ID', {
                      month: 'short',
                      day: 'numeric'
                    })}
                  </p>
                  <p className="text-[9px] font-bold text-white uppercase mt-1 leading-none">
                    {session.mode.replace('_', ' ')}
                  </p>
                </div>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                  id={`delete-btn-${session.id}`}
                  title="Hapus sesi"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Detail & Print Ready QR view */}
      {selectedSession && (
        <div 
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelectedSession(null)}
          id="session-detail-modal"
        >
          <div 
            className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative"
            onClick={(e) => e.stopPropagation()}
            id="session-detail-content"
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedSession(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-slate-400 hover:text-white hover:bg-black/60 transition-all z-10"
              id="close-modal-btn"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left Column: Big Image Preview */}
            <div className="md:w-1/2 p-6 bg-slate-950 flex items-center justify-center">
              <div className="max-h-[60vh] flex items-center justify-center">
                <img 
                  src={selectedSession.stripUrl} 
                  alt="Full Strip" 
                  className="max-h-full max-w-full object-contain rounded-lg shadow-xl"
                  id="preview-strip-img"
                />
              </div>
            </div>

            {/* Right Column: Interaction details & QR */}
            <div className="md:w-1/2 p-6 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10">
              <div className="space-y-4">
                <div>
                  <span className="px-2.5 py-1 rounded bg-rose-500/10 text-rose-400 text-[10px] font-bold uppercase tracking-wider">
                    {selectedSession.mode.replace('_', ' ')}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-1.5 leading-tight">Detail Hasil Foto</h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    Diambil: {new Date(selectedSession.timestamp).toLocaleString()}
                  </p>
                </div>

                <hr className="border-white/5" />

                {/* QR Sharing */}
                <div className="flex flex-col items-center p-4 rounded-2xl bg-white/5 border border-white/5 text-center" id="qr-sharing-panel">
                  {isGeneratingQr ? (
                    <div className="h-32 flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 text-rose-500 animate-spin" />
                      <span className="text-xs text-slate-400 font-semibold">Mengunggah ke server...</span>
                    </div>
                  ) : qrCodeUrl ? (
                    <div className="space-y-3">
                      <div className="w-36 h-36 bg-white p-2 rounded-xl inline-block shadow-lg">
                        <img src={qrCodeUrl} alt="Download QR" className="w-full h-full" id="qr-code-img" />
                      </div>
                      <p className="text-xs font-bold text-white">{t.shareQr}</p>
                      <p className="text-[10px] text-slate-400 max-w-[200px] leading-normal mx-auto">
                        Pindai QR Code di atas dengan kamera HP untuk langsung menyimpan foto ini dalam kualitas HD.
                      </p>
                    </div>
                  ) : (
                    <div className="py-6 text-xs text-slate-500">QR Code tidak tersedia offline.</div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                <a
                  href={selectedSession.stripUrl}
                  download={`photobooth_${selectedSession.id}.png`}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-bold border border-white/5 transition-all"
                  id="download-strip-btn"
                >
                  <Download className="w-4 h-4" />
                  {t.downloadBtn}
                </a>

                <button
                  onClick={() => handlePrint(selectedSession.stripUrl)}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-500/15"
                  id="print-strip-btn"
                >
                  <Printer className="w-4 h-4" />
                  {t.printBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
