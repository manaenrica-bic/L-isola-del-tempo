import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { GIORNI_SETTIMANA, shuffleArray } from '../../data/timeData';
import { DifficultyLevel, FeedbackState, GiornoSettimana } from '../../types/game';
import { PromptBanner } from '../PromptBanner';
import { TrainLocomotiveSvg } from '../SvgIllustrations';
import { ConfettiBurst } from '../ConfettiBurst';
import {
  playClick,
  playGentleError,
  playSuccess,
  playVictory,
  speakItalian,
} from '../../utils/soundAndSpeech';

interface TrainGameProps {
  difficulty: DifficultyLevel;
  onEarnStar: () => void;
  onCompleteGame: () => void;
  onBackToMap: () => void;
}

interface TrainRound {
  kind: 'order';
  /** Indici dei giorni già visibili sul treno */
  prefilledIndices: number[];
  /** Giorni mancanti mescolati nel vassoio inferiore */
  trayDays: GiornoSettimana[];
}

interface LogicRound {
  kind: 'logic';
  question: string;
  hint: string;
  options: GiornoSettimana[];
  correctIndex: number;
}

type RoundData = TrainRound | LogicRound;

const TOTAL_ROUNDS = 5;

function createTrainRound(difficulty: DifficultyLevel): TrainRound {
  const missingCount = difficulty === 1 ? 3 : 4;
  const allIndices = [0, 1, 2, 3, 4, 5, 6];
  const shuffled = shuffleArray(allIndices);
  const missingIndices = new Set(shuffled.slice(0, missingCount));
  const prefilledIndices = allIndices.filter((i) => !missingIndices.has(i));
  const trayDays = shuffleArray(
    allIndices.filter((i) => missingIndices.has(i)).map((i) => GIORNI_SETTIMANA[i])
  );
  return {
    kind: 'order',
    prefilledIndices,
    trayDays,
  };
}

function createLogicRound(): LogicRound {
  const anchorIdx = Math.floor(Math.random() * 7);
  const anchor = GIORNI_SETTIMANA[anchorIdx];
  const templates = [
    {
      offset: -1,
      buildQ: (d: GiornoSettimana) => `Se oggi è ${d.nome}, che giorno era IERI?`,
      hint: `Pensa al giorno che viene subito prima di ${anchor.nome}!`,
    },
    {
      offset: 1,
      buildQ: (d: GiornoSettimana) => `Se oggi è ${d.nome}, che giorno sarà DOMANI?`,
      hint: `Conta in avanti partendo da ${anchor.nome}!`,
    },
    {
      offset: 2,
      buildQ: (d: GiornoSettimana) => `Oggi è ${d.nome}. Che giorno sarà DOPODOMANI (tra 2 giorni)?`,
      hint: `Fai due salti in avanti dopo ${anchor.nome}!`,
    },
    {
      offset: -1,
      buildQ: (d: GiornoSettimana) => `Quale giorno viene subito PRIMA di ${d.nome}?`,
      hint: `Ricorda la filastrocca: Lunedì, Martedì, Mercoledì...`,
    },
  ];
  const tpl = templates[Math.floor(Math.random() * templates.length)];
  const correctIdx = (anchorIdx + tpl.offset + 7) % 7;
  const distractors = shuffleArray(
    GIORNI_SETTIMANA.filter((g) => g.index !== correctIdx)
  ).slice(0, 2);
  const options = shuffleArray([GIORNI_SETTIMANA[correctIdx], ...distractors]);

  return {
    kind: 'logic',
    question: tpl.buildQ(anchor),
    hint: tpl.hint,
    options,
    correctIndex: correctIdx,
  };
}

function buildSessionRounds(difficulty: DifficultyLevel): RoundData[] {
  const rounds: RoundData[] = [];
  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    if (difficulty === 2 && (i === 1 || i === 3)) {
      rounds.push(createLogicRound());
    } else {
      rounds.push(createTrainRound(difficulty));
    }
  }
  return rounds;
}

export const TrainGame: React.FC<TrainGameProps> = ({
  difficulty,
  onEarnStar,
  onCompleteGame,
  onBackToMap,
}) => {
  const [rounds, setRounds] = useState<RoundData[]>(() => buildSessionRounds(difficulty));
  const [roundIdx, setRoundIdx] = useState(0);
  const [placedSlots, setPlacedSlots] = useState<Record<number, GiornoSettimana>>({});
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle', message: '' });
  const [showConfetti, setShowConfetti] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);

  const currentRound = rounds[roundIdx];

  const initRoundSlots = useCallback((r: RoundData) => {
    if (r.kind === 'order') {
      const initial: Record<number, GiornoSettimana> = {};
      r.prefilledIndices.forEach((idx) => {
        initial[idx] = GIORNI_SETTIMANA[idx];
      });
      setPlacedSlots(initial);
      const firstEmpty = [0, 1, 2, 3, 4, 5, 6].find((idx) => !initial[idx]) ?? null;
      setSelectedSlot(firstEmpty);
    } else {
      setPlacedSlots({});
      setSelectedSlot(null);
    }
    setFeedback({ type: 'idle', message: '' });
    setShowConfetti(false);
  }, []);

  useEffect(() => {
    const newRounds = buildSessionRounds(difficulty);
    setRounds(newRounds);
    setRoundIdx(0);
    setSessionFinished(false);
    initRoundSlots(newRounds[0]);
  }, [difficulty, initRoundSlots]);

  const triggerShake = (id: string) => {
    setShakeId(id);
    setTimeout(() => setShakeId(null), 500);
  };

  const handlePlaceDayInSlot = (day: GiornoSettimana, targetSlot: number) => {
    if (feedback.type === 'success') return;

    if (day.index === targetSlot) {
      playClick();
      const updated = { ...placedSlots, [targetSlot]: day };
      setPlacedSlots(updated);
      setFeedback({ type: 'idle', message: '' });

      // Trova il prossimo vagone vuoto
      const nextEmpty = [0, 1, 2, 3, 4, 5, 6].find((idx) => !updated[idx]) ?? null;
      setSelectedSlot(nextEmpty);

      // Controlla se tutti i 7 vagoni sono completi
      if (Object.keys(updated).length === 7) {
        playSuccess();
        setShowConfetti(true);
        onEarnStar();
        const successMsg = 'Fantastico! Il Trenino dei Giorni è completo! Hai guadagnato 1 stella!';
        setFeedback({ type: 'success', message: successMsg });
        speakItalian(successMsg);
      }
    } else {
      playGentleError();
      triggerShake(`day-${day.index}`);
      const hintMsg =
        difficulty === 1
          ? `Riprova, ci sei quasi! Guarda il colore del vagone numero ${targetSlot + 1}!`
          : `Riprova, ci sei quasi! ${day.nome} non è il vagone numero ${targetSlot + 1}.`;
      setFeedback({
        type: 'retry',
        message: 'Riprova, ci sei quasi!',
        hint: hintMsg,
      });
      speakItalian('Riprova, ci sei quasi!');
    }
  };

  const handleTrayDayClick = (day: GiornoSettimana) => {
    if (currentRound.kind !== 'order' || feedback.type === 'success') return;
    const targetSlot =
      selectedSlot !== null && !placedSlots[selectedSlot]
        ? selectedSlot
        : [0, 1, 2, 3, 4, 5, 6].find((idx) => !placedSlots[idx]);

    if (targetSlot === undefined || targetSlot === null) return;
    handlePlaceDayInSlot(day, targetSlot);
  };

  const handleLogicChoice = (day: GiornoSettimana) => {
    if (currentRound.kind !== 'logic' || feedback.type === 'success') return;
    if (day.index === currentRound.correctIndex) {
      playSuccess();
      setShowConfetti(true);
      onEarnStar();
      const msg = `Bravissimo! La risposta esatta è ${day.nome}! Hai guadagnato 1 stella!`;
      setFeedback({ type: 'success', message: msg });
      speakItalian(msg);
    } else {
      playGentleError();
      triggerShake(`logic-${day.index}`);
      setFeedback({
        type: 'retry',
        message: 'Riprova, ci sei quasi!',
        hint: currentRound.hint,
      });
      speakItalian('Riprova, ci sei quasi!');
    }
  };

  const handleNextRound = () => {
    playClick();
    if (roundIdx + 1 < rounds.length) {
      const next = roundIdx + 1;
      setRoundIdx(next);
      initRoundSlots(rounds[next]);
    } else {
      playVictory();
      setShowConfetti(true);
      setSessionFinished(true);
      onCompleteGame();
      speakItalian('Evviva! Hai completato tutti i trenini e vinto la medaglia!');
    }
  };

  const handleRestart = () => {
    playClick();
    const fresh = buildSessionRounds(difficulty);
    setRounds(fresh);
    setRoundIdx(0);
    setSessionFinished(false);
    initRoundSlots(fresh[0]);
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
            Medaglia del Trenino Sbloccata! 🚂
          </h2>
          <p className="text-xl text-slate-700">
            Conosci benissimo i giorni della settimana da Lunedì a Domenica!
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={handleRestart}
              className="min-h-[60px] px-7 py-3 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white font-display font-bold text-xl shadow-sm cursor-pointer transition-colors"
            >
              Gioca ancora 🔄
            </button>
            <button
              type="button"
              onClick={() => {
                playClick();
                onBackToMap();
              }}
              className="min-h-[60px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xl shadow-sm cursor-pointer transition-colors"
            >
              Torna alla Mappa 🗺️
            </button>
          </div>
        </div>
      </div>
    );
  }

  const promptText =
    currentRound.kind === 'order'
      ? difficulty === 1
        ? 'Completa i vagoni mancanti del Trenino da Lunedì a Domenica! Tocca un vagone qui sotto o trascinalo.'
        : 'Sistema i giorni mancanti nel Trenino della settimana nell’ordine giusto!'
      : currentRound.question;

  const remainingTrayDays =
    currentRound.kind === 'order'
      ? currentRound.trayDays.filter((d) => !placedSlots[d.index])
      : [];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      <ConfettiBurst active={showConfetti} />

      {/* Avanzamento */}
      <div className="flex items-center justify-between px-2">
        <span className="text-lg font-bold text-slate-600 tabular-nums">
          Sfida {roundIdx + 1} di {TOTAL_ROUNDS}
        </span>
        <div className="flex items-center gap-2" aria-label="Progresso sfide">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <span
              key={i}
              className={`h-3.5 w-8 rounded-full transition-colors ${
                i < roundIdx
                  ? 'bg-emerald-500'
                  : i === roundIdx
                    ? 'bg-sky-500'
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

      {currentRound.kind === 'order' ? (
        <div className="space-y-6">
          {/* Binario e Trenino */}
          <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-sm overflow-x-auto">
            <div className="flex items-end gap-3 min-w-[780px] pb-3 border-b-4 border-slate-400">
              <div className="shrink-0 -mb-2">
                <TrainLocomotiveSvg className="w-28 h-24" />
              </div>

              {GIORNI_SETTIMANA.map((dayModel, slotIdx) => {
                const placed = placedSlots[slotIdx];
                const isSelected = selectedSlot === slotIdx && !placed;
                // Livello 1 mostra il colore guida sullo slot vuoto!
                const emptySlotStyle =
                  difficulty === 1
                    ? `${dayModel.coloreBg} ${dayModel.coloreBordo} opacity-85`
                    : 'bg-slate-50 border-slate-300';

                return (
                  <div
                    key={slotIdx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const dayIdxStr = e.dataTransfer.getData('text/plain');
                      const dayIdx = Number(dayIdxStr);
                      const draggedDay = GIORNI_SETTIMANA[dayIdx];
                      if (draggedDay && !placed) {
                        handlePlaceDayInSlot(draggedDay, slotIdx);
                      }
                    }}
                    className="flex-1 min-w-[96px] flex flex-col items-center"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        if (!placed) {
                          playClick();
                          setSelectedSlot(slotIdx);
                        }
                      }}
                      className={`w-full min-h-[112px] rounded-2xl border-3 p-2.5 flex flex-col items-center justify-center gap-1 transition-all ${
                        placed
                          ? `${placed.coloreBg} ${placed.coloreBordo} ${placed.coloreTesto} shadow-sm`
                          : `${emptySlotStyle} border-dashed cursor-pointer ${
                              isSelected ? 'ring-4 ring-sky-400 scale-[1.03]' : ''
                            }`
                      }`}
                    >
                      <span className="text-sm font-extrabold text-slate-500 tabular-nums">
                        {slotIdx + 1}°
                      </span>
                      {placed ? (
                        <>
                          <span className="text-2xl" aria-hidden="true">
                            {placed.emoji}
                          </span>
                          <span className="font-display font-bold text-lg leading-tight">
                            {placed.nome}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-2xl text-slate-400" aria-hidden="true">
                            ❓
                          </span>
                          <span className="text-sm font-bold text-slate-600">
                            {isSelected ? 'Metti qui' : 'Vuoto'}
                          </span>
                        </>
                      )}
                    </button>
                    {/* Ruote del vagone */}
                    <div className="flex justify-around w-full px-3 -mt-2" aria-hidden="true">
                      <span className="w-5 h-5 rounded-full bg-slate-800 border-2 border-amber-400" />
                      <span className="w-5 h-5 rounded-full bg-slate-800 border-2 border-amber-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Vagoni da scegliere */}
          {remainingTrayDays.length > 0 && (
            <div className="bg-sky-50/70 border border-sky-200 rounded-3xl p-6">
              <p className="text-center text-lg font-bold text-slate-700 mb-4">
                Tocca o trascina il vagone per il posto selezionato:
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {remainingTrayDays.map((day) => (
                  <button
                    key={day.index}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', String(day.index));
                    }}
                    onClick={() => handleTrayDayClick(day)}
                    className={`min-h-[68px] min-w-[155px] px-6 py-3 rounded-2xl border-3 shadow-sm font-display font-bold text-xl flex items-center justify-center gap-3 cursor-pointer transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${
                      day.coloreBg
                    } ${day.coloreBordo} ${day.coloreTesto} ${
                      shakeId === `day-${day.index}` ? 'animate-shake' : ''
                    }`}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {day.emoji}
                    </span>
                    <span>{day.nome}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Livello 2: Domande logiche Ieri / Oggi / Domani */
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2 text-base font-bold text-slate-500">
            <span>Promemoria:</span>
            {GIORNI_SETTIMANA.map((g, i) => (
              <React.Fragment key={g.index}>
                <span>{g.abbreviazione}</span>
                {i < 6 && <span aria-hidden="true">→</span>}
              </React.Fragment>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {currentRound.options.map((day) => {
              const isSolvedCorrect =
                feedback.type === 'success' && day.index === currentRound.correctIndex;
              return (
                <button
                  key={day.index}
                  type="button"
                  onClick={() => handleLogicChoice(day)}
                  className={`min-h-[92px] px-6 py-4 rounded-2xl border-3 font-display font-bold text-2xl flex items-center justify-center gap-3 shadow-sm cursor-pointer transition-transform hover:-translate-y-0.5 ${
                    isSolvedCorrect
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-900 ring-4 ring-emerald-200'
                      : `${day.coloreBg} ${day.coloreBordo} ${day.coloreTesto}`
                  } ${shakeId === `logic-${day.index}` ? 'animate-shake' : ''}`}
                >
                  <span className="text-3xl" aria-hidden="true">
                    {day.emoji}
                  </span>
                  <span>{day.nome}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Feedback gentile o celebrativo */}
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
              onClick={handleNextRound}
              className="shrink-0 min-h-[60px] px-7 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-xl shadow-sm flex items-center gap-2 cursor-pointer"
            >
              <span>{roundIdx + 1 < TOTAL_ROUNDS ? 'Prossimo Trenino' : 'Vedi Medaglia'}</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
