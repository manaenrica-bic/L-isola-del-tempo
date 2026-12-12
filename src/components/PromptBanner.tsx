import React, { useEffect, useState } from 'react';
import { Volume2, X } from 'lucide-react';
import { MascotOwlSvg } from './SvgIllustrations';
import {
  playClick,
  speakItalian,
  speakMoroccan,
  subscribeSpeechStatus,
} from '../utils/soundAndSpeech';
import { MoroccanTranslation } from '../utils/moroccanTranslator';

interface PromptBannerProps {
  /** Testo della consegna mostrato al bambino */
  text: string;
  /** Testo letto ad alta voce (se omesso legge text) */
  speechText?: string;
  mood?: 'happy' | 'encourage' | 'celebrate';
}

/**
 * Barra della consegna ad alta leggibilità con mascotte, pulsante "Ascolta" in italiano
 * e pulsante di traduzione vocale in Marocchino (الدارجة).
 */
export const PromptBanner: React.FC<PromptBannerProps> = ({
  text,
  speechText,
  mood = 'happy',
}) => {
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'loading' | 'speaking'>('idle');
  const [activeLang, setActiveLang] = useState<'it' | 'ma'>('it');
  const [moroccanInfo, setMoroccanInfo] = useState<{
    translation: MoroccanTranslation;
    hasVoice: boolean;
  } | null>(null);

  useEffect(() => {
    return subscribeSpeechStatus(setSpeechStatus);
  }, []);

  // Nasconde il riquadro di traduzione quando si passa a una nuova domanda
  useEffect(() => {
    setMoroccanInfo(null);
  }, [text]);

  const handleListenItalian = () => {
    playClick();
    setActiveLang('it');
    void speakItalian(speechText ?? text);
  };

  const handleListenMoroccan = async () => {
    playClick();
    setActiveLang('ma');
    const result = await speakMoroccan(speechText ?? text);
    setMoroccanInfo(result);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-3xl shadow-sm px-5 py-4 space-y-3">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <MascotOwlSvg mood={mood} className="w-16 h-16 shrink-0" />
          <p className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
            {text}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleListenItalian}
            className="shrink-0 min-h-[60px] px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 text-slate-900 font-display font-bold text-xl shadow-sm border-2 border-amber-500 flex items-center gap-2 transition-transform cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
          >
            <Volume2 className="w-6 h-6 shrink-0" />
            <span>
              {activeLang === 'it' && speechStatus === 'loading'
                ? 'Carico voce...'
                : activeLang === 'it' && speechStatus === 'speaking'
                  ? 'Sto leggendo...'
                  : 'Ascolta 🔊'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleListenMoroccan()}
            className="shrink-0 min-h-[60px] px-5 py-3 rounded-2xl bg-emerald-100 hover:bg-emerald-200 active:translate-y-0.5 text-emerald-950 font-display font-bold text-xl shadow-sm border-2 border-emerald-400 flex items-center gap-2 transition-transform cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
            title="Traduzione vocale in Marocchino (الدارجة)"
          >
            <span aria-hidden="true">🇲🇦</span>
            <span>
              {activeLang === 'ma' && speechStatus === 'loading'
                ? 'Carico...'
                : activeLang === 'ma' && speechStatus === 'speaking'
                  ? 'الدارجة 🔊'
                  : 'Marocchino 🔊'}
            </span>
          </button>
        </div>
      </div>

      {moroccanInfo && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-start justify-between gap-3 animate-pop-in">
          <div className="space-y-1 flex-1 min-w-0">
            <p className="text-xl font-bold text-emerald-950 leading-relaxed" dir="rtl">
              🇲🇦 {moroccanInfo.translation.arabic}
            </p>
            <p className="text-base font-semibold text-emerald-800">
              {moroccanInfo.translation.darijaLatin}
              {!moroccanInfo.hasVoice &&
                ' · (Voce araba non installata su questo browser: puoi leggere il testo qui sopra)'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMoroccanInfo(null)}
            aria-label="Chiudi traduzione"
            className="min-h-[40px] min-w-[40px] rounded-xl hover:bg-emerald-200/70 flex items-center justify-center text-emerald-800 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
};
