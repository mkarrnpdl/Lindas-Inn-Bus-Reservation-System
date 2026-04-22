import { useState, useEffect } from 'react';

/* Animated SVG line chart component */
const LineChart = ({ data, labels }) => {
  const [hovered, setHovered] = useState(null);
  const [animate, setAnimate] = useState(false);
  const max = Math.max(...data, 1);
  const w = 500;
  const h = 220;
  const padL = 60;
  const padB = 40;
  const padT = 15;
  const chartW = w - padL - 10;
  const chartH = h - padB - padT;

  useEffect(() => {
    const t = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(t);
  }, []);

  const coords = data.map((v, i) => ({
    x: padL + (i / Math.max(data.length - 1, 1)) * chartW,
    y: padT + chartH - (v / max) * chartH,
    val: v,
  }));
  const polyPoints = coords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaPoints = `${padL},${padT + chartH} ${polyPoints} ${coords[coords.length - 1]?.x || padL},${padT + chartH}`;

  const lineLen = coords.reduce((sum, c, i) => {
    if (i === 0) return 0;
    const dx = c.x - coords[i - 1].x;
    const dy = c.y - coords[i - 1].y;
    return sum + Math.sqrt(dx * dx + dy * dy);
  }, 0);

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(max * p));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full" style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="areaGradAnim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* Grid lines - fade in */}
      {yTicks.map((tick, i) => {
        const y = padT + chartH - (tick / max) * chartH;
        return (
          <g key={i} style={{ opacity: animate ? 1 : 0, transition: `opacity 0.5s ease ${i * 0.1}s` }}>
            <line x1={padL} y1={y} x2={w - 10} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            <text x={padL - 8} y={y + 4} fill="#6b7280" fontSize="10" textAnchor="end">
              {tick >= 1000 ? `₱${(tick / 1000).toFixed(0)}k` : `₱${tick}`}
            </text>
          </g>
        );
      })}
      {/* Area fill - fade in */}
      <polygon
        points={areaPoints}
        fill="url(#areaGradAnim)"
        style={{ opacity: animate ? 1 : 0, transition: 'opacity 1.2s ease 0.6s' }}
      />
      {/* Line - stroke dash animation */}
      <polyline
        points={polyPoints}
        fill="none"
        stroke="url(#lineGrad)"
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        filter="url(#glow)"
        style={{
          strokeDasharray: lineLen,
          strokeDashoffset: animate ? 0 : lineLen,
          transition: 'stroke-dashoffset 1.5s ease-in-out',
        }}
      />
      {/* Dots - pop in with delay */}
      {coords.map((c, i) => (
        <g key={i}>
          <circle
            cx={c.x} cy={c.y} r={hovered === i ? 7 : 5}
            fill={hovered === i ? '#c084fc' : '#818cf8'}
            stroke="#0b1120" strokeWidth="2"
            style={{
              opacity: animate ? 1 : 0,
              transform: animate ? 'scale(1)' : 'scale(0)',
              transformOrigin: `${c.x}px ${c.y}px`,
              transition: `all 0.4s cubic-bezier(0.34,1.56,0.64,1) ${0.8 + i * 0.12}s`,
              cursor: 'pointer',
            }}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
          />
          {/* Tooltip */}
          {hovered === i && (
            <g style={{ opacity: 1, transition: 'opacity 0.2s' }}>
              <rect x={c.x - 40} y={c.y - 34} width="80" height="24" rx="6" fill="#1e1b4b" stroke="#818cf8" strokeWidth="1" />
              <text x={c.x} y={c.y - 18} fill="#e0e7ff" fontSize="11" fontWeight="700" textAnchor="middle">
                ₱{c.val.toLocaleString()}
              </text>
            </g>
          )}
        </g>
      ))}
      {/* X labels - fade in */}
      {labels.map((label, i) => {
        const x = padL + (i / Math.max(data.length - 1, 1)) * chartW;
        return (
          <text key={i} x={x} y={h - 10} fill="#6b7280" fontSize="11" textAnchor="middle"
            style={{ opacity: animate ? 1 : 0, transition: `opacity 0.4s ease ${0.3 + i * 0.08}s` }}>
            {label}
          </text>
        );
      })}
    </svg>
  );
};

export default LineChart;
