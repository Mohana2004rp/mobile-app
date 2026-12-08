import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export default function OrbitalReadinessRing({ percentage = 0, size = 136 }) {
  const { currentTheme, animationsEnabled } = useTheme();
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    let frame;
    const start = displayPct;
    const end = Math.max(0, Math.min(100, Math.round(percentage)));
    if (start === end) return;
    const duration = 650;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPct(Math.round(start + (end - start) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [percentage]);

  const outerRadius = 60;
  const innerRadius = 43;
  const circumference = 2 * Math.PI * innerRadius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className="relative flex shrink-0 items-center justify-center select-none"
      style={{ width: size, height: size }}
    >
      {/* Rotating outer dashed orbital ring with 3 glowing satellite dots */}
      <svg
        viewBox="0 0 140 140"
        className={`absolute inset-0 h-full w-full ${animationsEnabled ? 'animate-orbit-slow' : ''}`}
      >
        <circle
          cx="70"
          cy="70"
          r={outerRadius}
          fill="none"
          stroke={currentTheme.primary}
          strokeOpacity="0.5"
          strokeWidth="1.7"
          strokeDasharray="5 6"
        />
        {/* Top glowing emerald dot */}
        <circle cx="70" cy="10" r="4.8" fill={currentTheme.primary} />
        {/* Right-upper sky-blue dot */}
        <circle cx="127" cy="52" r="4.2" fill={currentTheme.secondary} />
        {/* Bottom-left bright emerald dot */}
        <circle cx="16" cy="96" r="4.2" fill="#34D399" />
      </svg>

      {/* Inner progress track & animated arc */}
      <svg viewBox="0 0 140 140" className="relative h-full w-full -rotate-90">
        <defs>
          <linearGradient id="readinessGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={currentTheme.primary} />
            <stop offset="100%" stopColor={currentTheme.secondary} />
          </linearGradient>
        </defs>
        <circle
          cx="70"
          cy="70"
          r={innerRadius}
          fill="none"
          stroke="#1C283B"
          strokeWidth="9"
        />
        <motion.circle
          cx="70"
          cy="70"
          r={innerRadius}
          fill="none"
          stroke="url(#readinessGrad)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        />
      </svg>

      {/* Center percentage & label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[20px] font-bold leading-none text-white">{displayPct}%</span>
        <span className="mt-1 text-[10px] font-medium text-slate-400">Readiness</span>
      </div>
    </div>
  );
}
