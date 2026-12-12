import { useEffect, useState } from 'react';
import { ArrowLeft, Music, Star, Volume2, VolumeX } from 'lucide-react';
import { DifficultyLevel, GameId, GameProgress } from './types/game';
import { IslandMap } from './components/IslandMap';
import { TrainGame } from './components/games/TrainGame';
import { SeasonsGame } from './components/games/SeasonsGame';
import { ClockGame } from './components/games/ClockGame';
import { ChallengeGame } from './components/games/ChallengeGame';
import {
  playClick,
  setAudioEnabled,
  stopSpeaking,
} from './utils/soundAndSpeech';
import {
  setBackgroundMusicEnabled,
  startBackgroundMusic,
} from './utils/backgroundMusic';

const STORAGE_KEY = 'avventura_del_tempo_progress_v1';

const DEFAULT_PROGRESS: GameProgress = {
  totalStars: 0,
  medals: {
    train_l1: false,
    train_l2: false,
    seasons_l1: false,
    seasons_l2: false,
    clock_l1: false,
    clock_l2: false,
    challenge_l1: false,
    challenge_l2: false,
  },
  bestChallengeScore: 0,
  difficulty: 1,
};

function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    return {
      totalStars: typeof parsed.totalStars === 'number' ? parsed.totalStars : 0,
      medals: { ...DEFAULT_PROGRESS.medals, ...(parsed.medals ?? {}) },
      bestChallengeScore:
        typeof parsed.bestChallengeScore === 'number' ? parsed.bestChallengeScore : 0,
      difficulty: parsed.difficulty === 2 ? 2 : 1,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

const MUSIC_STORAGE_KEY = 'avventura_tempo_music_v1';

function loadMusicPref(): boolean {
  try {
    const raw = localStorage.getItem(MUSIC_STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export default function App() {
  const [activeGame, setActiveGame] = useState<GameId>('map');
  const [audioOn, setAudioOn] = useState(true);
  const [musicOn, setMusicOn] = useState<boolean>(() => loadMusicPref());
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignora errori di quota o modalità privata
    }
  }, [progress]);

  useEffect(() => {
    setAudioEnabled(audioOn);
  }, [audioOn]);

  useEffect(() => {
    setBackgroundMusicEnabled(musicOn);
    try {
      localStorage.setItem(MUSIC_STORAGE_KEY, String(musicOn));
    } catch {
      // Ignora
    }
  }, [musicOn]);

  // Avvia la musichina leggera al primo tocco/click sulla pagina
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (musicOn && audioOn) {
        startBackgroundMusic();
      }
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('pointerdown', handleFirstInteraction, { once: true });
    window.addEventListener('keydown', handleFirstInteraction, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [musicOn, audioOn]);

  const handleToggleAudio = () => {
    const next = !audioOn;
    setAudioOn(next);
    setAudioEnabled(next);
    if (next) {
      playClick();
      if (musicOn) startBackgroundMusic();
    }
  };

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    setBackgroundMusicEnabled(next);
    if (audioOn) {
      playClick();
    }
  };

  const handleEarnStar = () => {
    setProgress((prev) => ({
      ...prev,
      totalStars: prev.totalStars + 1,
    }));
  };

  const handleCompleteMedal = (game: Exclude<GameId, 'map'>, score?: number) => {
    setProgress((prev) => {
      const suffix = prev.difficulty === 1 ? 'l1' : 'l2';
      const medalKey = `${game}_${suffix}` as keyof GameProgress['medals'];
      return {
        ...prev,
        medals: {
          ...prev.medals,
          [medalKey]: true,
        },
        bestChallengeScore:
          typeof score === 'number'
            ? Math.max(prev.bestChallengeScore, score)
            : prev.bestChallengeScore,
      };
    });
  };

  const handleSelectDifficulty = (difficulty: DifficultyLevel) => {
    setProgress((prev) => ({ ...prev, difficulty }));
  };

  const handleBackToMap = () => {
    stopSpeaking();
    setActiveGame('map');
  };

  const handleResetProgress = () => {
    setProgress(DEFAULT_PROGRESS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora
    }
  };

  const gameTitleMap: Record<GameId, string> = {
    map: "L'Avventura del Tempo",
    train: 'Il Trenino dei Giorni',
    seasons: 'La Ruota delle Stagioni',
    clock: "L'Orologiaio Magico",
    challenge: 'La Sfida del Tempo',
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#BAE6FD] via-[#E0F2FE] to-[#CCFBF1] text-slate-900">
      {/* Barra superiore fissa e pulita con 3 zone */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-sky-200/80 px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {/* Zona 1: Torna alla mappa o Titolo */}
          <div className="flex items-center gap-3 min-w-0">
            {activeGame !== 'map' ? (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  handleBackToMap();
                }}
                className="min-h-[48px] px-4 py-2 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-display font-bold text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Mappa</span>
              </button>
            ) : null}
            <span className="font-display font-bold text-xl sm:text-2xl text-slate-900 truncate">
              {gameTitleMap[activeGame]}
            </span>
          </div>

          {/* Zona 2: Indicatore livello attivo (testo pulito) */}
          <div className="hidden md:flex items-center gap-2 text-base font-bold text-slate-600 whitespace-nowrap shrink-0">
            <span>
              {progress.difficulty === 1
                ? 'Livello 1 · Prima Primaria'
                : 'Livello 2 · Seconda Primaria'}
            </span>
          </div>

          {/* Zona 3: Stelle, Musica e pulsante Audio On/Off */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xl font-display font-bold text-amber-700 tabular-nums whitespace-nowrap shrink-0"
              aria-label={`Stelle raccolte: ${progress.totalStars}`}
            >
              <Star className="w-6 h-6 fill-amber-400 text-amber-500" />
              <span>{progress.totalStars}</span>
            </div>

            <button
              type="button"
              onClick={handleToggleMusic}
              aria-pressed={musicOn && audioOn}
              aria-label={musicOn ? 'Disattiva musica di sottofondo' : 'Attiva musica di sottofondo'}
              className={`min-h-[48px] px-3.5 py-2 rounded-2xl border-2 font-display font-bold text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                musicOn && audioOn
                  ? 'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-900'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-600'
              }`}
            >
              <Music className="w-5 h-5" />
              <span className="hidden sm:inline">
                {musicOn && audioOn ? 'Musica' : 'No Musica'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleAudio}
              aria-pressed={audioOn}
              aria-label={audioOn ? 'Disattiva audio' : 'Attiva audio'}
              className={`min-h-[48px] px-3.5 py-2 rounded-2xl border-2 font-display font-bold text-lg flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                audioOn
                  ? 'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-600'
              }`}
            >
              {audioOn ? (
                <>
                  <Volume2 className="w-5 h-5" />
                  <span className="hidden sm:inline">Audio</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-5 h-5" />
                  <span className="hidden sm:inline">Muto</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Area principale di gioco */}
      <main className="flex-1 px-4 sm:px-8 pt-6">
        {activeGame === 'map' && (
          <IslandMap
            progress={progress}
            onSelectDifficulty={handleSelectDifficulty}
            onSelectGame={(g) => {
              if (g === 'challenge') {
                const m = progress.medals;
                const unlocked =
                  progress.difficulty === 1
                    ? m.train_l1 && m.seasons_l1 && m.clock_l1
                    : m.train_l2 && m.seasons_l2 && m.clock_l2;
                if (!unlocked) return;
              }
              stopSpeaking();
              setActiveGame(g);
            }}
            onResetProgress={handleResetProgress}
          />
        )}

        {activeGame === 'train' && (
          <TrainGame
            difficulty={progress.difficulty}
            onEarnStar={handleEarnStar}
            onCompleteGame={() => handleCompleteMedal('train')}
            onBackToMap={handleBackToMap}
          />
        )}

        {activeGame === 'seasons' && (
          <SeasonsGame
            difficulty={progress.difficulty}
            onEarnStar={handleEarnStar}
            onCompleteGame={() => handleCompleteMedal('seasons')}
            onBackToMap={handleBackToMap}
          />
        )}

        {activeGame === 'clock' && (
          <ClockGame
            difficulty={progress.difficulty}
            onEarnStar={handleEarnStar}
            onCompleteGame={() => handleCompleteMedal('clock')}
            onBackToMap={handleBackToMap}
          />
        )}

        {activeGame === 'challenge' && (
          <ChallengeGame
            difficulty={progress.difficulty}
            onEarnStar={handleEarnStar}
            onCompleteChallenge={(score) => handleCompleteMedal('challenge', score)}
            onBackToMap={handleBackToMap}
          />
        )}
      </main>
    </div>
  );
}
