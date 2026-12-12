/**
 * Tipi principali per "L'Avventura del Tempo"
 */

export type DifficultyLevel = 1 | 2;

export type GameId = 'map' | 'train' | 'seasons' | 'clock' | 'challenge';

export type SeasonId = 'primavera' | 'estate' | 'autunno' | 'inverno';

export interface GiornoSettimana {
  index: number; // 0 = Lunedì, 6 = Domenica
  nome: string;
  abbreviazione: string;
  emoji: string;
  coloreBg: string;
  coloreBordo: string;
  coloreTesto: string;
}

export interface StagioneInfo {
  id: SeasonId;
  nome: string;
  emoji: string;
  descrizione: string;
  coloreBg: string;
  coloreBordo: string;
  coloreAccento: string;
}

export interface MeseInfo {
  index: number; // 0 = Gennaio, 11 = Dicembre
  nome: string;
  stagione: SeasonId;
  emoji: string;
  indizio: string;
}

export interface ElementoStagionale {
  id: string;
  nome: string;
  emoji: string;
  stagione: SeasonId;
  indizio: string;
}

export interface GameProgress {
  /** Stelle totali accumulate nel tempo */
  totalStars: number;
  /** Medaglie sbloccate per ciascun mini-gioco e livello */
  medals: {
    train_l1: boolean;
    train_l2: boolean;
    seasons_l1: boolean;
    seasons_l2: boolean;
    clock_l1: boolean;
    clock_l2: boolean;
    challenge_l1: boolean;
    challenge_l2: boolean;
  };
  /** Miglior punteggio nella Sfida del Tempo */
  bestChallengeScore: number;
  /** Livello selezionato */
  difficulty: DifficultyLevel;
}

export interface FeedbackState {
  type: 'idle' | 'success' | 'retry';
  message: string;
  hint?: string;
}
