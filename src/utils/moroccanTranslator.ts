/**
 * Traduttore didattico dall'italiano al Marocchino (الدارجة المغربية - Darija)
 * per aiutare i bambini di origine marocchina della scuola primaria a comprendere
 * subito consegne, giorni, mesi, stagioni e orologio.
 */

export interface MoroccanTranslation {
  arabic: string;
  darijaLatin: string;
}

const DAYS_AR: Record<string, { ar: string; lat: string }> = {
  Lunedì: { ar: 'الإثنين', lat: 'L-tnin' },
  Martedì: { ar: 'الثلاثاء', lat: 'T-tlata' },
  Mercoledì: { ar: 'الأربعاء', lat: 'L-arba' },
  Giovedì: { ar: 'الخميس', lat: 'L-khmis' },
  Venerdì: { ar: 'الجمعة', lat: "J-jom'a" },
  Sabato: { ar: 'السبت', lat: 'S-sebt' },
  Domenica: { ar: 'الأحد', lat: 'L-hadd' },
};

const MONTHS_AR: Record<string, { ar: string; lat: string }> = {
  Gennaio: { ar: 'يناير', lat: 'Yanayer' },
  Febbraio: { ar: 'فبراير', lat: 'Febrayer' },
  Marzo: { ar: 'مارس', lat: 'Mars' },
  Aprile: { ar: 'أبريل', lat: 'Abril' },
  Maggio: { ar: 'ماي', lat: 'May' },
  Giugno: { ar: 'يونيو', lat: 'Yunyu' },
  Luglio: { ar: 'يوليوز', lat: 'Yulyuz' },
  Agosto: { ar: 'غشت', lat: 'Ghocht' },
  Settembre: { ar: 'شتنبر', lat: 'Chutanbir' },
  Ottobre: { ar: 'أكتوبر', lat: 'Oktobr' },
  Novembre: { ar: 'نونبر', lat: 'Nwanbir' },
  Dicembre: { ar: 'دجنبر', lat: 'Dujanbir' },
};

const ITEMS_AR: Record<string, { ar: string; lat: string }> = {
  'Fiocco di neve': { ar: 'ندفة الثلج', lat: 'Nadfat t-telj' },
  'Pupazzo di neve': { ar: 'رجل الثلج', lat: 'Rajel t-telj' },
  'Sciarpa e berretto': { ar: 'الكاشكول والطربوش', lat: 'L-kachkol u t-tarbuch' },
  'Fiore sbocciato': { ar: 'وردة مفتوحة', lat: 'Werda meftuha' },
  'Farfalla sui prati': { ar: 'فراشة فالربيع', lat: 'Faracha f r-rbia' },
  'Uccellino nel nido': { ar: 'طوير فالعش', lat: 'Twiyer f l-och' },
  'Sole splendente': { ar: 'شمس مشرقة', lat: 'Chems mochriqa' },
  'Ombrellone al mare': { ar: 'مظلة فالبحر', lat: 'Mdella f l-bhar' },
  'Fetta di anguria': { ar: 'طريف دالدلاح', lat: 'Triyef d d-dellah' },
  'Castagna del bosco': { ar: 'القسطل', lat: 'L-qastal' },
  'Foglia arancione': { ar: 'ورقة برتقالية', lat: 'Werqa bortuqaliya' },
  'Zucca arancione': { ar: 'قرعة برتقالية', lat: "Gar'a bortuqaliya" },
};

const HOURS_DARIJA: Record<number, { ar: string; lat: string }> = {
  1: { ar: 'الواحدة', lat: 'l-wahda' },
  2: { ar: 'الجوج', lat: 'j-juj' },
  3: { ar: 'الثلاثة', lat: 't-tlata' },
  4: { ar: 'الربعة', lat: "r-rba'a" },
  5: { ar: 'الخمسة', lat: 'l-khamsa' },
  6: { ar: 'الستة', lat: 's-setta' },
  7: { ar: 'السبعة', lat: "s-seb'a" },
  8: { ar: 'الثمنية', lat: 't-tmenya' },
  9: { ar: 'التسعود', lat: "t-tes'ud" },
  10: { ar: 'العشرة', lat: "l-'achra" },
  11: { ar: 'الحدعش', lat: 'l-hdach' },
  12: { ar: 'الطناش', lat: 't-tnach' },
};

function formatTimeDarija(hours24: number, minutes: number): { ar: string; lat: string } {
  const h12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const hw = HOURS_DARIJA[h12] || HOURS_DARIJA[12];
  let minAr = 'نيشان';
  let minLat = 'nichan';
  if (minutes === 15) {
    minAr = 'وربع';
    minLat = 'u rbaa';
  } else if (minutes === 30) {
    minAr = 'ونص';
    minLat = 'u noss';
  } else if (minutes === 45) {
    minAr = 'وخمسة واربعين دقيقة';
    minLat = "u khamsa u arba'in dqiqa";
  } else if (minutes > 0) {
    minAr = `و ${minutes} دقيقة`;
    minLat = `u ${minutes} dqiqa`;
  }

  let periodAr = '';
  let periodLat = '';
  if (hours24 >= 12 && hours24 < 18) {
    periodAr = ' ديال العشية';
    periodLat = " dyal l-'achiya";
  } else if (hours24 >= 18) {
    periodAr = ' ديال الليل';
    periodLat = ' dyal l-lil';
  }

  return {
    ar: `${hw.ar} ${minAr}${periodAr}`,
    lat: `${hw.lat} ${minLat}${periodLat}`,
  };
}

/**
 * Converte qualsiasi consegna o messaggio di benvenuto italiano del gioco
 * in Marocchino (الدارجة المغربية).
 */
export function translateToMoroccan(italianText: string): MoroccanTranslation {
  const text = italianText.trim();

  // 1. Benvenuto nella Mappa
  if (text.includes("Benvenuto sull'Isola del Tempo")) {
    return {
      arabic:
        'مرحبا بيك فجزيرة الوقت! ختار المستوى ديالك وبرك على شي محطة باش تبدا تلعب وتجمع النجوم.',
      darijaLatin:
        'Marhaba bik f jazirat l-waqt! Khtar l-mustawa dyalek u brek ala chi mahatta bach tebda telab u tejmaa n-njum.',
    };
  }

  // 2. Trenino dei Giorni - Livello 1 & 2
  if (text.includes('Completa i vagoni mancanti')) {
    return {
      arabic:
        'كمّل العربات الناقصة ديال القطار من الإثنين حتى للأحد! برك على عربة لتحت ولا جرّها لبلاصتها.',
      darijaLatin:
        'Kemmel l-arabat n-naqsin dyal l-qitar men L-tnin hta l-L-hadd! Brek ala chi araba l-teht wela jerrha l-blastha.',
    };
  }
  if (text.includes('Sistema i giorni mancanti')) {
    return {
      arabic: 'رتّب الأيام الناقصة فقطار الأسبوع بالترتيب الصحيح!',
      darijaLatin: 'Retteb l-iyam n-naqsin f qitar l-usbu b t-tertib s-shih!',
    };
  }

  // 3. Domande logiche sui giorni (TrainGame L2 & ChallengeGame)
  for (const [itDay, trDay] of Object.entries(DAYS_AR)) {
    if (text.includes(itDay)) {
      if (text.includes('IERI')) {
        return {
          arabic: `إلى كان اليوم هو ${trDay.ar}، أشمن نهار كان البارح؟`,
          darijaLatin: `Ila kan l-yum huwa ${trDay.lat}, achmen nhar kan l-bareh?`,
        };
      }
      if (text.includes('DOMANI') && !text.includes('DOPODOMANI')) {
        return {
          arabic: `إلى كان اليوم هو ${trDay.ar}، أشمن نهار غادي يكون غدا؟`,
          darijaLatin: `Ila kan l-yum huwa ${trDay.lat}, achmen nhar ghadi ykun ghedda?`,
        };
      }
      if (text.includes('DOPODOMANI')) {
        return {
          arabic: `اليوم هو ${trDay.ar}. أشمن نهار غادي يكون بعد غدا؟`,
          darijaLatin: `L-yum huwa ${trDay.lat}. Achmen nhar ghadi ykun baad ghedda?`,
        };
      }
      if (text.includes('PRIMA di')) {
        return {
          arabic: `أشمن نهار كيجي مباشرة قبل ${trDay.ar}؟`,
          darijaLatin: `Achmen nhar kayji mobachara qbel ${trDay.lat}?`,
        };
      }
      if (text.includes('subito DOPO')) {
        return {
          arabic: `اليوم هو ${trDay.ar}. أشمن نهار كيجي مباشرة من بعدو؟`,
          darijaLatin: `L-yum huwa ${trDay.lat}. Achmen nhar kayji mobachara men baadu?`,
        };
      }
    }
  }

  // 4. Stagioni ed elementi / mesi
  if (text.includes('Metti in ordine questi 4 mesi consecutivi')) {
    return {
      arabic: 'رتّب هاد ربعة دالشهور المتابعين من الأول حتى للأخير!',
      darijaLatin: "Retteb had rba'a d ch-chhur l-mtab'in men l-luwel hta l-l-akher!",
    };
  }

  for (const [itItem, trItem] of Object.entries(ITEMS_AR)) {
    if (text.includes(itItem)) {
      return {
        arabic: `لأشمن فصل كينتمي "${trItem.ar}"؟ برك على الفصل الصحيح!`,
        darijaLatin: `L-achmen fasl kayntami "${trItem.lat}"? Brek ala l-fasl s-shih!`,
      };
    }
  }

  for (const [itMonth, trMonth] of Object.entries(MONTHS_AR)) {
    if (text.includes(itMonth)) {
      return {
        arabic: `فأشمن فصل كاين شهر ${trMonth.ar}؟`,
        darijaLatin: `F achmen fasl kayn chhar ${trMonth.lat}?`,
      };
    }
  }

  // 5. Orologio (Modalità A e Modalità B)
  if (
    text.includes('Che ora segna l’orologio a lancette') ||
    text.includes('Che ora segna questo orologio')
  ) {
    return {
      arabic: 'شحال الساعة فهاد الساعة ديال العقارب؟ ختار الساعة الرقمية الصحيحة!',
      darijaLatin:
        "Chhal s-saa f had s-saa dyal l-'aqarib? Khtar s-saa r-raqmiya s-shiha!",
    };
  }

  const timeMatch = text.match(/(\d{2}):(\d{2})/);
  if (timeMatch && text.includes('Imposta le lancette')) {
    const hh = Number(timeMatch[1]);
    const mm = Number(timeMatch[2]);
    const td = formatTimeDarija(hh, mm);
    return {
      arabic: `قاد العقارب باش تبين الساعة ${td.ar}، ومن بعد برك على تأكيد!`,
      darijaLatin: `Qad l-'aqarib bach tbiyen s-saa ${td.lat}, u men baad brek ala ta'kid!`,
    };
  }

  // Fallback gentile generico
  return {
    arabic: 'سمع مزيان السؤال وبرك على الجواب الصحيح!',
    darijaLatin: "Sma' mezyan s-su'al u brek ala l-jawab s-shih!",
  };
}
