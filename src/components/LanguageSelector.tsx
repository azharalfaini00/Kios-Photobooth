import { Language } from '../types';
import { LOCALIZATION } from '../data';

interface LanguageSelectorProps {
  currentLanguage: Language;
  onLanguageChange: (lang: Language) => void;
}

export default function LanguageSelector({
  currentLanguage,
  onLanguageChange
}: LanguageSelectorProps) {
  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'id', label: LOCALIZATION[currentLanguage].langId, flag: '🇮🇩' },
    { code: 'en', label: LOCALIZATION[currentLanguage].langEn, flag: '🇺🇸' },
    { code: 'ko', label: LOCALIZATION[currentLanguage].langKo, flag: '🇰🇷' }
  ];

  return (
    <div className="flex gap-2 p-1.5 rounded-full glass-panel" id="language-selector">
      {languages.map((lang) => {
        const isActive = currentLanguage === lang.code;
        return (
          <button
            key={lang.code}
            id={`lang-btn-${lang.code}`}
            onClick={() => onLanguageChange(lang.code)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-all duration-300 ${
              isActive
                ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-pink-500/20 scale-105'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{lang.flag}</span>
            <span className="hidden sm:inline">{lang.label}</span>
          </button>
        );
      })}
    </div>
  );
}
