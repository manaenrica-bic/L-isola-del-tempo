import {
  ElementoStagionale,
  GiornoSettimana,
  MeseInfo,
  SeasonId,
  StagioneInfo,
} from '../types/game';

/**
 * I 7 giorni della settimana con colori pastello ad alto contrasto ed emoji riconoscibili.
 */
export const GIORNI_SETTIMANA: GiornoSettimana[] = [
  {
    index: 0,
    nome: 'Lunedì',
    abbreviazione: 'LUN',
    emoji: '🌙',
    coloreBg: 'bg-sky-100',
    coloreBordo: 'border-sky-400',
    coloreTesto: 'text-sky-900',
  },
  {
    index: 1,
    nome: 'Martedì',
    abbreviazione: 'MAR',
    emoji: '🚀',
    coloreBg: 'bg-rose-100',
    coloreBordo: 'border-rose-400',
    coloreTesto: 'text-rose-900',
  },
  {
    index: 2,
    nome: 'Mercoledì',
    abbreviazione: 'MER',
    emoji: '🌿',
    coloreBg: 'bg-emerald-100',
    coloreBordo: 'border-emerald-400',
    coloreTesto: 'text-emerald-900',
  },
  {
    index: 3,
    nome: 'Giovedì',
    abbreviazione: 'GIO',
    emoji: '⚡',
    coloreBg: 'bg-amber-100',
    coloreBordo: 'border-amber-400',
    coloreTesto: 'text-amber-900',
  },
  {
    index: 4,
    nome: 'Venerdì',
    abbreviazione: 'VEN',
    emoji: '🎨',
    coloreBg: 'bg-violet-100',
    coloreBordo: 'border-violet-400',
    coloreTesto: 'text-violet-900',
  },
  {
    index: 5,
    nome: 'Sabato',
    abbreviazione: 'SAB',
    emoji: '⚽',
    coloreBg: 'bg-teal-100',
    coloreBordo: 'border-teal-400',
    coloreTesto: 'text-teal-900',
  },
  {
    index: 6,
    nome: 'Domenica',
    abbreviazione: 'DOM',
    emoji: '☀️',
    coloreBg: 'bg-orange-100',
    coloreBordo: 'border-orange-400',
    coloreTesto: 'text-orange-900',
  },
];

/**
 * Le 4 stagioni dell'anno
 */
export const STAGIONI: Record<SeasonId, StagioneInfo> = {
  primavera: {
    id: 'primavera',
    nome: 'Primavera',
    emoji: '🌸',
    descrizione: 'Sbocciano i fiori e tornano le rondini',
    coloreBg: 'bg-pink-50',
    coloreBordo: 'border-pink-300',
    coloreAccento: 'text-pink-800',
  },
  estate: {
    id: 'estate',
    nome: 'Estate',
    emoji: '☀️',
    descrizione: 'Fa molto caldo e si va al mare o in montagna',
    coloreBg: 'bg-amber-50',
    coloreBordo: 'border-amber-300',
    coloreAccento: 'text-amber-900',
  },
  autunno: {
    id: 'autunno',
    nome: 'Autunno',
    emoji: '🍂',
    descrizione: 'Cadono le foglie colorate e inizia la scuola',
    coloreBg: 'bg-orange-50',
    coloreBordo: 'border-orange-300',
    coloreAccento: 'text-orange-900',
  },
  inverno: {
    id: 'inverno',
    nome: 'Inverno',
    emoji: '❄️',
    descrizione: 'Fa freddo, cade la neve e si indossa la sciarpa',
    coloreBg: 'bg-sky-50',
    coloreBordo: 'border-sky-300',
    coloreAccento: 'text-sky-900',
  },
};

/**
 * I 12 mesi dell'anno associati alla stagione prevalente nella scuola primaria italiana.
 * Nota didattica: Marzo->Primavera, Giugno->Estate, Settembre->Autunno, Dicembre->Inverno
 * è la convenzione standard usata nei libri di 1ª e 2ª primaria.
 */
export const MESI_ANNO: MeseInfo[] = [
  { index: 0, nome: 'Gennaio', stagione: 'inverno', emoji: '⛄', indizio: 'Primo mese dell’anno, fa molto freddo!' },
  { index: 1, nome: 'Febbraio', stagione: 'inverno', emoji: '🎭', indizio: 'Il mese corto del Carnevale!' },
  { index: 2, nome: 'Marzo', stagione: 'primavera', emoji: '🌱', indizio: 'Si risveglia la natura e spuntano i primi germogli!' },
  { index: 3, nome: 'Aprile', stagione: 'primavera', emoji: '🌷', indizio: 'Fioriscono i prati tra sole e pioggerella!' },
  { index: 4, nome: 'Maggio', stagione: 'primavera', emoji: '🦋', indizio: 'Mese pieno di fiori e farfalle!' },
  { index: 5, nome: 'Giugno', stagione: 'estate', emoji: '🍒', indizio: 'Finisce la scuola e le giornate sono lunghe e calde!' },
  { index: 6, nome: 'Luglio', stagione: 'estate', emoji: '🏖️', indizio: 'Giorni caldi di sole, mare e gelato!' },
  { index: 7, nome: 'Agosto', stagione: 'estate', emoji: '🍉', indizio: 'Il mese più caldo delle vacanze!' },
  { index: 8, nome: 'Settembre', stagione: 'autunno', emoji: '🎒', indizio: 'Ricomincia la scuola e l’aria si fa più fresca!' },
  { index: 9, nome: 'Ottobre', stagione: 'autunno', emoji: '🌰', indizio: 'Si raccolgono le castagne nel bosco!' },
  { index: 10, nome: 'Novembre', stagione: 'autunno', emoji: '☔', indizio: 'Cadono le ultime foglie e si usa l’ombrello!' },
  { index: 11, nome: 'Dicembre', stagione: 'inverno', emoji: '🎄', indizio: 'Fa molto freddo e si festeggia il Natale!' },
];

/**
 * Elementi visivi stagionali per il Livello 1 (Prima Primaria)
 */
export const ELEMENTI_STAGIONALI: ElementoStagionale[] = [
  { id: 'fiocco', nome: 'Fiocco di neve', emoji: '❄️', stagione: 'inverno', indizio: 'Cade dal cielo quando fa molto freddo!' },
  { id: 'pupazzo', nome: 'Pupazzo di neve', emoji: '⛄', stagione: 'inverno', indizio: 'Si costruisce con la neve e una sciarpa!' },
  { id: 'sciarpa', nome: 'Sciarpa e berretto', emoji: '🧣', stagione: 'inverno', indizio: 'Ci tengono al caldo nei giorni gelidi!' },
  { id: 'fiore', nome: 'Fiore sbocciato', emoji: '🌸', stagione: 'primavera', indizio: 'I prati si riempiono di petali colorati!' },
  { id: 'farfalla', nome: 'Farfalla sui prati', emoji: '🦋', stagione: 'primavera', indizio: 'Vola di fiore in fiore quando l’aria è mite!' },
  { id: 'rondine', nome: 'Uccellino nel nido', emoji: '🐣', stagione: 'primavera', indizio: 'La natura si risveglia dopo il freddo!' },
  { id: 'sole', nome: 'Sole splendente', emoji: '☀️', stagione: 'estate', indizio: 'Scalda tantissimo le giornate lunghe!' },
  { id: 'ombrellone', nome: 'Ombrellone al mare', emoji: '🏖️', stagione: 'estate', indizio: 'Si apre sulla spiaggia durante le vacanze!' },
  { id: 'anguria', nome: 'Fetta di anguria', emoji: '🍉', stagione: 'estate', indizio: 'Frutto fresco per le giornate caldissime!' },
  { id: 'castagna', nome: 'Castagna del bosco', emoji: '🌰', stagione: 'autunno', indizio: 'Cade dai ricci quando i boschi si colorano!' },
  { id: 'foglia', nome: 'Foglia arancione', emoji: '🍂', stagione: 'autunno', indizio: 'Le foglie cambiano colore e cadono dagli alberi!' },
  { id: 'zucca', nome: 'Zucca arancione', emoji: '🎃', stagione: 'autunno', indizio: 'Matura nei campi nei mesi di Ottobre!' },
];

/** Mescola un array senza mutare l'originale */
export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Formatta l'ora digitale con due cifre (es. 03:30) */
export function formatDigitalTime(hours: number, minutes: number): string {
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** Descrive l'ora a parole in italiano semplice per la sintesi vocale */
export function describeTimeInItalian(hours: number, minutes: number, is24h: boolean): string {
  const displayHour12 = hours % 12 === 0 ? 12 : hours % 12;
  let period = '';
  if (is24h) {
    if (hours >= 12 && hours < 18) period = ' del pomeriggio';
    else if (hours >= 18) period = ' di sera';
    else period = ' del mattino';
  }

  const hourWord = displayHour12 === 1 ? "l'una" : `le ${displayHour12}`;
  if (minutes === 0) return `${hourWord} in punto${period}`;
  if (minutes === 15) return `${hourWord} e un quarto${period}`;
  if (minutes === 30) return `${hourWord} e mezza${period}`;
  if (minutes === 45) return `${hourWord} e tre quarti${period}`;
  return `${hourWord} e ${minutes} minuti${period}`;
}
