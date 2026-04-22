import { useState, useEffect } from 'react';

/* Animated SVG donut/pie chart component */
const PieChart = ({ slices }) => {
  const [animate, setAnimate] = useState(false);
  const [hovered, setHovered] = useState(null);
  const total = slices.reduce((s, sl) => s + sl.value, 0) || 1;
  const cx = 120;
  const cy = 110;
  const outerR = 80;
  const innerR = 40;

  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(t);
  }, []);

  let cumAngle = -90;
  const arcs = slices.map((slice, i) => {
    const angle = (slice.value / total) * 360;
    const startAngle = cumAngle;
    const endAngle = cumAngle + angle;
    cumAngle = endAngle;
    const pct = Math.round((slice.value / total) * 100);

    const toRad = (deg) => (deg * Math.PI) / 180;
    const r1 = hovered === i ? outerR + 6 : outerR;
    const r2 = innerR;

    const sx1 = cx + r1 * Math.cos(toRad(startAngle));
    const sy1 = cy + r1 * Math.sin(toRad(startAngle));
    const sx2 = cx + r1 * Math.cos(toRad(endAngle));
    const sy2 = cy + r1 * Math.sin(toRad(endAngle));
    const ix1 = cx + r2 * Math.cos(toRad(endAngle));
    const iy1 = cy + r2 * Math.sin(toRad(endAngle));
    const ix2 = cx + r2 * Math.cos(toRad(startAngle));
    const iy2 = cy + r2 * Math.sin(toRad(startAngle));
    const largeArc = angle > 180 ? 1 : 0;

    const midRad = toRad((startAngle + endAngle) / 2);
    const labelR = outerR + 22;
    const lx = cx + labelR * Math.cos(midRad);
    const ly = cy + labelR * Math.sin(midRad);

    const d = `M ${sx1} ${sy1} A ${r1} ${r1} 0 ${largeArc} 1 ${sx2} ${sy2} L ${ix1} ${iy1} A ${r2} ${r2} 0 ${largeArc} 0 ${ix2} ${iy2} Z`;

    return (
      <g key={i}
        onMouseEnter={() => setHovered(i)}
        onMouseLeave={() => setHovered(null)}
        style={{ cursor: 'pointer' }}
      >
        <path
          d={d}
          fill={slice.color}
          stroke="#0b1120"
          strokeWidth="2"
          style={{
            opacity: animate ? 1 : 0,
            transform: animate ? 'scale(1)' : 'scale(0.3)',
            transformOrigin: `${cx}px ${cy}px`,
            transition: `all 0.6s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.15}s`,
            filter: hovered === i ? 'brightness(1.3) drop-shadow(0 0 8px rgba(255,255,255,0.15))' : 'none',
          }}
        />
        {pct > 0 && (
          <text x={lx} y={ly + 4} fill="#d1d5db" fontSize="10" fontWeight="600" textAnchor="middle"
            style={{ opacity: animate ? 1 : 0, transition: `opacity 0.4s ease ${0.5 + i * 0.15}s` }}>
            {pct}%
          </text>
        )}
        {/* Hover tooltip */}
        {hovered === i && (
          <g>
            <text x={cx} y={cy - 6} fill="#fff" fontSize="13" fontWeight="800" textAnchor="middle">{pct}%</text>
            <text x={cx} y={cy + 10} fill="#9ca3af" fontSize="9" textAnchor="middle">{slice.value} trip{slice.value !== 1 ? 's' : ''}</text>
          </g>
        )}
      </g>
    );
  });

  return (
    <svg viewBox="0 0 260 220" className="w-full h-full">
      {/* Center label when not hovering */}
      {hovered === null && (
        <g style={{ opacity: animate ? 1 : 0, transition: 'opacity 0.5s ease 0.8s' }}>
          <text x={cx} y={cy - 4} fill="#fff" fontSize="16" fontWeight="800" textAnchor="middle">{total}</text>
          <text x={cx} y={cy + 12} fill="#6b7280" fontSize="9" textAnchor="middle">Total Trips</text>
        </g>
      )}
      {arcs}
    </svg>
  );
};

export default PieChart;
