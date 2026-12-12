import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { describeTimeInItalian, formatDigitalTime, shuffleArray } from '../../data/timeData';
import { DifficultyLevel, FeedbackState } from '../../types/game';
import { PromptBanner } from '../PromptBanner';
import { AnalogClockSvg } from '../SvgIllustrations';
import { ConfettiBurst } from '../ConfettiBurst';
import {
  playClick,
  playGentleError,
  playSuccess,
  playTick,
  playVictory,
  speakItalian,
} from '../../utils/soundAndSpeech';

interface ClockGameProps {
  difficulty: DifficultyLevel;
  onEarnStar: () => void;
  onCompleteGame: () => void;
  onBackToMap: () => void;
}

type ClockModePreference = 'mixed' | 'read' | 'set';

interface ClockQuestion {
  mode: 'read' | 'set';
  targetHours: number; // 1..12 in L1, 1..23 in L2
  targetMinutes: number; // 0/30 in L1, 0/15/30/45 in L2
  is24h: boolean;
  options: { hours: number; minutes: number }[];
}

const TOTAL_ROUNDS = 5;

function generateClockQuestion(
  difficulty: DifficultyLevel,
  forcedMode: 'read' | 'set'
): ClockQuestion {
  const allowedMinutes = difficulty === 1 ? [0, 30] : [0, 15, 30, 45];
  const targetMinutes =
    allowedMinutes[Math.floor(Math.random() * allowedMinutes.length)];

  // Livello 1: ore 1..12; Livello 2: introduce spesso il formato 24h (13..22)
  const use24h = difficulty === 2 && Math.random() > 0.35;
  const targetHours = use24h
    ? 13 + Math.floor(Math.random() * 10) // 13..22
    : 1 + Math.floor(Math.random() * 12); // 1..12

  // Genera 2 distrattori plausibili per la modalità A
  const distractors: { hours: number; minutes: number }[] = [];
  let attempts = 0;
  while (distractors.length < 2 && attempts < 30) {
    attempts++;
    const randH = use24h
      ? 13 + Math.floor(Math.random() * 10)
      : 1 + Math.floor(Math.random() * 12);
    const randM = allowedMinutes[Math.floor(Math.random() * allowedMinutes.length)];
    const sameAsTarget = randH === targetHours && randM === targetMinutes;
    const duplicate = distractors.some((d) => d.hours === randH && d.minutes === randM);
    if (!sameAsTarget && !duplicate) {
      distractors.push({ hours: randH, minutes: randM });
    }
  }

  return {
    mode: forcedMode,
    targetHours,
    targetMinutes,
    is24h: difficulty === 2,
    options: shuffleArray([{ hours: targetHours, minutes: targetMinutes }, ...distractors]),
  };
}

function buildClockRounds(
  difficulty: DifficultyLevel,
  pref: ClockModePreference
): ClockQuestion[] {
  const rounds: ClockQuestion[] = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    const mode: 'read' | 'set' =
      pref === 'mixed' ? (i % 2 === 0 ? 'read' : 'set') : pref;
    rounds.push(generateClockQuestion(difficulty, mode));
  }
  return rounds;
}

export const ClockGame: React.FC<ClockGameProps> = ({
  difficulty,
  onEarnStar,
  onCompleteGame,
  onBackToMap,
}) => {
  const [modePref, setModePref] = useState<ClockModePreference>('mixed');
  const [rounds, setRounds] = useState<ClockQuestion[]>(() =>
    buildClockRounds(difficulty, 'mixed')
  );
  const [roundIdx, setRoundIdx] = useState(0);

  // Stato delle lancette controllate dal bambino in Modalità B
  const [userHours, setUserHours] = useState(12);
  const [userMinutes, setUserMinutes] = useState(0);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle', message: '' });
  const [showConfetti, setShowConfetti] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);

  const currentRound = rounds[roundIdx];

  const resetForRound = useCallback(() => {
    setUserHours(12);
    setUserMinutes(0);
    setFeedback({ type: 'idle', message: '' });
    setShowConfetti(false);
  }, []);

  useEffect(() => {
    setRounds(buildClockRounds(difficulty, modePref));
    setRoundIdx(0);
    setSessionFinished(false);
    resetForRound();
  }, [difficulty, modePref, resetForRound]);

  const triggerShake = (id: string) => {
    setShakeId(id);
    setTimeout(() => setShakeId(null), 500);
  };

  const handleReadOption = (opt: { hours: number; minutes: number }, idx: number) => {
    if (feedback.type === 'success') return;
    const isCorrect =
      opt.hours === currentRound.targetHours && opt.minutes === currentRound.targetMinutes;

    if (isCorrect) {
      playSuccess();
      setShowConfetti(true);
      onEarnStar();
      const spokenTime = describeTimeInItalian(
        currentRound.targetHours,
        currentRound.targetMinutes,
        currentRound.is24h
      );
      const msg = `Perfetto! Sono proprio ${spokenTime} (${formatDigitalTime(
        currentRound.targetHours,
        currentRound.targetMinutes
      )})! Hai guadagnato 1 stella!`;
      setFeedback({ type: 'success', message: msg });
      speakItalian(msg);
    } else {
      playGentleError();
      triggerShake(`opt-${idx}`);
      const hint =
        currentRound.targetHours > 12
          ? 'Ricorda: la lancetta rossa indica l’ora e per il pomeriggio si aggiunge 12!'
          : 'Guarda bene: la lancetta corta rossa indica le ORE e quella lunga blu i MINUTI!';
      setFeedback({
        type: 'retry',
        message: 'Riprova, ci sei quasi!',
        hint,
      });
      speakItalian('Riprova, ci sei quasi!');
    }
  };

  const adjustHours = (delta: number) => {
    if (feedback.type === 'success') return;
    playTick();
    setUserHours((h) => {
      const next = ((h - 1 + delta + 12) % 12) + 1;
      return next;
    });
  };

  const adjustMinutes = (delta: number) => {
    if (feedback.type === 'success') return;
    playTick();
    const total = userMinutes + delta;
    if (total >= 60) {
      setUserMinutes(total - 60);
      setUserHours((h) => ((h - 1 + 1 + 12) % 12) + 1);
    } else if (total < 0) {
      setUserMinutes(60 + total);
      setUserHours((h) => ((h - 1 - 1 + 12) % 12) + 1);
    } else {
      setUserMinutes(total);
    }
  };

  const handleCheckSetClock = () => {
    if (feedback.type === 'success') return;
    const targetH12 = currentRound.targetHours % 12 === 0 ? 12 : currentRound.targetHours % 12;
    const userH12 = userHours % 12 === 0 ? 12 : userHours % 12;

    if (userH12 === targetH12 && userMinutes === currentRound.targetMinutes) {
      playSuccess();
      setShowConfetti(true);
      onEarnStar();
      const msg = `Bravissimo orologiaio! Hai impostato esattamente le ${formatDigitalTime(
        currentRound.targetHours,
        currentRound.targetMinutes
      )}! +1 stella!`;
      setFeedback({ type: 'success', message: msg });
      speakItalian(msg);
    } else {
      playGentleError();
      triggerShake('check-clock');
      const hint =
        currentRound.targetHours > 12
          ? `Suggerimento: le ${currentRound.targetHours} corrispondono alle ${targetH12} sull'orologio con le lancette!`
          : `Suggerimento: porta la lancetta rossa sul ${targetH12} e quella blu sui ${currentRound.targetMinutes} minuti!`;
      setFeedback({
        type: 'retry',
        message: 'Riprova, ci sei quasi!',
        hint,
      });
      speakItalian('Riprova, ci sei quasi!');
    }
  };

  const handleNext = () => {
    playClick();
    if (roundIdx + 1 < rounds.length) {
      setRoundIdx((prev) => prev + 1);
      resetForRound();
    } else {
      playVictory();
      setShowConfetti(true);
      setSessionFinished(true);
      onCompleteGame();
      speakItalian('Evviva! Sei diventato un vero Maestro Orologiaio!');
    }
  };

  const handleRestart = () => {
    playClick();
    setRounds(buildClockRounds(difficulty, modePref));
    setRoundIdx(0);
    setSessionFinished(false);
    resetForRound();
  };

  if (sessionFinished) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 text-center animate-pop-in">
        <ConfettiBurst active={true} />
        <div className="bg-white border border-slate-200 rounded-3xl shadow-md p-8 sm:p-10 space-y-6">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-amber-100 text-amber-600 mx-auto">
            <Trophy className="w-12 h-12" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
            Medaglia dell’Orologiaio Magico! 🕰️
          </h2>
          <p className="text-xl text-slate-700">
            Sai leggere e impostare le ore sia sull’orologio a lancette che su quello digitale!
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[60px] px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xl shadow-sm cursor-pointer"
            >
              Gioca ancora 🔄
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

  const promptText =
    currentRound.mode === 'read'
      ? 'Che ora segna l’orologio a lancette? Scegli l’orologio digitale giusto!'
      : `Imposta le lancette per segnare le ${formatDigitalTime(
          currentRound.targetHours,
          currentRound.targetMinutes
        )} (${describeTimeInItalian(
          currentRound.targetHours,
          currentRound.targetMinutes,
          currentRound.is24h
        )}), poi premi Controlla!`;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-8">
      <ConfettiBurst active={showConfetti} />

      {/* Controllo Modalità e Progresso */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-2">
        <div className="inline-flex items-center gap-1 p-1.5 bg-slate-200/80 rounded-2xl">
          {[
            { id: 'mixed' as const, label: 'Misto (A + B)' },
            { id: 'read' as const, label: 'Leggi l’ora (A)' },
            { id: 'set' as const, label: 'Imposta l’ora (B)' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClick();
                setModePref(tab.id);
              }}
              className={`min-h-[48px] px-4 py-2 rounded-xl font-bold text-base sm:text-lg whitespace-nowrap cursor-pointer transition-colors ${
                modePref === tab.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="text-lg font-bold text-slate-600 tabular-nums">
            Sfida {roundIdx + 1} di {TOTAL_ROUNDS}
          </span>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
              <span
                key={i}
                className={`h-3.5 w-7 rounded-full transition-colors ${
                  i < roundIdx
                    ? 'bg-emerald-500'
                    : i === roundIdx
                      ? 'bg-amber-500'
                      : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <PromptBanner
        text={promptText}
        mood={
          feedback.type === 'success'
            ? 'celebrate'
            : feedback.type === 'retry'
              ? 'encourage'
              : 'happy'
        }
      />

      {currentRound.mode === 'read' ? (
        /* MODALITÀ A: Leggi l'orologio analogico e scegli il display digitale */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex justify-center">
            <AnalogClockSvg
              hours={currentRound.targetHours}
              minutes={currentRound.targetMinutes}
              size={290}
              show24hHint={currentRound.is24h}
            />
          </div>

          <div className="space-y-4">
            <p className="text-xl font-bold text-slate-700 text-center md:text-left">
              Scegli l’orologio digitale corrispondente:
            </p>
            <div className="space-y-4">
              {currentRound.options.map((opt, idx) => {
                const isWinner =
                  feedback.type === 'success' &&
                  opt.hours === currentRound.targetHours &&
                  opt.minutes === currentRound.targetMinutes;
                return (
                  <button
                    key={`${opt.hours}-${opt.minutes}`}
                    type="button"
                    onClick={() => handleReadOption(opt, idx)}
                    className={`w-full min-h-[76px] px-6 py-4 rounded-2xl border-3 flex items-center justify-between shadow-sm cursor-pointer transition-transform hover:-translate-y-0.5 ${
                      isWinner
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950 ring-4 ring-emerald-200'
                        : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-amber-300'
                    } ${shakeId === `opt-${idx}` ? 'animate-shake' : ''}`}
                  >
                    <span className="font-mono text-4xl font-bold tracking-wider tabular-nums">
                      {formatDigitalTime(opt.hours, opt.minutes)}
                    </span>
                    <span
                      className={`text-lg font-bold ${
                        isWinner ? 'text-emerald-800' : 'text-slate-300'
                      }`}
                    >
                      {currentRound.is24h
                        ? opt.hours >= 19
                          ? '🌙 Sera'
                          : opt.hours >= 12
                            ? '☀️ Pomeriggio'
                            : '🌅 Mattino'
                        : 'Tocca qui'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* MODALITÀ B: Imposta le lancette dell'orologio analogico */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="flex justify-center">
            <AnalogClockSvg hours={userHours} minutes={userMinutes} size={290} />
          </div>

          <div className="space-y-6">
            {/* Display digitale obiettivo */}
            <div className="bg-slate-900 border-4 border-slate-700 rounded-3xl p-5 text-center text-white shadow-sm">
              <p className="text-base font-bold text-slate-300 mb-1">
                Ora da impostare:
              </p>
              <div className="font-mono text-5xl font-bold text-amber-300 tracking-wider tabular-nums">
                {formatDigitalTime(currentRound.targetHours, currentRound.targetMinutes)}
              </div>
              {currentRound.is24h && (
                <p className="text-lg font-bold text-sky-300 mt-1">
                  {currentRound.targetHours >= 19
                    ? '🌙 Di sera'
                    : currentRound.targetHours >= 12
                      ? '☀️ Del pomeriggio'
                      : '🌅 Del mattino'}
                </p>
              )}
            </div>

            {/* Pulsanti intuitivi +1 Ora / -1 Ora / +15 Minuti / -15 Minuti */}
            <div className="grid grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => adjustHours(-1)}
                className="min-h-[64px] px-4 py-3 rounded-2xl bg-rose-100 hover:bg-rose-200 border-2 border-rose-400 text-rose-900 font-display font-bold text-xl cursor-pointer transition-colors"
              >
                -1 Ora
              </button>
              <button
                type="button"
                onClick={() => adjustHours(1)}
                className="min-h-[64px] px-4 py-3 rounded-2xl bg-rose-500 hover:bg-rose-400 border-2 border-rose-600 text-white font-display font-bold text-xl cursor-pointer transition-colors"
              >
                +1 Ora
              </button>
              <button
                type="button"
                onClick={() => adjustMinutes(-15)}
                className="min-h-[64px] px-4 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 border-2 border-sky-400 text-sky-900 font-display font-bold text-xl cursor-pointer transition-colors"
              >
                -15 Minuti
              </button>
              <button
                type="button"
                onClick={() => adjustMinutes(15)}
                className="min-h-[64px] px-4 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 border-2 border-sky-700 text-white font-display font-bold text-xl cursor-pointer transition-colors"
              >
                +15 Minuti
              </button>
            </div>

            <button
              type="button"
              onClick={handleCheckSetClock}
              className={`w-full min-h-[68px] px-6 py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-2xl shadow-md cursor-pointer transition-transform active:translate-y-0.5 ${
                shakeId === 'check-clock' ? 'animate-shake' : ''
              }`}
            >
              Controlla ✓
            </button>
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
              <span>{roundIdx + 1 < TOTAL_ROUNDS ? 'Prossima Ora' : 'Vedi Medaglia'}</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
