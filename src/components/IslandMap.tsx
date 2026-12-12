import React, { useEffect, useState } from 'react';
import { Award, Compass, Lock, MapPin, Play, RotateCcw, Trophy, Volume2, X } from 'lucide-react';
import { DifficultyLevel, GameId, GameProgress } from '../types/game';
import {
  AnalogClockSvg,
  IslandWorldBackdropSvg,
  MascotOwlSvg,
  SeasonSceneSvg,
  TrainLocomotiveSvg,
} from './SvgIllustrations';
import {
  getAvailableItalianVoices,
  getSelectedVoiceURI,
  playClick,
  setSelectedVoiceURI,
  speakItalian,
  speakMoroccan,
  subscribeSpeechStatus,
  subscribeVoicesChanged,
} from '../utils/soundAndSpeech';
import { MoroccanTranslation } from '../utils/moroccanTranslator';

interface IslandMapProps {
  progress: GameProgress;
  onSelectDifficulty: (level: DifficultyLevel) => void;
  onSelectGame: (game: Exclude<GameId, 'map'>) => void;
  onResetProgress: () => void;
}

export const IslandMap: React.FC<IslandMapProps> = ({
  progress,
  onSelectDifficulty,
  onSelectGame,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [speechStatus, setSpeechStatus] = useState<'idle' | 'loading' | 'speaking'>('idle');
  const [activeLang, setActiveLang] = useState<'it' | 'ma'>('it');
  const [moroccanInfo, setMoroccanInfo] = useState<{
    translation: MoroccanTranslation;
    hasVoice: boolean;
  } | null>(null);
  const [italianVoices, setItalianVoices] = useState<SpeechSynthesisVoice[]>(() =>
    getAvailableItalianVoices()
  );
  const [selectedVoice, setSelectedVoice] = useState<string>(() => getSelectedVoiceURI());

  useEffect(() => {
    const unsubSpeech = subscribeSpeechStatus(setSpeechStatus);
    const unsubVoices = subscribeVoicesChanged(() => {
      setItalianVoices(getAvailableItalianVoices());
    });
    return () => {
      unsubSpeech();
      unsubVoices();
    };
  }, []);

  const level = progress.difficulty;
  const medals = progress.medals;

  const isTrainDone = level === 1 ? medals.train_l1 : medals.train_l2;
  const isSeasonsDone = level === 1 ? medals.seasons_l1 : medals.seasons_l2;
  const isClockDone = level === 1 ? medals.clock_l1 : medals.clock_l2;
  const isChallengeDone = level === 1 ? medals.challenge_l1 : medals.challenge_l2;
  const completedPrereqCount = [isTrainDone, isSeasonsDone, isClockDone].filter(Boolean).length;
  const isChallengeUnlocked = completedPrereqCount === 3;

  const welcomeSpeech =
    "Benvenuto sull'Isola del Tempo! Scegli il tuo livello e tocca una tappa sull'isola per esplorare e raccogliere le stelle.";

  const stations: {
    id: Exclude<GameId, 'map'>;
    number: string;
    zoneLabel: string;
    shortName: string;
    title: string;
    subtitle: string;
    detail: string;
    done: boolean;
    locked?: boolean;
    markerBg: string;
    cardBorder: string;
    visualBg: string;
    btnBg: string;
    visual: React.ReactNode;
  }[] = [
    {
      id: 'train',
      number: '01',
      zoneLabel: 'Stazione Ferroviaria',
      shortName: 'Trenino',
      title: 'Il Trenino dei Giorni',
      subtitle:
        level === 1
          ? 'Riordina i 7 giorni della settimana da Lunedì a Domenica'
          : 'Completa il treno e risolvi gli indovinelli su ieri, oggi e domani',
      detail: 'Giorni della settimana · 5 sfide',
      done: isTrainDone,
      markerBg: 'bg-sky-600 text-white',
      cardBorder: 'border-sky-300',
      visualBg: 'bg-sky-50/90 border-sky-200',
      btnBg: 'bg-sky-600 hover:bg-sky-500',
      visual: <TrainLocomotiveSvg className="w-28 h-24" />,
    },
    {
      id: 'seasons',
      number: '02',
      zoneLabel: 'Valle delle Stagioni',
      shortName: 'Stagioni',
      title: 'La Ruota delle Stagioni',
      subtitle:
        level === 1
          ? 'Abbina fiori, neve, sole e castagne alla stagione giusta'
          : 'Abbina tutti i 12 mesi alle 4 stagioni e riordina i mesi consecutivi',
      detail: 'Mesi e stagioni · 6 sfide',
      done: isSeasonsDone,
      markerBg: 'bg-emerald-600 text-white',
      cardBorder: 'border-emerald-300',
      visualBg: 'bg-emerald-50/90 border-emerald-200',
      btnBg: 'bg-emerald-600 hover:bg-emerald-500',
      visual: <SeasonSceneSvg season="primavera" className="w-36 h-24 rounded-2xl" />,
    },
    {
      id: 'clock',
      number: '03',
      zoneLabel: "Piazza dell'Orologio",
      shortName: 'Orologiaio',
      title: "L'Orologiaio Magico",
      subtitle:
        level === 1
          ? 'Leggi e imposta le ore in punto e le mezz’ore sull’orologio'
          : 'Scopri i quarti d’ora e l’orologio digitale fino alle 24 ore',
      detail: 'Orologio analogico e digitale · 5 sfide',
      done: isClockDone,
      markerBg: 'bg-amber-500 text-slate-950',
      cardBorder: 'border-amber-300',
      visualBg: 'bg-amber-50/90 border-amber-200',
      btnBg: 'bg-amber-600 hover:bg-amber-500',
      visual: (
        <div className="flex items-center justify-center">
          <AnalogClockSvg hours={3} minutes={30} size={104} showLegend={false} />
        </div>
      ),
    },
    {
      id: 'challenge',
      number: '04',
      zoneLabel: 'Vetta del Tempo',
      shortName: 'Sfida Finale',
      title: 'La Sfida del Tempo',
      subtitle: isChallengeUnlocked
        ? 'Un percorso veloce di 6 prove miste per conquistare la Coppa del Tempo!'
        : 'Completa prima Il Trenino, Le Stagioni e L’Orologiaio per aprire questa vetta!',
      detail: isChallengeUnlocked
        ? 'Percorso misto · Coppa speciale 🏆'
        : `Tappe completate: ${completedPrereqCount} di 3`,
      done: isChallengeDone,
      locked: !isChallengeUnlocked,
      markerBg: isChallengeUnlocked
        ? 'bg-violet-600 text-white'
        : 'bg-slate-400 text-white',
      cardBorder: isChallengeUnlocked ? 'border-violet-300' : 'border-slate-300',
      visualBg: isChallengeUnlocked
        ? 'bg-violet-50/90 border-violet-200'
        : 'bg-slate-100/90 border-slate-200',
      btnBg: 'bg-violet-600 hover:bg-violet-500',
      visual: (
        <div
          className={`w-24 h-24 rounded-full border-4 flex items-center justify-center shadow-sm ${
            isChallengeUnlocked
              ? 'bg-amber-100 border-amber-400 text-amber-600'
              : 'bg-slate-200 border-slate-300 text-slate-500'
          }`}
        >
          {isChallengeUnlocked ? (
            <Trophy className="w-12 h-12" />
          ) : (
            <Lock className="w-11 h-11" />
          )}
        </div>
      ),
    },
  ];

  const earnedMedalsCount = [
    isTrainDone,
    isSeasonsDone,
    isClockDone,
    isChallengeDone,
  ].filter(Boolean).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Porto di Benvenuto sull'Isola */}
      <section className="relative bg-white/92 backdrop-blur-sm border-2 border-sky-200 rounded-3xl shadow-sm p-6 sm:p-7 overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <MascotOwlSvg mood="happy" className="w-24 h-24 shrink-0" />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wide text-sky-700">
                <Compass className="w-4 h-4" />
                <span>Porto dell’Esploratore</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
                Esplora l’Isola del Tempo
              </h1>
              <p className="text-xl text-slate-700 max-w-2xl">
                Ciao! Sono <strong className="text-violet-700">Gufetto Tic-Tac</strong>. Segui il
                sentiero dorato sull’isola e conquista tutte le medaglie!
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-base font-bold text-slate-600 pt-1">
                <span className="tabular-nums">⭐ {progress.totalStars} Stelle raccolte</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  🏅 {earnedMedalsCount} / 4 Medaglie (Livello {level})
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveLang('it');
                void speakItalian(welcomeSpeech);
              }}
              className="shrink-0 min-h-[60px] px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 border-2 border-amber-500 text-slate-900 font-display font-bold text-xl shadow-sm flex items-center gap-2 cursor-pointer transition-transform active:translate-y-0.5 whitespace-nowrap"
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
              onClick={async () => {
                playClick();
                setActiveLang('ma');
                const result = await speakMoroccan(welcomeSpeech);
                setMoroccanInfo(result);
              }}
              className="shrink-0 min-h-[60px] px-5 py-3 rounded-2xl bg-emerald-100 hover:bg-emerald-200 border-2 border-emerald-400 text-emerald-950 font-display font-bold text-xl shadow-sm flex items-center gap-2 cursor-pointer transition-transform active:translate-y-0.5 whitespace-nowrap"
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
          <div className="relative z-10 mt-4 bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 flex items-start justify-between gap-3 animate-pop-in">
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
      </section>

      {/* Selettore Difficoltà per Bambino / Insegnante */}
      <section
        aria-label="Scelta del livello"
        className="flex flex-col lg:flex-row items-center justify-between gap-4 bg-white/92 backdrop-blur-sm border-2 border-sky-200 rounded-3xl p-4 sm:px-6 shadow-sm"
      >
        <div className="text-center lg:text-left shrink-0">
          <h2 className="text-xl font-display font-bold text-slate-900">
            Scegli la tua classe
          </h2>
          <p className="text-base text-slate-600">
            Puoi cambiare livello in qualsiasi momento
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch justify-end gap-3 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => {
              playClick();
              onSelectDifficulty(1);
            }}
            className={`min-h-[60px] px-5 py-3 rounded-2xl border-2 font-display font-bold text-lg sm:text-xl cursor-pointer transition-all flex items-center justify-center text-center leading-snug lg:whitespace-nowrap ${
              level === 1
                ? 'bg-sky-600 border-sky-700 text-white shadow-sm'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            🌱 Livello 1 - Prima Primaria
          </button>
          <button
            type="button"
            onClick={() => {
              playClick();
              onSelectDifficulty(2);
            }}
            className={`min-h-[60px] px-5 py-3 rounded-2xl border-2 font-display font-bold text-lg sm:text-xl cursor-pointer transition-all flex items-center justify-center text-center leading-snug lg:whitespace-nowrap ${
              level === 2
                ? 'bg-violet-600 border-violet-700 text-white shadow-sm'
                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            🚀 Livello 2 - Seconda Primaria
          </button>
        </div>
      </section>

      {/* Vera Isola Illustrata da Esplorare */}
      <section
        aria-label="Mappa dell'isola da esplorare"
        className="relative rounded-[2.25rem] border-4 border-sky-300 shadow-md overflow-hidden bg-sky-200"
      >
        {/* Mondo illustrato SVG (mare, spiaggia, sentiero, biomi, barchetta, bussola) */}
        <IslandWorldBackdropSvg
          trainDone={isTrainDone}
          seasonsDone={isSeasonsDone}
          clockDone={isClockDone}
          challengeUnlocked={isChallengeUnlocked}
        />

        {/* Contenuto interattivo appoggiato sull'isola */}
        <div className="relative z-10 p-4 sm:p-7 lg:p-10 space-y-6 lg:space-y-8">
          {/* Barra sentiero di esplorazione in cima all'isola */}
          <div className="bg-amber-50/95 backdrop-blur-sm border-2 border-amber-300 rounded-2xl px-4 py-3 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-amber-950 font-display font-bold text-lg shrink-0">
              <MapPin className="w-5 h-5 text-rose-600 shrink-0" />
              <span>Sentiero dell’Isola:</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {stations.map((st, idx) => (
                <React.Fragment key={st.id}>
                  <button
                    type="button"
                    disabled={Boolean(st.locked)}
                    onClick={() => {
                      if (st.locked) return;
                      playClick();
                      onSelectGame(st.id);
                    }}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl font-display font-bold text-base flex items-center gap-2 transition-colors ${
                      st.locked
                        ? 'bg-slate-200/90 text-slate-500 cursor-not-allowed'
                        : st.done
                          ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-900 cursor-pointer'
                          : 'bg-white hover:bg-amber-100 text-slate-800 border border-amber-200 cursor-pointer'
                    }`}
                  >
                    <span className="tabular-nums">{st.number}</span>
                    <span>{st.shortName}</span>
                    <span aria-hidden="true">
                      {st.locked ? '🔒' : st.done ? '🏅' : '🧭'}
                    </span>
                  </button>
                  {idx < stations.length - 1 && (
                    <span className="hidden sm:inline text-amber-500 font-bold" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* 4 Tappe-Cartello posizionate sui biomi dell'isola */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-12 pt-1 pb-3">
            {stations.map((st) => (
              <div
                key={st.id}
                className={`bg-white/92 backdrop-blur-sm border-2 ${st.cardBorder} rounded-3xl p-5 sm:p-6 shadow-md flex flex-col justify-between gap-5 transition-transform ${
                  st.locked ? 'opacity-95' : 'hover:-translate-y-1'
                }`}
              >
                <div className="space-y-4">
                  {/* Cartello tappa in legno/colore + stato medaglia */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl font-display font-bold text-base flex items-center justify-center shrink-0 tabular-nums shadow-sm ${st.markerBg}`}
                      >
                        {st.number}
                      </span>
                      <span className="text-sm font-extrabold uppercase tracking-wide text-slate-600 truncate">
                        {st.zoneLabel}
                      </span>
                    </div>

                    {st.done ? (
                      <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-emerald-700 shrink-0">
                        <Award className="w-5 h-5" />
                        Medaglia!
                      </span>
                    ) : st.locked ? (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-500 shrink-0">
                        <Lock className="w-4 h-4" />
                        Chiusa
                      </span>
                    ) : (
                      <span className="text-sm font-extrabold text-amber-700 shrink-0">
                        Da esplorare
                      </span>
                    )}
                  </div>

                  {/* Illustrazione del bioma + descrizione */}
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div
                      className={`shrink-0 flex items-center justify-center w-36 h-28 rounded-2xl border ${st.visualBg} p-2`}
                    >
                      {st.visual}
                    </div>

                    <div className="space-y-1.5 text-center sm:text-left flex-1">
                      <h3 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 leading-tight">
                        {st.title}
                      </h3>
                      <p className="text-lg text-slate-700 leading-snug">{st.subtitle}</p>
                      <p className="text-sm sm:text-base font-bold text-slate-500 pt-0.5">
                        {st.detail}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(st.locked)}
                  onClick={() => {
                    if (st.locked) return;
                    playClick();
                    onSelectGame(st.id);
                  }}
                  className={`w-full min-h-[60px] px-6 py-3.5 rounded-2xl font-display font-bold text-xl sm:text-2xl shadow-sm flex items-center justify-center gap-3 transition-transform ${
                    st.locked
                      ? 'bg-slate-200 border-2 border-slate-300 text-slate-600 cursor-not-allowed'
                      : `${st.btnBg} text-white cursor-pointer active:translate-y-0.5`
                  }`}
                >
                  {st.locked ? (
                    <>
                      <Lock className="w-6 h-6 shrink-0" />
                      <span>Da sbloccare ({completedPrereqCount}/3)</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-6 h-6 fill-current shrink-0" />
                      <span>{st.done ? 'Gioca di nuovo' : 'Esplora stazione'}</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Azioni discrete per insegnanti: scelta voce e azzeramento progressi */}
      <div className="flex flex-col items-center justify-center gap-4 pt-2">
        {italianVoices.length > 1 && (
          <div className="flex flex-wrap items-center justify-center gap-3 bg-white/90 backdrop-blur-sm border border-sky-200 rounded-2xl px-4 py-2.5 shadow-sm">
            <label htmlFor="voice-select" className="text-base font-bold text-slate-700">
              Voce lettura:
            </label>
            <select
              id="voice-select"
              value={selectedVoice}
              onChange={(e) => {
                const uri = e.target.value;
                setSelectedVoice(uri);
                setSelectedVoiceURI(uri);
                playClick();
              }}
              className="min-h-[42px] px-3 py-1.5 rounded-xl border border-slate-300 bg-slate-50 text-base font-semibold text-slate-800 max-w-[260px]"
            >
              <option value="">Automatica (più naturale)</option>
              {italianVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                playClick();
                void speakItalian('Ciao! Sono Gufetto Tic-Tac, giochiamo insieme!');
              }}
              className="min-h-[42px] px-4 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 font-bold text-base cursor-pointer"
            >
              Prova voce 🔊
            </button>
          </div>
        )}

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              playClick();
              setConfirmReset(true);
            }}
            className="min-h-[48px] px-4 py-2 rounded-xl text-base font-bold text-slate-600 hover:text-slate-900 hover:bg-white/70 flex items-center gap-2 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Azzera stelle e medaglie</span>
          </button>
        ) : (
          <div className="bg-white/95 border border-sky-200 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-3 shadow-sm">
            <span className="text-lg font-bold text-slate-800">
              Vuoi azzerare tutti i progressi salvati?
            </span>
            <button
              type="button"
              onClick={() => {
                playClick();
                onResetProgress();
                setConfirmReset(false);
              }}
              className="min-h-[48px] px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-lg cursor-pointer"
            >
              Sì, azzera
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                setConfirmReset(false);
              }}
              className="min-h-[48px] px-5 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-lg cursor-pointer"
            >
              Annulla
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
