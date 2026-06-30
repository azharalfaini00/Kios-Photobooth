import { Backdrop, FrameTemplate, Language } from './types';

export const LOCALIZATION: {
  [key in Language]: {
    title: string;
    subtitle: string;
    startBtn: string;
    offlineMode: string;
    langId: string;
    langEn: string;
    langKo: string;
    modePhotoStrip: string;
    modePolaroid: string;
    modeGifLoop: string;
    modeVideoBooth: string;
    modeDescPhotoStrip: string;
    modeDescPolaroid: string;
    modeDescGifLoop: string;
    modeDescVideoBooth: string;
    chooseMode: string;
    capture: string;
    beautyFilters: string;
    frameTemplate: string;
    history: string;
    smileAuto: string;
    faceCenterAuto: string;
    shutterCountdown: string;
    processing: string;
    shareQr: string;
    downloadBtn: string;
    printBtn: string;
    saveLocal: string;
    backToHome: string;
    retake: string;
    aiRemoveBg: string;
    aiBgPrompt: string;
    aiBgBtn: string;
    aiBgPlaceholder: string;
    filters: string;
    adjustments: string;
    brightness: string;
    contrast: string;
    saturation: string;
    smoothing: string;
    colorGrading: string;
    filmGrain: string;
    bokeh: string;
    stickers: string;
    customLabel: string;
    frameColor: string;
    shutterSound: string;
    handGestureInfo: string;
    slowMo: string;
    boomerang: string;
    capturedCount: string;
    noHistory: string;
    kioskMode: string;
  }
} = {
  id: {
    title: "Kios Photobooth Korea",
    subtitle: "Ambil foto estetik 4-Cut & Polaroid dengan filter kecantikan instan dan background bertenaga AI",
    startBtn: "Mulai Memotret ✨",
    offlineMode: "Mode Offline Aktif",
    langId: "Bahasa Indonesia",
    langEn: "English",
    langKo: "한국어",
    chooseMode: "PILIH MODE CETAK & VIDEO",
    modePhotoStrip: "Korean 4-Cut Strip",
    modePolaroid: "Polaroid Klasik",
    modeGifLoop: "GIF Boomerang",
    modeVideoBooth: "Video Booth Kiosk",
    modeDescPhotoStrip: "Cetak strip 4 foto memanjang vertikal ikonik khas mall Korea.",
    modeDescPolaroid: "Satu foto ikonik dengan border putih tebal ala kamera instan.",
    modeDescGifLoop: "Video bumerang 3 detik yang berulang-ulang dalam format GIF ceria.",
    modeDescVideoBooth: "Rekaman video berdurasi 6 detik dengan filter warna sinematik.",
    capture: "POTRET SEKARANG",
    beautyFilters: "Filter Kecantikan & AI",
    frameTemplate: "Desain Frame & Sticker",
    history: "Galeri Foto",
    smileAuto: "Shutter Deteksi Senyum",
    faceCenterAuto: "Auto Center Wajah AI",
    shutterCountdown: "Bersiaplah...",
    processing: "Sedang merender lembaran fotomu...",
    shareQr: "PINDAI QR UNTUK UNDUH",
    downloadBtn: "Unduh Foto",
    printBtn: "Cetak Foto (Siap Cetak)",
    saveLocal: "Simpan ke Galeri Kios",
    backToHome: "Kembali ke Beranda",
    retake: "Foto Ulang",
    aiRemoveBg: "Background removal & Layar Hijau AI",
    aiBgPrompt: "Tulis konsep latar belakang impianmu...",
    aiBgBtn: "Generate Latar AI",
    aiBgPlaceholder: "Contoh: Cherry blossom garden at sunset, neon seoul arcade...",
    filters: "Pilih Filter",
    adjustments: "Kecantikan Wajah",
    brightness: "Kecerahan",
    contrast: "Kontras",
    saturation: "Saturasi",
    smoothing: "Kehalusan Kulit",
    colorGrading: "Gradasi Warna Sinematik",
    filmGrain: "Tekstur Film Grain",
    bokeh: "Efek Blur Latar (Bokeh AI)",
    stickers: "Tempel Sticker Lucu",
    customLabel: "Label Teks Kustom",
    frameColor: "Warna Bingkai",
    shutterSound: "Suara Shutter",
    handGestureInfo: "Lambaikan tangan 🖐️ untuk memicu countdown otomatis!",
    slowMo: "Video Slow Motion",
    boomerang: "Gaya Boomerang",
    capturedCount: "Foto Ke-",
    noHistory: "Belum ada sesi foto yang tersimpan di kios ini.",
    kioskMode: "Mode Kios Layar Sentuh"
  },
  en: {
    title: "Korean Photobooth Kiosk",
    subtitle: "Snap beautiful 4-Cut & Polaroid photos with instant beauty filters and AI-generated backdrops",
    startBtn: "Start Photobooth ✨",
    offlineMode: "Offline Mode Active",
    langId: "Bahasa Indonesia",
    langEn: "English",
    langKo: "한국어",
    chooseMode: "CHOOSE PRINT & VIDEO MODE",
    modePhotoStrip: "Korean 4-Cut Strip",
    modePolaroid: "Classic Polaroid",
    modeGifLoop: "Boomerang GIF",
    modeVideoBooth: "Video Booth Kiosk",
    modeDescPhotoStrip: "Traditional vertical 4-cut photo strip popular in Korean photo studios.",
    modeDescPolaroid: "Iconic single shot framed in a wide-bottom retro instant border.",
    modeDescGifLoop: "A playful 3-second looping motion clip output as an animated GIF.",
    modeDescVideoBooth: "A high-definition 6-second motion capture with cinematic color grading.",
    capture: "SNAP PHOTO",
    beautyFilters: "Beauty & AI Filters",
    frameTemplate: "Frame Template & Stickers",
    history: "Photo History",
    smileAuto: "Auto-Smile Shutter",
    faceCenterAuto: "AI Auto-Face Centering",
    shutterCountdown: "Get ready...",
    processing: "Rendering your customized strip...",
    shareQr: "SCAN QR TO DOWNLOAD",
    downloadBtn: "Download Photo",
    printBtn: "Print Photo (Print-Ready)",
    saveLocal: "Save to Kiosk Gallery",
    backToHome: "Back to Main",
    retake: "Retake Photo",
    aiRemoveBg: "AI Background & Green Screen",
    aiBgPrompt: "Describe your dream backdrop...",
    aiBgBtn: "Generate AI Backdrop",
    aiBgPlaceholder: "E.g.: Cherry blossom garden at sunset, neon seoul arcade...",
    filters: "Select Filters",
    adjustments: "Beauty Adjustments",
    brightness: "Brightness",
    contrast: "Contrast",
    saturation: "Saturation",
    smoothing: "Skin Smoothing",
    colorGrading: "Cinematic Color Grading",
    filmGrain: "Analog Film Grain",
    bokeh: "Background Blur (AI Bokeh)",
    stickers: "Add Cute Stickers",
    customLabel: "Custom Frame Text",
    frameColor: "Frame Color",
    shutterSound: "Shutter Sound",
    handGestureInfo: "Wave your hand 🖐️ to auto-trigger the countdown!",
    slowMo: "Slow Motion Effect",
    boomerang: "Boomerang Mode",
    capturedCount: "Photo #",
    noHistory: "No sessions captured in this local kiosk yet.",
    kioskMode: "Touchscreen Kiosk Mode"
  },
  ko: {
    title: "인생네컷 - 한국식 네컷사진",
    subtitle: "자연스러운 뷰티 필터와 AI 배경 지우개로 소중한 순간을 예쁘게 인화하세요",
    startBtn: "촬영 시작하기 ✨",
    offlineMode: "오프라인 모드 활성화됨",
    langId: "Bahasa Indonesia",
    langEn: "English",
    langKo: "한국어",
    chooseMode: "촬영 모드 선택하기",
    modePhotoStrip: "인생네컷 (4컷 스트립)",
    modePolaroid: "클래식 폴라로이드",
    modeGifLoop: "부메랑 GIF 움짤",
    modeVideoBooth: "비디오 부스",
    modeDescPhotoStrip: "한국 젊은이들 사이에서 가장 핫한 전통 세로형 4컷 스트립 사진입니다.",
    modeDescPolaroid: "인스턴트 감성을 가득 담아 한 장으로 간직하는 감성 레이아웃입니다.",
    modeDescGifLoop: "3초 동안 재미있는 포즈를 취해 만들어지는 무한 반복 GIF 움짤입니다.",
    modeDescVideoBooth: "시네마틱 색감이 적용된 6초 동안의 생생하고 부드러운 고화질 영상 촬영입니다.",
    capture: "사진 촬영",
    beautyFilters: "보정 및 AI 필터",
    frameTemplate: "프레임 디자인 및 스티커",
    history: "저장된 갤러리",
    smileAuto: "스마일 자동 셔터",
    faceCenterAuto: "AI 얼굴 중앙 자동 정렬",
    shutterCountdown: "준비해 주세요...",
    processing: "예쁘게 인화 레이아웃을 생성 중입니다...",
    shareQr: "QR 코드로 폰에 다운로드",
    downloadBtn: "사진 다운로드",
    printBtn: "실물 인화하기 (인쇄 준비 완료)",
    saveLocal: "키오스크 갤러리에 저장",
    backToHome: "처음으로 가기",
    retake: "재촬영하기",
    aiRemoveBg: "AI 크로마키 및 배경 변경",
    aiBgPrompt: "원하는 꿈의 배경을 설명해 주세요...",
    aiBgBtn: "AI 배경 생성",
    aiBgPlaceholder: "예: 석양 아래 벚꽃 정원, 네온사인 화려한 서울의 오락실...",
    filters: "필터 선택",
    adjustments: "얼굴 미용 보정",
    brightness: "밝기 조절",
    contrast: "대비 조절",
    saturation: "채도 조절",
    smoothing: "피부 보정 (뽀샤시)",
    colorGrading: "시네마틱 색감 필터",
    filmGrain: "아날로그 필름 그레인",
    bokeh: "배경 흐림 (AI 아웃포커싱)",
    stickers: "귀여운 데코 스티커",
    customLabel: "프레임 하단 텍스트 변경",
    frameColor: "프레임 배경 색상",
    shutterSound: "셔터 사운드 효과음",
    handGestureInfo: "손을 번쩍 🖐️ 흔들어 주시면 자동으로 타이머가 동작합니다!",
    slowMo: "슬로우 모션 촬영",
    boomerang: "부메랑 무한 반복 움짤",
    capturedCount: "현재 촬영 컷: ",
    noHistory: "이 키오스크에 아직 저장된 세션이 없습니다.",
    kioskMode: "터치스크린 키오스크 모드"
  }
};

export const BACKDROP_PRESETS: Backdrop[] = [
  {
    id: 'studio_pastel_pink',
    name: { id: 'Pastel Merah Muda', en: 'Pastel Pink Studio', ko: '베이비 핑크 스튜디오' },
    type: 'color',
    value: '#ffd3e8'
  },
  {
    id: 'studio_pastel_blue',
    name: { id: 'Pastel Biru Muda', en: 'Pastel Blue Studio', ko: '베이비 블루 스튜디오' },
    type: 'color',
    value: '#cfe2f3'
  },
  {
    id: 'studio_classic_slate',
    name: { id: 'Abu-abu Klasik', en: 'Classic Studio Slate', ko: '클래식 그레이 스튜디오' },
    type: 'color',
    value: '#334155'
  },
  {
    id: 'grad_neon_night',
    name: { id: 'Gradasi Neon Seoul', en: 'Seoul Neon Glow', ko: '서울 네온 그라데이션' },
    type: 'gradient',
    value: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 50%, #3b82f6 100%)'
  },
  {
    id: 'grad_sunset',
    name: { id: 'Matahari Terbenam', en: 'Aesthetic Sunset', ko: '감성 노을 빛' },
    type: 'gradient',
    value: 'linear-gradient(135deg, #f59e0b 0%, #e11d48 100%)'
  },
  {
    id: 'img_seoul_night',
    name: { id: 'Jalanan Gangnam Malam', en: 'Seoul Neon Streets', ko: '서울 야간 거리' },
    type: 'image',
    value: 'https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'img_hanok',
    name: { id: 'Taman Hanok Korea', en: 'Traditional Hanok', ko: '한옥 정원' },
    type: 'image',
    value: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'img_cherry_blossom',
    name: { id: 'Bunga Sakura Mekar', en: 'Cherry Blossoms', ko: '화사한 벚꽃길' },
    type: 'image',
    value: 'https://images.unsplash.com/photo-1522441815192-d9f04eb0615c?auto=format&fit=crop&w=800&q=80'
  }
];

export const STICKER_PRESETS = [
  { id: 'heart', emoji: '❤️' },
  { id: 'sparkles', emoji: '✨' },
  { id: 'sunglasses', emoji: '😎' },
  { id: 'cat_ears', emoji: '🐱' },
  { id: 'crown', emoji: '👑' },
  { id: 'boba', emoji: '🧋' },
  { id: 'korean_finger_heart', emoji: '🫰' },
  { id: 'ribbon', emoji: '🎀' },
  { id: 'peach', emoji: '🍑' },
  { id: 'smile', emoji: '😊' },
  { id: 'teddy_bear', emoji: '🧸' },
  { id: 'party_popper', emoji: '🎉' }
];

export const COLOR_PRESETS = [
  { name: 'Pure White', value: '#ffffff' },
  { name: 'Retro Charcoal', value: '#1e293b' },
  { name: 'Sweet Pink', value: '#fbcfe8' },
  { name: 'Sky Blue', value: '#bae6fd' },
  { name: 'Lavender Lavender', value: '#e9d5ff' },
  { name: 'Lemon Custard', value: '#fef08a' },
  { name: 'Sage Green', value: '#d9f99d' },
  { name: 'Peach Cream', value: '#ffedd5' }
];

export const COLOR_GRADING_PRESETS = [
  { id: 'none', label: { id: 'Normal', en: 'Normal', ko: '기본 색감' } },
  { id: 'vintage', label: { id: 'Vintage 1990', en: '90s Retro Film', ko: '90년대 아날로그' } },
  { id: 'cinematic', label: { id: 'Sinematik Film', en: 'Cinematic Movie', ko: '시네마틱 영상' } },
  { id: 'korean_sweet', label: { id: 'Sweet Bright', en: 'Korean Sweet Bright', ko: '뽀샤시 핑크' } },
  { id: 'noir', label: { id: 'Noir Hitam Putih', en: 'Chic Black & White', ko: '모노 흑백' } },
  { id: 'warm_nordic', label: { id: 'Nordik Hangat', en: 'Warm Nordic', ko: '따뜻한 노르딕' } }
];
