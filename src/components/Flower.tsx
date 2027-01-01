import type { ReactNode } from 'react';

const PETALS = ['#ec7fa3', '#f0a35e', '#a78be0', '#e8697a', '#6fa8dc'];

/** One day of the garden, in a box of 40 by 48. The color of the flower follows from its day. */
export function Flower({ stage, seed = 0 }: { stage: 0 | 1 | 2 | 3 | 4; seed?: number }) {
  const color = PETALS[seed % PETALS.length];
  const lean = ((seed * 7) % 5) - 2;
  const parts: ReactNode[] = [
    <ellipse key="soil" className="soil" cx="20" cy="43" rx="13" ry="3.5" />,
  ];
  if (stage >= 1) {
    const top = [0, 32, 24, 18, 17][stage];
    parts.push(
      <path key="stem" className="stem" d={`M20 43 Q${20 - lean} ${(43 + top) / 2} ${20 + lean} ${top}`} />,
      <path key="leaf1" className="leaf" d={`M20 ${stage === 1 ? 33 : 37} q-9 -1 -10 -8 q9 0 10 8`} />,
      <path key="leaf2" className="leaf" d={`M20 ${stage === 1 ? 33 : 34} q9 -1 10 -8 q-9 0 -10 8`} />,
    );
    if (stage === 3)
      parts.push(<path key="bud" fill={color} d={`M${20 + lean} 8 q7 6 4 12 q-4 3 -8 0 q-3 -6 4 -12`} />);
    if (stage === 4)
      parts.push(
        <g key="flower" transform={`translate(${20 + lean} 14) rotate(${seed * 13})`}>
          {[0, 72, 144, 216, 288].map((turn) => (
            <ellipse key={turn} cy="-6.5" rx="4.6" ry="6.2" fill={color} transform={`rotate(${turn})`} />
          ))}
          <circle r="3.6" fill="#fbd65a" />
        </g>,
      );
  }
  return (
    <svg className="flower" viewBox="0 0 40 48" aria-hidden="true">
      {parts}
    </svg>
  );
}
