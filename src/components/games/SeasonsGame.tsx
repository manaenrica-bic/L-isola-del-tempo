import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import {
  ELEMENTI_STAGIONALI,
  MESI_ANNO,
  STAGIONI,
  shuffleArray,
} from '../../data/timeData';
import {
  DifficultyLevel,
  ElementoStagionale,
  FeedbackState,
  MeseInfo,
  SeasonId,
} from '../../types/game';
import { PromptBanner } from '../PromptBanner';
import { SeasonSceneSvg } from '../SvgIllustrations';
import { ConfettiBurst } from '../ConfettiBurst';
import {
  playClick,
  playGentleError,
  playSuccess,
  playVictory,
  speakItalian,
} from '../../utils/soundAndSpeech';

interface SeasonsGameProps {
  difficulty: DifficultyLevel;
  onEarnStar: () => void;
  onCompleteGame: () => void;
  onBackToMap: () => void;
}

type SeasonRound =
  | {
      kind: 'match-element';
      item: ElementoStagionale;
    }
  | {
      kind: 'match-month';
      month: MeseInfo;
    }
  | {
      kind: 'order-months';
      sequence: MeseInfo[];
      shuffled: MeseInfo[];
    };

const SEASON_LIST: SeasonId[] = ['primavera', 'estate', 'autunno', 'inverno'];
const TOTAL_ROUNDS = 6;

/** Mescola i 4 mesi garantendo che nessuno resti nella propria posizione né in coppia consecutiva */
function scrambleFourMonths(seq: MeseInfo[]): MeseInfo[] {
  const derangedOrders = [
    [2, 0, 3, 1],
    [1, 3, 0, 2],
    [3, 1, 0, 2],
    [3, 0, 2, 1],
    [1, 3, 2, 0],
    [2, 3, 1, 0],
  ];
  const chosen = derangedOrders[Math.floor(Math.random() * derangedOrders.length)];
  return chosen.map((idx) => seq[idx]);
}

function buildRounds(difficulty: DifficultyLevel): SeasonRound[] {
  if (difficulty === 1) {
    const items = shuffleArray(ELEMENTI_STAGIONALI).slice(0, 4);
    const iconicMonths = shuffleArray([
      MESI_ANNO[11], // Dicembre
      MESI_ANNO[7], // Agosto
      MESI_ANNO[3], // Aprile
      MESI_ANNO[9], // Ottobre
    ]).slice(0, 2);

    const rounds: SeasonRound[] = [
      { kind: 'match-element', item: items[0] },
      { kind: 'match-element', item: items[1] },
      { kind: 'match-month', month: iconicMonths[0] },
      { kind: 'match-element', item: items[2] },
      { kind: 'match-month', month: iconicMonths[1] },
      { kind: 'match-element', item: items[3] },
    ];
    return rounds;
  }

  // Livello 2: tutti i 12 mesi (4 abbinamenti mese->stagione + 2 sequenze di 4 mesi consecutivi)
  const monthsPool = shuffleArray(MESI_ANNO).slice(0, 4);
  const startCandidates = shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const startA = startCandidates[0];
  const startB =
    startCandidates.find((s) => Math.abs(s - startA) >= 3) ?? startCandidates[1];

  const seqA = MESI_ANNO.slice(startA, startA + 4);
  const seqB = MESI_ANNO.slice(startB, startB + 4);

  return [
    { kind: 'match-month', month: monthsPool[0] },
    { kind: 'order-months', sequence: seqA, shuffled: scrambleFourMonths(seqA) },
    { kind: 'match-month', month: monthsPool[1] },
    { kind: 'match-month', month: monthsPool[2] },
    { kind: 'order-months', sequence: seqB, shuffled: scrambleFourMonths(seqB) },
    { kind: 'match-month', month: monthsPool[3] },
  ];
}

export const SeasonsGame: React.FC<SeasonsGameProps> = ({
  difficulty,
  onEarnStar,
  onCompleteGame,
  onBackToMap,
}) => {
  const [rounds, setRounds] = useState<SeasonRound[]>(() => buildRounds(difficulty));
  const [roundIdx, setRoundIdx] = useState(0);
  const [orderedMonths, setOrderedMonths] = useState<MeseInfo[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle', message: '' });
  const [showConfetti, setShowConfetti] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);

  const currentRound = rounds[roundIdx];

  const resetRoundState = useCallback(() => {
    setOrderedMonths([]);
    setFeedback({ type: 'idle', message: '' });
    setShowConfetti(false);
  }, []);

  useEffect(() => {
    setRounds(buildRounds(difficulty));
    setRoundIdx(0);
    setSessionFinished(false);
    resetRoundState();
  }, [difficulty, resetRoundState]);

  const triggerShake = (id: string) => {
    setShakeId(id);
    setTimeout(() => setShakeId(null), 500);
  };

  const handleSeasonSelect = (seasonId: SeasonId) => {
    if (feedback.type === 'success') return;
    if (currentRound.kind === 'order-months') return;

    const targetSeason =
      currentRound.kind === 'match-element'
        ? currentRound.item.stagione
        : currentRound.month.stagione;

    const indizio =
      currentRound.kind === 'match-element'
        ? currentRound.item.indizio
        : currentRound.month.indizio;

    if (seasonId === targetSeason) {
      playSuccess();
      setShowConfetti(true);
      onEarnStar();
      const sName = STAGIONI[seasonId].nome;
      const label =
        currentRound.kind === 'match-element'
          ? currentRound.item.nome
          : currentRound.month.nome;
      const msg = `Ottimo! ${label} appartiene alla stagione ${sName}! Hai guadagnato 1 stella!`;
      setFeedback({ type: 'success', message: msg });
      speakItalian(msg);
    } else {
      playGentleError();
      triggerShake(`season-${seasonId}`);
      setFeedback({
        type: 'retry',
        message: 'Riprova, ci sei quasi!',
        hint: indizio,
      });
      speakItalian('Riprova, ci sei quasi!');
    }
  };

  const handleOrderMonthClick = (month: MeseInfo) => {
    if (currentRound.kind !== 'order-months' || feedback.type === 'success') return;

    const nextExpected = currentRound.sequence[orderedMonths.length];
    if (month.index === nextExpected.index) {
      playClick();
      const nextList = [...orderedMonths, month];
      setOrderedMonths(nextList);
      setFeedback({ type: 'idle', message: '' });

      if (nextList.length === currentRound.sequence.length) {
        playSuccess();
        setShowConfetti(true);
        onEarnStar();
        const msg = 'Bravissimo! Hai messo tutti i mesi nell’ordine giusto! +1 stella!';
        setFeedback({ type: 'success', message: msg });
        speakItalian(msg);
      }
    } else {
      playGentleError();
      triggerShake(`month-${month.index}`);
      const prevMonth =
        orderedMonths.length > 0
          ? orderedMonths[orderedMonths.length - 1].nome
          : null;
      const hint = prevMonth
        ? `Quale mese viene subito dopo ${prevMonth}?`
        : 'Cerca il primo mese tra quelli mostrati!';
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
      resetRoundState();
    } else {
      playVictory();
      setShowConfetti(true);
      setSessionFinished(true);
      onCompleteGame();
      speakItalian('Complimenti! Hai conquistato la medaglia delle Stagioni e dei Mesi!');
    }
  };

  const handleRestart = () => {
    playClick();
    setRounds(buildRounds(difficulty));
    setRoundIdx(0);
    setSessionFinished(false);
    resetRoundState();
  };

  if (sessionFinished) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 text-center animate-pop-in">
        <ConfettiBurst active={true} />
        <div className="bg-white border border-slate-200 rounded-3xl shadow-md p-8 sm:p-10 space-y-6">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-emerald-100 text-emerald-600 mx-auto">
            <Trophy className="w-12 h-12" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900">
            Medaglia delle Stagioni Sbloccata! 🌸
          </h2>
          <p className="text-xl text-slate-700">
            Sai riconoscere le 4 stagioni e i mesi dell’anno come un vero esploratore!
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
    currentRound.kind === 'match-element'
      ? `A quale stagione appartiene "${currentRound.item.nome}"? Tocca la stagione giusta!`
      : currentRound.kind === 'match-month'
        ? `In quale stagione si trova il mese di ${currentRound.month.nome}?`
        : 'Metti in ordine questi 4 mesi consecutivi dal primo all’ultimo!';

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      <ConfettiBurst active={showConfetti} />

      <div className="flex items-center justify-between px-2">
        <span className="text-lg font-bold text-slate-600 tabular-nums">
          Sfida {roundIdx + 1} di {TOTAL_ROUNDS}
        </span>
        <div className="flex items-center gap-2">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <span
              key={i}
              className={`h-3.5 w-8 rounded-full transition-colors ${
                i < roundIdx
                  ? 'bg-emerald-500'
                  : i === roundIdx
                    ? 'bg-pink-500'
                    : 'bg-slate-200'
              }`}
            />
          ))}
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

      {currentRound.kind === 'order-months' ? (
        /* Livello 2: Riordina sequenza di mesi consecutivi */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {currentRound.sequence.map((_, slotIdx) => {
              const placed = orderedMonths[slotIdx];
              const isNext = slotIdx === orderedMonths.length;
              return (
                <div
                  key={slotIdx}
                  className={`min-h-[120px] rounded-2xl border-3 p-4 flex flex-col items-center justify-center gap-1 transition-all ${
                    placed
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : isNext
                        ? 'bg-sky-50 border-sky-400 border-dashed ring-4 ring-sky-100'
                        : 'bg-slate-50 border-slate-200 border-dashed text-slate-400'
                  }`}
                >
                  <span className="text-sm font-extrabold text-slate-500 tabular-nums">
                    {slotIdx + 1}° mese
                  </span>
                  {placed ? (
                    <>
                      <span className="text-3xl" aria-hidden="true">
                        {placed.emoji}
                      </span>
                      <span className="font-display font-bold text-2xl">
                        {placed.nome}
                      </span>
                    </>
                  ) : (
                    <span className="text-lg font-bold">
                      {isNext ? 'Tocca sotto' : '...'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {currentRound.shuffled
              .filter((m) => !orderedMonths.some((o) => o.index === m.index))
              .map((month) => (
                <button
                  key={month.index}
                  type="button"
                  onClick={() => handleOrderMonthClick(month)}
                  className={`min-h-[72px] min-w-[175px] px-6 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border-3 border-amber-300 text-slate-900 font-display font-bold text-2xl shadow-sm flex items-center justify-center gap-3 cursor-pointer transition-transform hover:-translate-y-0.5 ${
                    shakeId === `month-${month.index}` ? 'animate-shake' : ''
                  }`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {month.emoji}
                  </span>
                  <span>{month.nome}</span>
                </button>
              ))}
          </div>
        </div>
      ) : (
        /* Abbinamento Elemento o Mese -> Stagione */
        <div className="space-y-6">
          {/* Carta centrale da abbinare */}
          <div className="flex justify-center">
            <div
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', 'current-card')}
              className="bg-white border-3 border-violet-300 rounded-3xl px-8 py-6 shadow-md flex flex-col sm:flex-row items-center gap-5 max-w-xl w-full justify-center text-center sm:text-left cursor-grab active:cursor-grabbing"
            >
              <span className="text-6xl shrink-0" aria-hidden="true">
                {currentRound.kind === 'match-element'
                  ? currentRound.item.emoji
                  : difficulty === 2
                    ? '📅'
                    : currentRound.month.emoji}
              </span>
              <div>
                <p className="text-sm font-bold text-violet-700">
                  {currentRound.kind === 'match-element'
                    ? 'Elemento della natura'
                    : 'Mese dell’anno'}
                </p>
                <h3 className="text-3xl font-display font-bold text-slate-900">
                  {currentRound.kind === 'match-element'
                    ? currentRound.item.nome
                    : currentRound.month.nome}
                </h3>
                {(currentRound.kind === 'match-element' || difficulty === 1) && (
                  <p className="text-lg text-slate-600 mt-1">
                    {currentRound.kind === 'match-element'
                      ? currentRound.item.indizio
                      : currentRound.month.indizio}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 4 Scenari delle Stagioni */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SEASON_LIST.map((sId) => {
              const info = STAGIONI[sId];
              const targetSeason =
                currentRound.kind === 'match-element'
                  ? currentRound.item.stagione
                  : currentRound.month.stagione;
              const isSuccessSeason =
                feedback.type === 'success' && sId === targetSeason;

              return (
                <button
                  key={sId}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleSeasonSelect(sId);
                  }}
                  onClick={() => handleSeasonSelect(sId)}
                  className={`rounded-3xl border-3 p-4 text-left transition-transform hover:-translate-y-1 active:translate-y-0 cursor-pointer flex flex-col gap-3 shadow-sm ${
                    isSuccessSeason
                      ? 'bg-emerald-50 border-emerald-500 ring-4 ring-emerald-200'
                      : `${info.coloreBg} ${info.coloreBordo}`
                  } ${shakeId === `season-${sId}` ? 'animate-shake' : ''}`}
                >
                  <SeasonSceneSvg season={sId} className="w-full h-32 rounded-2xl" />
                  <div className="px-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl" aria-hidden="true">
                        {info.emoji}
                      </span>
                      <span
                        className={`text-2xl font-display font-bold ${info.coloreAccento}`}
                      >
                        {info.nome}
                      </span>
                    </div>
                    <p className="text-base font-semibold text-slate-700 mt-1 leading-snug">
                      {info.descrizione}
                    </p>
                  </div>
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
              <span>{roundIdx + 1 < TOTAL_ROUNDS ? 'Prossima Carta' : 'Vedi Medaglia'}</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
