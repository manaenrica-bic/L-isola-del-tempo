import React from 'react';
import { SeasonId } from '../types/game';

/**
 * Mascotte del gioco: Gufetto Tic-Tac, custode dell'Isola del Tempo.
 */
export const MascotOwlSvg: React.FC<{
  mood?: 'happy' | 'encourage' | 'celebrate';
  className?: string;
}> = ({ mood = 'happy', className = 'w-20 h-20' }) => {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {/* Corpo paffuto */}
      <ellipse cx="60" cy="70" rx="38" ry="40" fill="#8B5CF6" />
      <ellipse cx="60" cy="78" rx="25" ry="27" fill="#EDE9FE" />
      {/* Orecchie da gufetto */}
      <path d="M27 42 L20 20 L42 32 Z" fill="#7C3AED" />
      <path d="M93 42 L100 20 L78 32 Z" fill="#7C3AED" />
      {/* Ali */}
      <ellipse
        cx="22"
        cy="72"
        rx="10"
        ry="22"
        transform={mood === 'celebrate' ? 'rotate(28 22 72)' : 'rotate(10 22 72)'}
        fill="#6D28D9"
      />
      <ellipse
        cx="98"
        cy="72"
        rx="10"
        ry="22"
        transform={mood === 'celebrate' ? 'rotate(-28 98 72)' : 'rotate(-10 98 72)'}
        fill="#6D28D9"
      />
      {/* Cerchi attorno agli occhi */}
      <circle cx="44" cy="48" r="15" fill="#FFFFFF" />
      <circle cx="76" cy="48" r="15" fill="#FFFFFF" />
      {/* Occhi */}
      {mood === 'celebrate' ? (
        <>
          <path d="M36 48 Q44 40 52 48" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M68 48 Q76 40 84 48" stroke="#1E293B" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="45" cy="48" r="7" fill="#1E293B" />
          <circle cx="75" cy="48" r="7" fill="#1E293B" />
          <circle cx="47" cy="45" r="2.5" fill="#FFFFFF" />
          <circle cx="77" cy="45" r="2.5" fill="#FFFFFF" />
        </>
      )}
      {/* Becco arancione */}
      <path d="M54 54 L66 54 L60 64 Z" fill="#F59E0B" />
      {/* Orologio da taschino sul petto */}
      <circle cx="60" cy="84" r="13" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" />
      <circle cx="60" cy="84" r="9.5" fill="#FFFBEB" />
      <line x1="60" y1="84" x2="60" y2="77.5" stroke="#DC2626" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="60" y1="84" x2="65.5" y2="84" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
      <circle cx="60" cy="84" r="1.5" fill="#1E293B" />
      {/* Zampine */}
      <path d="M44 108 L40 115 M48 108 L48 116 M52 108 L55 115" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 108 L65 115 M72 108 L72 116 M76 108 L80 115" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

/**
 * Locomotiva colorata per "Il Trenino dei Giorni"
 */
export const TrainLocomotiveSvg: React.FC<{ className?: string }> = ({
  className = 'w-28 h-24',
}) => (
  <svg viewBox="0 0 140 110" className={className} aria-hidden="true">
    {/* Nuvoletta di vapore */}
    <circle cx="32" cy="18" r="9" fill="#E0F2FE" />
    <circle cx="44" cy="13" r="11" fill="#BAE6FD" />
    <circle cx="58" cy="16" r="8" fill="#E0F2FE" />
    {/* Comignolo */}
    <path d="M24 44 L20 26 L40 26 L36 44 Z" fill="#334155" />
    <rect x="18" y="23" width="24" height="5" rx="2.5" fill="#F59E0B" />
    {/* Caldaia */}
    <rect x="20" y="44" width="64" height="36" rx="10" fill="#EF4444" />
    <rect x="20" y="56" width="64" height="7" fill="#FBBF24" />
    {/* Cabina */}
    <rect x="74" y="28" width="50" height="52" rx="8" fill="#2563EB" />
    <rect x="70" y="23" width="58" height="8" rx="4" fill="#1D4ED8" />
    {/* Finestrino cabina */}
    <rect x="84" y="37" width="30" height="22" rx="5" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2.5" />
    {/* Paraurti anteriore */}
    <path d="M20 80 L6 84 L20 66 Z" fill="#F59E0B" />
    {/* Gancio posteriore */}
    <rect x="124" y="68" width="12" height="6" rx="3" fill="#475569" />
    {/* Ruote */}
    <circle cx="38" cy="86" r="13" fill="#1E293B" stroke="#FBBF24" strokeWidth="3" />
    <circle cx="38" cy="86" r="4" fill="#FBBF24" />
    <circle cx="70" cy="86" r="13" fill="#1E293B" stroke="#FBBF24" strokeWidth="3" />
    <circle cx="70" cy="86" r="4" fill="#FBBF24" />
    <circle cx="106" cy="84" r="15" fill="#1E293B" stroke="#FBBF24" strokeWidth="3.5" />
    <circle cx="106" cy="84" r="5" fill="#FBBF24" />
  </svg>
);

/**
 * Scenari illustrati delle 4 stagioni per "La Ruota delle Stagioni e dei Mesi"
 */
export const SeasonSceneSvg: React.FC<{ season: SeasonId; className?: string }> = ({
  season,
  className = 'w-full h-28',
}) => {
  if (season === 'primavera') {
    return (
      <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
        <rect width="220" height="120" rx="16" fill="#FDF2F8" />
        <circle cx="180" cy="28" r="16" fill="#FDE047" />
        {/* Collina verde */}
        <path d="M0 95 Q110 70 220 95 L220 120 L0 120 Z" fill="#86EFAC" />
        {/* Albero fiorito */}
        <rect x="48" y="54" width="14" height="44" rx="4" fill="#92400E" />
        <circle cx="55" cy="44" r="24" fill="#F9A8D4" />
        <circle cx="38" cy="52" r="16" fill="#F472B6" />
        <circle cx="72" cy="52" r="16" fill="#FBCFE8" />
        {/* Fiorellini sul prato */}
        <circle cx="120" cy="100" r="5" fill="#FB7185" />
        <circle cx="120" cy="100" r="2" fill="#FEF08A" />
        <circle cx="158" cy="96" r="5" fill="#C084FC" />
        <circle cx="158" cy="96" r="2" fill="#FEF08A" />
        {/* Farfallina */}
        <ellipse cx="128" cy="48" rx="7" ry="5" fill="#F43F5E" transform="rotate(-20 128 48)" />
        <ellipse cx="140" cy="48" rx="7" ry="5" fill="#F43F5E" transform="rotate(20 140 48)" />
        <line x1="134" y1="44" x2="134" y2="54" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (season === 'estate') {
    return (
      <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
        <rect width="220" height="120" rx="16" fill="#FFFBEB" />
        {/* Sole raggiante */}
        <circle cx="176" cy="30" r="18" fill="#F59E0B" />
        <circle cx="176" cy="30" r="12" fill="#FDE047" />
        {/* Mare */}
        <path d="M0 78 Q55 70 110 78 T220 78 L220 120 L0 120 Z" fill="#38BDF8" />
        {/* Spiaggia */}
        <path d="M0 90 Q95 82 165 120 L0 120 Z" fill="#FDE68A" />
        {/* Ombrellone */}
        <line x1="65" y1="54" x2="65" y2="104" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M35 58 Q65 32 95 58 Z" fill="#EF4444" />
        <path d="M50 58 Q65 34 80 58 Z" fill="#FFFFFF" />
        {/* Stella marina */}
        <circle cx="115" cy="105" r="5" fill="#FB7185" />
      </svg>
    );
  }

  if (season === 'autunno') {
    return (
      <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
        <rect width="220" height="120" rx="16" fill="#FFF7ED" />
        {/* Nuvolette morbide */}
        <ellipse cx="165" cy="28" rx="22" ry="11" fill="#E2E8F0" />
        <ellipse cx="182" cy="30" rx="15" ry="9" fill="#CBD5E1" />
        {/* Terreno autunnale */}
        <path d="M0 95 Q110 78 220 95 L220 120 L0 120 Z" fill="#FDBA74" />
        {/* Albero autunnale */}
        <rect x="48" y="54" width="14" height="44" rx="4" fill="#78350F" />
        <circle cx="55" cy="44" r="23" fill="#EA580C" />
        <circle cx="38" cy="52" r="15" fill="#F59E0B" />
        <circle cx="72" cy="52" r="15" fill="#DC2626" />
        {/* Foglie che cadono */}
        <ellipse cx="115" cy="52" rx="7" ry="4" fill="#EA580C" transform="rotate(30 115 52)" />
        <ellipse cx="142" cy="70" rx="7" ry="4" fill="#D97706" transform="rotate(-25 142 70)" />
        {/* Funghetto */}
        <rect x="160" y="90" width="8" height="12" rx="2" fill="#FEF3C7" />
        <path d="M150 92 Q164 76 178 92 Z" fill="#DC2626" />
        <circle cx="160" cy="87" r="2" fill="#FFFFFF" />
        <circle cx="168" cy="88" r="1.8" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
      <rect width="220" height="120" rx="16" fill="#F0F9FF" />
      {/* Neve a terra */}
      <path d="M0 92 Q110 78 220 92 L220 120 L0 120 Z" fill="#E0F2FE" />
      {/* Abete innevato */}
      <rect x="46" y="84" width="10" height="18" fill="#78350F" />
      <polygon points="51,24 28,60 74,60" fill="#0F766E" />
      <polygon points="51,42 24,84 78,84" fill="#115E59" />
      <polygon points="51,24 41,40 61,40" fill="#FFFFFF" />
      {/* Pupazzo di neve */}
      <circle cx="145" cy="90" r="16" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
      <circle cx="145" cy="68" r="11" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
      <rect x="135" y="75" width="20" height="5" rx="2.5" fill="#EF4444" />
      <circle cx="141" cy="66" r="1.8" fill="#1E293B" />
      <circle cx="149" cy="66" r="1.8" fill="#1E293B" />
      <polygon points="145,69 152,71 145,73" fill="#F97316" />
      {/* Fiocchi */}
      <circle cx="105" cy="28" r="3" fill="#FFFFFF" />
      <circle cx="185" cy="40" r="3.5" fill="#FFFFFF" />
      <circle cx="95" cy="54" r="2.5" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * Orologio analogico vettoriale ad altissima leggibilità per bambini (6-8 anni).
 * Lancetta delle ore: CORTA e ROSSA (#E11D48).
 * Lancetta dei minuti: LUNGA e BLU (#0284C7).
 */
export const AnalogClockSvg: React.FC<{
  hours: number;
  minutes: number;
  size?: number;
  show24hHint?: boolean;
  showLegend?: boolean;
}> = ({ hours, minutes, size = 280, show24hHint = false, showLegend = true }) => {
  const displayHour = hours % 12;
  // La lancetta delle ore avanza dolcemente in base ai minuti!
  const hourAngle = displayHour * 30 + minutes * 0.5;
  const minuteAngle = minutes * 6;

  const isAfternoonOrEvening = hours >= 12;
  const isNight = hours >= 19 || hours < 6;

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 260 260"
        className="drop-shadow-md select-none"
        role="img"
        aria-label={`Orologio analogico che segna le ${displayHour === 0 ? 12 : displayHour} e ${minutes} minuti`}
      >
        {/* Cornice esterna */}
        <circle cx="130" cy="130" r="122" fill="#F59E0B" />
        <circle cx="130" cy="130" r="114" fill="#FEF3C7" />
        {/* Quadrante bianco nitido */}
        <circle cx="130" cy="130" r="106" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />

        {/* Tacche dei 60 minuti e delle 12 ore */}
        {Array.from({ length: 60 }).map((_, idx) => {
          const isHourTick = idx % 5 === 0;
          const angleRad = ((idx * 6 - 90) * Math.PI) / 180;
          const rOuter = 100;
          const rInner = isHourTick ? 90 : 95;
          const x1 = 130 + rInner * Math.cos(angleRad);
          const y1 = 130 + rInner * Math.sin(angleRad);
          const x2 = 130 + rOuter * Math.cos(angleRad);
          const y2 = 130 + rOuter * Math.sin(angleRad);
          return (
            <line
              key={idx}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isHourTick ? '#1E293B' : '#CBD5E1'}
              strokeWidth={isHourTick ? 3.5 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Numeri da 1 a 12 */}
        {Array.from({ length: 12 }).map((_, idx) => {
          const num = idx === 0 ? 12 : idx;
          const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
          const rText = 74;
          const x = 130 + rText * Math.cos(angleRad);
          const y = 130 + rText * Math.sin(angleRad);
          return (
            <text
              key={num}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="#0F172A"
              fontSize="21"
              fontWeight="700"
              fontFamily="Fredoka, Nunito, sans-serif"
            >
              {num}
            </text>
          );
        })}

        {/* Lancetta dei MINUTI (Lunga, Blu) */}
        <g
          transform={`rotate(${minuteAngle} 130 130)`}
          style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          <line
            x1="130"
            y1="138"
            x2="130"
            y2="40"
            stroke="#0284C7"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <polygon points="130,30 123,45 137,45" fill="#0284C7" />
        </g>

        {/* Lancetta delle ORE (Corta, Rossa) */}
        <g
          transform={`rotate(${hourAngle} 130 130)`}
          style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          <line
            x1="130"
            y1="136"
            x2="130"
            y2="68"
            stroke="#E11D48"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <polygon points="130,57 122,72 138,72" fill="#E11D48" />
        </g>

        {/* Perno centrale */}
        <circle cx="130" cy="130" r="9" fill="#1E293B" />
        <circle cx="130" cy="130" r="4" fill="#FBBF24" />
      </svg>

      {/* Legenda chiara sotto l'orologio + indicatore giorno/notte per formato 24h */}
      {showLegend && (
        <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-center text-base font-bold">
          <span className="inline-flex items-center gap-2 text-rose-700">
            <span className="inline-block w-5 h-2 rounded bg-rose-600" aria-hidden="true" />
            Ore (corta)
          </span>
          <span className="inline-flex items-center gap-2 text-sky-700">
            <span className="inline-block w-7 h-2 rounded bg-sky-600" aria-hidden="true" />
            Minuti (lunga)
          </span>
          {show24hHint && (
            <span className="inline-flex items-center gap-1.5 text-slate-800">
              <span aria-hidden="true">{isNight ? '🌙' : '☀️'}</span>
              {isNight
                ? 'Sera / Notte'
                : isAfternoonOrEvening
                  ? 'Pomeriggio'
                  : 'Mattino'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Paesaggio illustrato completo dell'Isola del Tempo: mare turchese, spiaggia dorata,
 * colline verdi, biomi per ciascuna stazione e sentiero del tesoro che si illumina.
 */
export const IslandWorldBackdropSvg: React.FC<{
  trainDone: boolean;
  seasonsDone: boolean;
  clockDone: boolean;
  challengeUnlocked: boolean;
}> = ({ trainDone, seasonsDone, clockDone, challengeUnlocked }) => {
  return (
    <svg
      viewBox="0 0 1200 760"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="oceanGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="45%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#67E8F9" />
        </linearGradient>
        <linearGradient id="sandGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <linearGradient id="grassGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#BBF7D0" />
          <stop offset="55%" stopColor="#86EFAC" />
          <stop offset="100%" stopColor="#6EE7B7" />
        </linearGradient>
      </defs>

      {/* Mare azzurro pastello */}
      <rect width="1200" height="760" fill="url(#oceanGrad)" />

      {/* Onde leggere sul mare */}
      <g stroke="#FFFFFF" strokeOpacity="0.55" strokeWidth="4" fill="none" strokeLinecap="round">
        <path d="M40 90 Q70 78 100 90 T160 90" />
        <path d="M1010 110 Q1045 98 1080 110 T1150 110" />
        <path d="M70 670 Q110 658 150 670 T230 670" />
        <path d="M940 695 Q975 683 1010 695 T1080 695" />
        <path d="M530 715 Q565 703 600 715 T670 715" />
      </g>

      {/* Nuvole morbide nel cielo superiore */}
      <g className="island-cloud" fill="#FFFFFF" fillOpacity="0.78">
        <ellipse cx="240" cy="46" rx="46" ry="18" />
        <ellipse cx="272" cy="48" rx="32" ry="14" />
        <ellipse cx="920" cy="54" rx="52" ry="18" />
        <ellipse cx="884" cy="56" rx="34" ry="13" />
      </g>

      {/* Schiuma costiera */}
      <path
        d="M90 190 C130 70, 420 45, 620 75 C830 45, 1100 95, 1125 260 C1155 425, 1110 645, 900 685 C690 725, 430 715, 225 680 C75 655, 50 470, 90 190 Z"
        fill="#E0F2FE"
        fillOpacity="0.65"
      />

      {/* Spiaggia dorata dell'isola */}
      <path
        d="M115 205 C150 95, 430 70, 620 98 C820 70, 1075 115, 1098 270 C1125 420, 1085 620, 885 660 C685 700, 435 690, 240 655 C105 630, 82 455, 115 205 Z"
        fill="url(#sandGrad)"
        stroke="#FCD34D"
        strokeWidth="4"
      />

      {/* Manto verde dell'isola */}
      <path
        d="M150 225 C180 130, 445 105, 620 132 C805 105, 1040 148, 1062 285 C1085 418, 1048 590, 865 625 C685 660, 445 652, 265 620 C145 598, 120 445, 150 225 Z"
        fill="url(#grassGrad)"
      />

      {/* Colline interne morbide */}
      <ellipse cx="330" cy="240" rx="150" ry="70" fill="#A7F3D0" fillOpacity="0.65" />
      <ellipse cx="870" cy="230" rx="165" ry="75" fill="#A7F3D0" fillOpacity="0.65" />
      <ellipse cx="600" cy="410" rx="220" ry="95" fill="#DCFCE7" fillOpacity="0.55" />

      {/* Bioma 1 (Alto-Sinistra): Binari del Trenino */}
      <g opacity="0.55">
        <path
          d="M160 320 Q280 280 420 330"
          stroke="#78350F"
          strokeWidth="6"
          fill="none"
          strokeDasharray="10 14"
        />
        <path
          d="M160 315 Q280 275 420 325"
          stroke="#475569"
          strokeWidth="2.5"
          fill="none"
        />
      </g>

      {/* Bioma 2 (Alto-Destra): Montagna innevata e alberelli delle 4 stagioni */}
      <g>
        <polygon points="945,140 890,230 1000,230" fill="#94A3B8" fillOpacity="0.45" />
        <polygon points="945,140 924,175 966,175" fill="#FFFFFF" fillOpacity="0.85" />
        {/* Alberelli fioriti e autunnali */}
        <circle cx="1015" cy="220" r="20" fill="#F9A8D4" fillOpacity="0.8" />
        <circle cx="855" cy="215" r="18" fill="#FB923C" fillOpacity="0.75" />
      </g>

      {/* Bioma 3 (Basso-Sinistra): Piazzetta dell'Orologiaio */}
      <g opacity="0.6">
        <ellipse cx="290" cy="585" rx="95" ry="26" fill="#FDE68A" />
        <circle cx="170" cy="540" r="18" fill="#34D399" />
        <circle cx="195" cy="555" r="15" fill="#10B981" />
      </g>

      {/* Bioma 4 (Basso-Destra): Collina del Castello / Coppa */}
      <g>
        <ellipse cx="905" cy="580" rx="120" ry="34" fill="#FDE68A" fillOpacity="0.8" />
        {/* Bandierine festose sulla vetta */}
        <line x1="990" y1="530" x2="990" y2="575" stroke="#92400E" strokeWidth="3" />
        <polygon
          points="990,530 1018,540 990,550"
          fill={challengeUnlocked ? '#F59E0B' : '#CBD5E1'}
        />
      </g>

      {/* Sentiero dell'Avventura (01 -> 02 -> 03 -> 04) */}
      {/* Tratto base sabbia */}
      <path
        d="M320 280 C490 210, 690 210, 860 275 C940 330, 420 420, 320 510 C470 595, 710 595, 865 520"
        fill="none"
        stroke="#FEF3C7"
        strokeWidth="22"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      {/* Segmento 1 -> 2 */}
      <path
        d="M320 280 C490 210, 690 210, 860 275"
        fill="none"
        stroke={trainDone ? '#F59E0B' : '#CBD5E1'}
        strokeWidth="7"
        strokeDasharray={trainDone ? 'none' : '14 14'}
        strokeLinecap="round"
      />
      {/* Segmento 2 -> 3 */}
      <path
        d="M860 275 C940 330, 420 420, 320 510"
        fill="none"
        stroke={seasonsDone ? '#F59E0B' : '#CBD5E1'}
        strokeWidth="7"
        strokeDasharray={seasonsDone ? 'none' : '14 14'}
        strokeLinecap="round"
      />
      {/* Segmento 3 -> 4 */}
      <path
        d="M320 510 C470 595, 710 595, 865 520"
        fill="none"
        stroke={clockDone ? '#F59E0B' : '#CBD5E1'}
        strokeWidth="7"
        strokeDasharray={clockDone ? 'none' : '14 14'}
        strokeLinecap="round"
      />

      {/* Alberi e palme sparse sull'isola */}
      <g>
        {/* Palma sud-ovest */}
        <path d="M122 465 Q116 425 128 395" stroke="#92400E" strokeWidth="7" fill="none" strokeLinecap="round" />
        <ellipse cx="112" cy="395" rx="18" ry="6" transform="rotate(-25 112 395)" fill="#16A34A" />
        <ellipse cx="144" cy="396" rx="18" ry="6" transform="rotate(20 144 396)" fill="#22C55E" />
        <ellipse cx="128" cy="386" rx="16" ry="6" transform="rotate(-5 128 386)" fill="#4ADE80" />

        {/* Albero centro-nord */}
        <rect x="594" y="138" width="10" height="24" rx="3" fill="#78350F" />
        <circle cx="599" cy="128" r="22" fill="#22C55E" />
        <circle cx="585" cy="134" r="14" fill="#4ADE80" />
        <circle cx="613" cy="134" r="14" fill="#16A34A" />
      </g>

      {/* Pontile di legno e barchetta sul mare a sinistra */}
      <g>
        <rect x="64" y="340" width="54" height="14" rx="4" fill="#B45309" />
        <rect x="74" y="354" width="6" height="14" fill="#78350F" />
        <rect x="102" y="354" width="6" height="14" fill="#78350F" />
      </g>

      <g className="island-float">
        {/* Scafo barchetta */}
        <path d="M36 620 L92 620 L80 638 L48 638 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="2" />
        {/* Albero e vela */}
        <line x1="64" y1="576" x2="64" y2="620" stroke="#78350F" strokeWidth="3" />
        <polygon points="66,578 90,614 66,614" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1.5" />
      </g>

      {/* Rosa dei venti (Bussola) nell'angolo sud-est del mare */}
      <g transform="translate(1110, 665)" opacity="0.88">
        <circle cx="0" cy="0" r="36" fill="#FFFFFF" fillOpacity="0.85" stroke="#0284C7" strokeWidth="2.5" />
        <polygon points="0,-24 6,-4 -6,-4" fill="#E11D48" />
        <polygon points="0,24 6,4 -6,4" fill="#0284C7" />
        <polygon points="-24,0 -4,6 -4,-6" fill="#94A3B8" />
        <polygon points="24,0 4,6 4,-6" fill="#94A3B8" />
        <circle cx="0" cy="0" r="4" fill="#1E293B" />
        <text x="0" y="-26" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0F172A">N</text>
      </g>
    </svg>
  );
};
