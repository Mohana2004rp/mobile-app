import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Cpu,
  Sparkles,
  Zap,
  Map,
  Gauge,
  Trophy,
  BarChart3,
  Radar,
  Lock,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const BADGE_ICONS = {
  sparkles: Sparkles,
  gauge: Gauge,
  map: Map,
  trophy: Trophy,
  zap: Zap,
};

function DualTelemetryGauge({ readiness = 0, mastery = 0 }) {
  const { currentTheme, animationsEnabled } = useTheme();
  const rOuter = 54;
  const rInner = 40;
  const cOuter = 2 * Math.PI * rOuter;
  const cInner = 2 * Math.PI * rInner;
  const indexScore = Math.round(readiness * 0.65 + mastery * 0.35);

  return (
    <div className="relative flex h-[136px] w-[136px] shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 140 140"
        className={`absolute inset-0 h-full w-full ${animationsEnabled ? 'animate-orbit-slow' : ''}`}
      >
        <circle
          cx="70"
          cy="70"
          r="64"
          fill="none"
          stroke={currentTheme.primary}
          strokeOpacity="0.32"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />
        <circle cx="70" cy="6" r="4" fill={currentTheme.primary} />
        <circle cx="70" cy="134" r="3.5" fill={currentTheme.secondary} />
      </svg>

      <svg viewBox="0 0 140 140" className="relative h-full w-full -rotate-90">
        <defs>
          <linearGradient id="progOuterG" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={currentTheme.primary} />
            <stop offset="100%" stopColor={currentTheme.secondary} />
          </linearGradient>
          <linearGradient id="progInnerG" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#A78BFA" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r={rOuter} fill="none" stroke="#182235" strokeWidth="8" />
        <motion.circle
          cx="70"
          cy="70"
          r={rOuter}
          fill="none"
          stroke="url(#progOuterG)"
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={cOuter}
          initial={{ strokeDashoffset: cOuter }}
          animate={{ strokeDashoffset: cOuter - (readiness / 100) * cOuter }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        />
        <circle cx="70" cy="70" r={rInner} fill="none" stroke="#182235" strokeWidth="7" />
        <motion.circle
          cx="70"
          cy="70"
          r={rInner}
          fill="none"
          stroke="url(#progInnerG)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={cInner}
          initial={{ strokeDashoffset: cInner }}
          animate={{ strokeDashoffset: cInner - (mastery / 100) * cInner }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
        />
      </svg>

      <motion.div
        animate={animationsEnabled ? { scale: [0.97, 1.03, 0.97] } : undefined}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="absolute inset-0 flex flex-col items-center justify-center"
      >
        <span className="text-[21px] font-bold leading-none text-white">{indexScore}%</span>
        <span className="mt-1 font-mono text-[9px] font-bold tracking-widest text-slate-400">
          INDEX
        </span>
      </motion.div>
    </div>
  );
}

function SkillRadarPolygon({ categories }) {
  const { currentTheme } = useTheme();
  const size = 236;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 78;
  const items =
    categories.length >= 3
      ? categories
      : [
          { category: 'Core', percentage: 0 },
          { category: 'Frontend', percentage: 0 },
          { category: 'Backend', percentage: 0 },
          { category: 'Data', percentage: 0 },
          { category: 'Tooling', percentage: 0 },
        ];
  const n = items.length;

  const getPt = (idx, ratio) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const dataPts = items
    .map((c, i) => getPt(i, Math.max(0.08, (c.percentage || 0) / 100)).join(','))
    .join(' ');

  return (
    <div className="relative mx-auto mt-3 flex h-[236px] w-[236px] items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full">
        <defs>
          <linearGradient id="radarWebFill" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={currentTheme.primary} stopOpacity="0.45" />
            <stop offset="100%" stopColor={currentTheme.secondary} stopOpacity="0.24" />
          </linearGradient>
        </defs>
        {[0.33, 0.66, 1].map((lvl) => (
          <polygon
            key={lvl}
            points={items.map((_, i) => getPt(i, lvl).join(',')).join(' ')}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="1"
          />
        ))}
        {items.map((_, i) => {
          const [x, y] = getPt(i, 1);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          );
        })}
        <motion.polygon
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          points={dataPts}
          fill="url(#radarWebFill)"
          stroke={currentTheme.primary}
          strokeWidth="2.2"
        />
        {items.map((c, i) => {
          const [px, py] = getPt(i, Math.max(0.08, (c.percentage || 0) / 100));
          return <circle key={c.category} cx={px} cy={py} r="4" fill={currentTheme.secondary} />;
        })}
      </svg>

      {items.map((c, i) => {
        const [lx, ly] = getPt(i, 1.24);
        return (
          <div
            key={c.category}
            className="pointer-events-none absolute w-[76px] text-center"
            style={{ left: lx - 38, top: ly - 12 }}
          >
            <div className="truncate text-[10px] font-semibold text-slate-300">{c.category}</div>
            <div className="text-[10px] font-bold" style={{ color: currentTheme.primary }}>
              {c.percentage}%
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProgressPage({ dashboard, onOpenAssess }) {
  const { user } = useAuth();
  const { currentTheme } = useTheme();
  const [viewMode, setViewMode] = useState('matrix'); // 'matrix' | 'radar' | 'vault'
  const [selectedCat, setSelectedCat] = useState(null);

  const analytics = dashboard?.analytics;
  const categories = analytics?.category_breakdown || [];
  const badges = dashboard?.badges || [];
  const attempts = dashboard?.quizAttempts || [];
  const readiness = analytics?.readiness_pct ?? 0;
  const mastery = dashboard?.overallLearningProgress ?? 0;
  const xp = user?.xp ?? 0;
  const level = Math.floor(xp / 100) + 1;

  const sparkPts =
    attempts.length > 1
      ? [...attempts]
          .reverse()
          .map((a, i, arr) => {
            const x = 10 + (i / (arr.length - 1)) * 260;
            const y = 52 - (a.percentage / 100) * 40;
            return `${x},${y}`;
          })
          .join(' ')
      : null;

  return (
    <div className="px-4 pb-8 pt-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
            PROCESS // TELEMETRY
          </div>
          <h1 className="mt-0.5 text-2xl font-bold text-white">Growth Studio</h1>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-200">
          <Zap className="h-3.5 w-3.5 text-amber-400" />
          <span>
            LVL {level} • {xp} XP
          </span>
        </div>
      </div>

      {/* Holographic Dual-Ring Velocity Card */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 rounded-[26px] border p-4 shadow-2xl"
        style={{
          borderColor: `${currentTheme.primary}45`,
          background: `linear-gradient(135deg, var(--hero-grad-start) 0%, #0D1727 55%, var(--hero-grad-end) 100%)`,
        }}
      >
        <div className="flex items-center gap-3.5">
          <DualTelemetryGauge readiness={readiness} mastery={mastery} />

          <div className="flex-1 space-y-2.5">
            <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0B111C]/80 px-3 py-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: currentTheme.primary }}
              />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-white">Skill Readiness</div>
                <div className="text-[10px] text-slate-400">
                  {analytics?.completed_skills ?? 0}/12 strong skills
                </div>
              </div>
              <span className="text-xs font-bold" style={{ color: currentTheme.primary }}>
                {readiness}%
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0B111C]/80 px-3 py-2">
              <span className="h-2 w-2 shrink-0 rounded-full bg-purple-400" />
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold text-white">Roadmap Mastery</div>
                <div className="text-[10px] text-slate-400">
                  {dashboard?.completedTopicsCount ?? 0}/{dashboard?.totalTopicsCount ?? 7} topics
                </div>
              </div>
              <span className="text-xs font-bold text-sky-400">{mastery}%</span>
            </div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={onOpenAssess}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border py-1.5 text-[11.5px] font-bold transition"
              style={{
                backgroundColor: `${currentTheme.primary}22`,
                borderColor: `${currentTheme.primary}66`,
                color: currentTheme.primary,
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Calibrate Skills</span>
            </motion.button>
          </div>
        </div>
      </motion.section>

      {/* Animated Segmented View Switcher */}
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-2xl border border-white/[0.08] bg-[#111927] p-1">
        {[
          { id: 'matrix', label: 'Skill Bars', icon: BarChart3 },
          { id: 'radar', label: 'Radar Web', icon: Radar },
          { id: 'vault', label: 'Badge Vault', icon: Trophy },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = viewMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id)}
              className={`relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11.5px] font-bold transition ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="progressModePill"
                  className="absolute inset-0 rounded-xl"
                  style={{ backgroundColor: currentTheme.primary }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mode Content */}
      <AnimatePresence mode="wait">
        {viewMode === 'matrix' && (
          <motion.div
            key="mode-matrix"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 rounded-3xl border border-white/[0.08] bg-[#111927] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-white">Category Velocity</span>
              <span className="text-[11px] text-slate-400">
                ~{analytics?.estimated_weeks ?? 12}w ETA
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {categories.map((cat, idx) => {
                const isSel = selectedCat === cat.category;
                return (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => setSelectedCat(isSel ? null : cat.category)}
                    className={`w-full rounded-2xl border p-3 text-left transition ${
                      isSel
                        ? 'border-emerald-500/40 bg-[#0D1C26]'
                        : 'border-white/[0.06] bg-[#0B111C] hover:border-white/15'
                    }`}
                  >
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-slate-200">
                        {cat.category}{' '}
                        <span className="text-[11px] text-slate-500">({cat.count} skills)</span>
                      </span>
                      <span className="font-bold" style={{ color: currentTheme.primary }}>
                        {cat.percentage}%
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#1C273B]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(3, cat.percentage)}%` }}
                        transition={{ duration: 0.55, delay: idx * 0.04 }}
                        className="h-full rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                        }}
                      />
                    </div>
                    {isSel && (
                      <div className="mt-2 text-[11px] text-slate-400">
                        Tap Calibrate Skills above to boost {cat.category} ratings toward 100%.
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {viewMode === 'radar' && (
          <motion.div
            key="mode-radar"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="mt-4 rounded-3xl border border-white/[0.08] bg-[#111927] p-4"
          >
            <div className="text-sm font-bold text-white">Competency Radar Polygon</div>
            <div className="mt-0.5 text-xs text-slate-400">
              Live shape of your {dashboard?.activeTrack?.title} skill balance
            </div>
            <SkillRadarPolygon categories={categories} />
          </motion.div>
        )}

        {viewMode === 'vault' && (
          <motion.div
            key="mode-vault"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 grid grid-cols-2 gap-2.5"
          >
            {badges.map((badge, idx) => {
              const Icon = badge.earned ? BADGE_ICONS[badge.icon] || Award : Lock;
              return (
                <motion.div
                  key={badge.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.04 }}
                  whileHover={{ y: -2 }}
                  className={`rounded-2xl border p-3.5 transition ${
                    badge.earned
                      ? 'bg-[#0D2124]'
                      : 'border-white/[0.06] bg-[#111927]/75 opacity-65'
                  }`}
                  style={badge.earned ? { borderColor: `${badge.color}66` } : undefined}
                >
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${badge.color}22`, color: badge.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="mt-2 text-xs font-bold text-white">{badge.title}</div>
                  <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">
                    {badge.description}
                  </div>
                  <div className="mt-2 font-mono text-[9.5px] uppercase tracking-wider">
                    {badge.earned ? (
                      <span className="text-emerald-400">★ Unlocked</span>
                    ) : (
                      <span className="text-slate-500">Locked</span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Python Engine Recommendation */}
      {analytics?.recommendation && (
        <div className="mt-4 rounded-3xl border border-emerald-500/25 bg-[#0D2124] p-4">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase text-emerald-300">
            <span>PYTHON INSIGHT ({analytics.engine})</span>
            <Cpu className="h-3.5 w-3.5" />
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{analytics.recommendation}</p>
        </div>
      )}

      {/* Quiz Trend Sparkline & History */}
      {attempts.length > 0 && (
        <div className="mt-4 rounded-3xl border border-white/[0.08] bg-[#111927] p-4">
          <h3 className="text-sm font-bold text-white">Quiz Trend & Scores</h3>
          {sparkPts && (
            <svg viewBox="0 0 280 64" className="my-2 h-16 w-full">
              <motion.polyline
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8 }}
                fill="none"
                stroke={currentTheme.secondary}
                strokeWidth="2.5"
                points={sparkPts}
              />
            </svg>
          )}
          <div className="mt-2 space-y-2">
            {attempts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-2xl bg-[#0B111C] px-3 py-2 text-xs"
              >
                <span className="text-slate-200">{a.track_title}</span>
                <span className="font-bold text-emerald-400">
                  {a.score}/{a.total} ({a.percentage}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
