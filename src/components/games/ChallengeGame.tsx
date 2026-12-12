import React, { useEffect, useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Sparkles } from 'lucide-react';
import {
  ELEMENTI_STAGIONALI,
  GIORNI_SETTIMANA,
  MESI_ANNO,
  STAGIONI,
  describeTimeInItalian,
  formatDigitalTime,
  shuffleArray,
} from '../../data/timeData';
import { DifficultyLevel, FeedbackState, SeasonId } from '../../types/game';
import { PromptBanner } from '../PromptBanner';
import { AnalogClockSvg, SeasonSceneSvg } from '../SvgIllustrations';
import { ConfettiBurst } from '../ConfettiBurst';
import {
  playClick,
  playGentleError,
  playSuccess,
  playVictory,
  speakItalian,
} from '../../utils/soundAndSpeech';

interface ChallengeGameProps {
  difficulty: DifficultyLevel;
  onEarnStar: () => void;
  onCompleteChallenge: (score: number) => void;
  onBackToMap: () => void;
}

type MixedQuestion =
  | {
      kind: 'days';
      prompt: string;
      hint: string;
      options: { id: number; label: string; emoji: string }[];
      correctId: number;
    }
  | {
      kind: 'seasons';
      prompt: string;
      cardTitle: string;
      cardEmoji: string;
      hint: string;
      correctSeason: SeasonId;
    }
  | {
      kind: 'clock';
      prompt: string;
      hours: number;
      minutes: number;
      is24h: boolean;
      options: { hours: number; minutes: number }[];
    };

const TOTAL_QUESTIONS = 6;
const SEASON_KEYS: SeasonId[] = ['primavera', 'estate', 'autunno', 'inverno'];

function createDayQuestion(difficulty: DifficultyLevel): MixedQuestion {
  const anchor = Math.floor(Math.random() * 7);
  const offset = difficulty === 1 ? 1 : Math.random() > 0.5 ? -1 : 1;
  const correctIdx = (anchor + offset + 7) % 7;

  const prompt =
    offset === 1
      ? `Oggi è ${GIORNI_SETTIMANA[anchor].nome}. Che giorno viene subito DOPO?`
      : `Oggi è ${GIORNI_SETTIMANA[anchor].nome}. Che giorno era IERI (prima)?`;

  const distractors = shuffleArray(
    GIORNI_SETTIMANA.filter((g) => g.index !== correctIdx)
  ).slice(0, 2);

  return {
    kind: 'days',
    prompt,
    hint: `Ricorda la settimana: Lunedì, Martedì, Mercoledì, Giovedì, Venerdì, Sabato, Domenica!`,
    options: shuffleArray([GIORNI_SETTIMANA[correctIdx], ...distractors]).map((g) => ({
      id: g.index,
      label: g.nome,
      emoji: g.emoji,
    })),
    correctId: correctIdx,
  };
}

function createSeasonQuestion(difficulty: DifficultyLevel): MixedQuestion {
  if (difficulty === 1) {
    const el =
      ELEMENTI_STAGIONALI[Math.floor(Math.random() * ELEMENTI_STAGIONALI.length)];
    return {
      kind: 'seasons',
      prompt: `In quale stagione trovi "${el.nome}"?`,
      cardTitle: el.nome,
      cardEmoji: el.emoji,
      hint: el.indizio,
      correctSeason: el.stagione,
    };
  }
  const month = MESI_ANNO[Math.floor(Math.random() * MESI_ANNO.length)];
  return {
    kind: 'seasons',
    prompt: `A quale stagione appartiene il mese di ${month.nome}?`,
    cardTitle: month.nome,
    cardEmoji: month.emoji,
    hint: month.indizio,
    correctSeason: month.stagione,
  };
}

function createClockQuestion(difficulty: DifficultyLevel): MixedQuestion {
  const minsPool = difficulty === 1 ? [0, 30] : [0, 15, 30, 45];
  const minutes = minsPool[Math.floor(Math.random() * minsPool.length)];
  const use24h = difficulty === 2 && Math.random() > 0.4;
  const hours = use24h
    ? 13 + Math.floor(Math.random() * 10)
    : 1 + Math.floor(Math.random() * 12);

  const distractors: { hours: number; minutes: number }[] = [];
  let safety = 0;
  while (distractors.length < 2 && safety < 30) {
    safety++;
    const rh = use24h
      ? 13 + Math.floor(Math.random() * 10)
      : 1 + Math.floor(Math.random() * 12);
    const rm = minsPool[Math.floor(Math.random() * minsPool.length)];
    if (
      (rh !== hours || rm !== minutes) &&
      !distractors.some((d) => d.hours === rh && d.minutes === rm)
    ) {
      distractors.push({ hours: rh, minutes: rm });
    }
  }

  return {
    kind: 'clock',
    prompt: 'Che ora segna questo orologio?',
    hours,
    minutes,
    is24h: difficulty === 2,
    options: shuffleArray([{ hours, minutes }, ...distractors]),
  };
}

function buildMixedSession(difficulty: DifficultyLevel): MixedQuestion[] {
  return shuffleArray([
    createDayQuestion(difficulty),
    createDayQuestion(difficulty),
    createSeasonQuestion(difficulty),
    createSeasonQuestion(difficulty),
    createClockQuestion(difficulty),
    createClockQuestion(difficulty),
  ]);
}

export const ChallengeGame: React.FC<ChallengeGameProps> = ({
  difficulty,
  onEarnStar,
  onCompleteChallenge,
  onBackToMap,
}) => {
  const [questions, setQuestions] = useState<MixedQuestion[]>(() =>
    buildMixedSession(difficulty)
  );
  const [qIdx, setQIdx] = useState(0);
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [hadRetryThisRound, setHadRetryThisRound] = useState(false);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle', message: '' });
  const [showConfetti, setShowConfetti] = useState(false);
  const [finished, setFinished] = useState(false);

  const currentQ = questions[qIdx];

  useEffect(() => {
    setQuestions(buildMixedSession(difficulty));
    setQIdx(0);
    setFirstTryCorrectCount(0);
    setHadRetryThisRound(false);
    setFeedback({ type: 'idle', message: '' });
    setShowConfetti(false);
    setFinished(false);
  }, [difficulty]);

  const triggerShake = (id: string) => {
    setShakeId(id);
    setTimeout(() => setShakeId(null), 500);
  };

  const handleCorrect = (msg: string) => {
    playSuccess();
    setShowConfetti(true);
    onEarnStar();
    if (!hadRetryThisRound) {
      setFirstTryCorrectCount((c) => c + 1);
    }
    setFeedback({ type: 'success', message: msg });
    speakItalian(msg);
  };

  const handleRetry = (id: string, hint: string) => {
    playGentleError();
    setHadRetryThisRound(true);
    triggerShake(id);
    setFeedback({
      type: 'retry',
      message: 'Riprova, ci sei quasi!',
      hint,
    });
    speakItalian('Riprova, ci sei quasi!');
  };

  const handleNext = () => {
    playClick();
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      setHadRetryThisRound(false);
      setFeedback({ type: 'idle', message: '' });
      setShowConfetti(false);
    } else {
      playVictory();
      setShowConfetti(true);
      setFinished(true);
      onCompleteChallenge(firstTryCorrectCount);
      speakItalian('Fantastico! Hai completato la Sfida del Tempo e vinto la Coppa Speciale!');
    }
  };

  const handleRestart = () => {
    playClick();
    setQuestions(buildMixedSession(difficulty));
    setQIdx(0);
    setFirstTryCorrectCount(0);
    setHadRetryThisRound(false);
    setFeedback({ type: 'idle', message: '' });
    setShowConfetti(false);
    setFinished(false);
  };

  if (finished) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 text-center animate-pop-in">
        <ConfettiBurst active={true} />
        <div className="bg-white border border-slate-200 rounded-3xl shadow-md p-8 sm:p-10 space-y-6">
          <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-amber-100 text-amber-600 mx-auto">
            <Award className="w-16 h-16" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
            Coppa del Tempo Conquistata! 🏆
          </h2>
          <p className="text-xl text-slate-700">
            Hai superato tutte le {TOTAL_QUESTIONS} prove tra giorni, stagioni e orologio!
          </p>
          <p className="text-2xl font-display font-bold text-emerald-700 tabular-nums">
            Risposte al primo colpo: {firstTryCorrectCount} / {TOTAL_QUESTIONS}
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[60px] px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xl shadow-sm cursor-pointer"
            >
              Nuova Sfida 🔄
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                onBackToMap();
              }}
              className="min-h-[60px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xl shadow-sm cursor-pointer"
            >
              Torna alla Mappa 🗺️
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      <ConfettiBurst active={showConfetti} />

      {/* Percorso di 6 tappe */}
      <div className="flex items-center justify-between px-2">
        <span className="text-lg font-bold text-slate-700 tabular-nums">
          Prova {qIdx + 1} di {TOTAL_QUESTIONS}
        </span>
        <div className="flex items-center gap-2">
          {Array.from({ length: TOTAL_QUESTIONS }).map((_, i) => (
            <span
              key={i}
              className={`h-4 w-8 rounded-full transition-colors ${
                i < qIdx
                  ? 'bg-emerald-500'
                  : i === qIdx
                    ? 'bg-violet-600'
                    : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      <PromptBanner
        text={currentQ.prompt}
        mood={
          feedback.type === 'success'
            ? 'celebrate'
            : feedback.type === 'retry'
              ? 'encourage'
              : 'happy'
        }
      />

      {currentQ.kind === 'days' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4">
          {currentQ.options.map((opt) => {
            const isSuccess = feedback.type === 'success' && opt.id === currentQ.correctId;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (feedback.type === 'success') return;
                  if (opt.id === currentQ.correctId) {
                    handleCorrect(`Esatto! È ${opt.label}! +1 stella!`);
                  } else {
                    handleRetry(`c-day-${opt.id}`, currentQ.hint);
                  }
                }}
                className={`min-h-[92px] px-6 py-4 rounded-2xl border-3 font-display font-bold text-2xl flex items-center justify-center gap-3 shadow-sm cursor-pointer transition-transform hover:-translate-y-0.5 ${
                  isSuccess
                    ? 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-4 ring-emerald-200'
                    : 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-slate-900'
                } ${shakeId === `c-day-${opt.id}` ? 'animate-shake' : ''}`}
              >
                <span className="text-3xl" aria-hidden="true">
                  {opt.emoji}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {currentQ.kind === 'seasons' && (
        <div className="space-y-6">
          <div className="flex justify-center">
            <div className="bg-white border-3 border-violet-300 rounded-3xl px-8 py-5 shadow-sm flex items-center gap-4">
              <span className="text-5xl" aria-hidden="true">
                {currentQ.cardEmoji}
              </span>
              <span className="font-display font-bold text-3xl text-slate-900">
                {currentQ.cardTitle}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SEASON_KEYS.map((sId) => {
              const info = STAGIONI[sId];
              const isSuccess = feedback.type === 'success' && sId === currentQ.correctSeason;
              return (
                <button
                  key={sId}
                  type="button"
                  onClick={() => {
                    if (feedback.type === 'success') return;
                    if (sId === currentQ.correctSeason) {
                      handleCorrect(`Bravissimo! La stagione giusta è ${info.nome}! +1 stella!`);
                    } else {
                      handleRetry(`c-season-${sId}`, currentQ.hint);
                    }
                  }}
                  className={`rounded-3xl border-3 p-4 text-left cursor-pointer transition-transform hover:-translate-y-0.5 shadow-sm ${
                    isSuccess
                      ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200'
                      : `${info.coloreBg} ${info.coloreBordo}`
                  } ${shakeId === `c-season-${sId}` ? 'animate-shake' : ''}`}
                >
                  <SeasonSceneSvg season={sId} className="w-full h-28 rounded-2xl mb-2" />
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-2xl" aria-hidden="true">
                      {info.emoji}
                    </span>
                    <span className={`font-display font-bold text-2xl ${info.coloreAccento}`}>
                      {info.nome}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {currentQ.kind === 'clock' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex justify-center">
            <AnalogClockSvg
              hours={currentQ.hours}
              minutes={currentQ.minutes}
              size={270}
              show24hHint={currentQ.is24h}
            />
          </div>
          <div className="space-y-4">
            {currentQ.options.map((opt, idx) => {
              const isCorrect =
                opt.hours === currentQ.hours && opt.minutes === currentQ.minutes;
              const isSuccess = feedback.type === 'success' && isCorrect;
              return (
                <button
                  key={`${opt.hours}-${opt.minutes}`}
                  type="button"
                  onClick={() => {
                    if (feedback.type === 'success') return;
                    if (isCorrect) {
                      handleCorrect(
                        `Ottimo! Sono ${describeTimeInItalian(
                          currentQ.hours,
                          currentQ.minutes,
                          currentQ.is24h
                        )}! +1 stella!`
                      );
                    } else {
                      handleRetry(
                        `c-clk-${idx}`,
                        'Controlla dove punta la lancetta corta rossa (ore) e quella lunga blu (minuti)!'
                      );
                    }
                  }}
                  className={`w-full min-h-[76px] px-6 py-4 rounded-2xl border-3 flex items-center justify-between shadow-sm cursor-pointer transition-transform hover:-translate-y-0.5 ${
                    isSuccess
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-4 ring-emerald-200'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-amber-300'
                  } ${shakeId === `c-clk-${idx}` ? 'animate-shake' : ''}`}
                >
                  <span className="font-mono text-4xl font-bold tracking-wider tabular-nums">
                    {formatDigitalTime(opt.hours, opt.minutes)}
                  </span>
                  <span
                    className={`text-lg font-bold ${
                      isSuccess ? 'text-emerald-800' : 'text-slate-300'
                    }`}
                  >
                    Scegli
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {feedback.type !== 'idle' && (
        <div
          className={`rounded-3xl border-2 p-5 flex flex-col sm:flex-row items-center justify-between gap-4 animate-pop-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            ) : (
              <Sparkles className="w-8 h-8 text-amber-600 shrink-0" />
            )}
            <div>
              <p className="font-display font-bold text-xl">{feedback.message}</p>
              {feedback.hint && <p className="text-lg mt-0.5">{feedback.hint}</p>}
            </div>
          </div>

          {feedback.type === 'success' && (
            <button
              type="button"
              onClick={handleNext}
              className="shrink-0 min-h-[60px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xl shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <span>{qIdx + 1 < TOTAL_QUESTIONS ? 'Prossima Prova' : 'Ritira la Coppa'}</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
