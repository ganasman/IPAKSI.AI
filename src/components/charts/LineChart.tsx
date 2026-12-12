export interface ChartPoint {
  label: string;
  value: number | null;
  /** Teks untuk pembaca skrin */
  description: string;
}

/** Carta garis ringkas (SVG). Mata kosong (null) dilangkau. */
export function LineChart({
  points,
  min,
  max,
  axis,
  ariaLabel,
  labelEvery = 1,
}: {
  points: ChartPoint[];
  min: number;
  max: number;
  axis: { value: number; label: string }[];
  ariaLabel: string;
  labelEvery?: number;
}) {
  const W = 320;
  const H = 150;
  const left = 44;
  const right = 10;
  const top = 12;
  const bottom = 28;
  const plotW = W - left - right;
  const plotH = H - top - bottom;
  const x = (i: number) => left + (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const y = (v: number) => top + (1 - (v - min) / (max - min)) * plotH;

  const filled = points.flatMap((p, i) => (p.value === null ? [] : [{ i, v: p.value }]));
  const path = filled.map((p, k) => `${k === 0 ? "M" : "L"}${x(p.i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} className="h-auto w-full">
        {axis.map((a) => (
          <g key={a.label}>
            <line x1={left} x2={W - right} y1={y(a.value)} y2={y(a.value)} stroke="#d9dccd" strokeWidth="1" />
            <text x={left - 8} y={y(a.value) + 3} textAnchor="end" fontSize="9" fill="#66807a">
              {a.label}
            </text>
          </g>
        ))}
        {path && <path d={path} fill="none" stroke="#5f8770" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" />}
        {filled.map((p) => (
          <circle key={p.i} cx={x(p.i)} cy={y(p.v)} r="2.8" fill="#fdfcf7" stroke="#3e6655" strokeWidth="1.5" />
        ))}
        {points.map((p, i) =>
          i % labelEvery === 0 || i === points.length - 1 ? (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="9" fill="#66807a">
              {p.label}
            </text>
          ) : null,
        )}
      </svg>
      <ul className="sr-only">
        {points.map((p, i) => (
          <li key={i}>{p.description}</li>
        ))}
      </ul>
    </>
  );
}
