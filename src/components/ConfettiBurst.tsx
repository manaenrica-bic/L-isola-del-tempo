import React from 'react';

const CONFETTI_COLORS = [
  '#F59E0B',
  '#10B981',
  '#0284C7',
  '#F43F5E',
  '#8B5CF6',
  '#FBBF24',
];

/**
 * Coriandoli celebrativi leggeri in CSS puro (niente librerie pesanti).
 */
export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {Array.from({ length: 32 }).map((_, i) => {
        const left = `${(i * 3.1 + (i % 5) * 2) % 98}%`;
        const delay = `${(i % 7) * 0.06}s`;
        const duration = `${1.8 + (i % 4) * 0.35}s`;
        const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
        const size = i % 2 === 0 ? 'w-3.5 h-3.5' : 'w-3 h-5';
        return (
          <span
            key={i}
            className={`confetti-piece absolute top-0 rounded-sm ${size}`}
            style={
              {
                left,
                backgroundColor: color,
                animationDelay: delay,
                '--fall-duration': duration,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
};
