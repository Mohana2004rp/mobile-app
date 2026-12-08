import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { hapticImpact } from '../utils/mobile';
import {
  Menu,
  Palette,
  Rocket,
  Shield,
  BarChart3,
  Code2,
  Layers,
  Cpu,
  Cloud,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  BarChart2,
  BookOpen,
  Globe,
  GitCompare,
  Compass,
  Flame,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import OrbitalReadinessRing from '../components/OrbitalReadinessRing';

const TRACK_ICONS = {
  shield: Shield,
  chart: BarChart3,
  code: Code2,
  layers: Layers,
  cpu: Cpu,
  cloud: Cloud,
};

export default function HomePage({
  dashboard,
  onOpenDrawer,
  onOpenRocket,
  onSwitchTrack,
  onOpenAssess,
  onOpenDetails,
  onOpenTool,
  onNavigate,
  onThemeToast,
}) {
  const { user } = useAuth();
  const { cycleTheme, currentTheme } = useTheme();
  const extraSectionRef = useRef(null);

  const enrolledTracks = dashboard?.enrolledTracks || [];
  const activeTrack = dashboard?.activeTrack;
  const activeIndex = dashboard?.activeIndex || 1;
  const totalEnrolled = dashboard?.totalEnrolled || 1;

  const handleCycleTrack = (dir) => {
    if (enrolledTracks.length <= 1) return;
    hapticImpact('light');
    const currentIdx = enrolledTracks.findIndex((t) => t.id === activeTrack?.id);
    const nextIdx = (currentIdx + dir + enrolledTracks.length) % enrolledTracks.length;
    onSwitchTrack(enrolledTracks[nextIdx].id);
  };

  const swipeStartX = useRef(null);
  const onCardTouchStart = (e) => {
    swipeStartX.current = e.touches[0].clientX;
  };
  const onCardTouchEnd = (e) => {
    if (swipeStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (Math.abs(dx) > 48) {
      handleCycleTrack(dx < 0 ? 1 : -1);
    }
  };

  const quickTools = [
    {
      id: 'skill-gap',
      label: 'Skill Gap',
      icon: BarChart2,
      color: '#38BDF8',
      bg: 'rgba(14, 165, 233, 0.14)',
    },
    {
      id: 'resources',
      label: 'Resources',
      icon: BookOpen,
      color: '#10B981',
      bg: 'rgba(16, 185, 129, 0.14)',
    },
    {
      id: 'quiz',
      label: 'Tech Quiz',
      icon: Globe,
      color: '#A78BFA',
      bg: 'rgba(139, 92, 246, 0.16)',
    },
    {
      id: 'compare',
      label: 'Compare',
      icon: GitCompare,
      color: '#F59E0B',
      bg: 'rgba(245, 158, 11, 0.14)',
    },
  ];

  return (
    <div className="relative flex flex-col px-4 pb-6 pt-4">
      {/* Top Header Bar */}
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={onOpenDrawer}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-[#141D2E] text-white shadow-sm transition hover:bg-[#1B273D]"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </motion.button>
          <div className="min-w-0">
            <h1 className="truncate text-[18px] font-bold leading-tight text-white">
              Hi, {user?.name || 'Eswaran L'}
            </h1>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-[#8B9BB4]">
              {user?.degree || 'MCA'} • {user?.college || 'RVS College of Arts and Science'}
            </p>
          </div>
        </div>

        {/* Right Action Buttons: Palette & Rocket */}
        <div className="flex shrink-0 items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            type="button"
            onClick={() => {
              const next = cycleTheme();
              onThemeToast?.(`Theme: ${next.label}`);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border bg-[#0E2625] transition"
            style={{
              borderColor: `${currentTheme.primary}66`,
              color: currentTheme.primary,
            }}
            aria-label="Switch Theme Palette"
            title="Switch Color Palette"
          >
            <Palette className="h-5 w-5" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
            type="button"
            onClick={onOpenRocket}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-pink-500/60 bg-[#1B162B] text-pink-400 shadow-lg shadow-pink-950/30 transition"
            aria-label="Career Sprint Boost"
            title="Career Sprint Boost"
          >
            <Rocket className="h-5 w-5" />
          </motion.button>
        </div>
      </header>

      {/* Horizontal Career Track Selector Pills */}
      <div className="no-scrollbar mt-4 flex items-center gap-2.5 overflow-x-auto pb-1">
        {enrolledTracks.map((track) => {
          const Icon = TRACK_ICONS[track.icon] || Code2;
          const isActive = track.id === activeTrack?.id;
          return (
            <motion.button
              key={track.id}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() => onSwitchTrack(track.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition-all duration-200 ${
                isActive
                  ? 'border-transparent text-white shadow-lg'
                  : 'border-white/[0.08] bg-[#131C2B] text-slate-300 hover:border-white/20 hover:text-white'
              }`}
              style={
                isActive
                  ? {
                      backgroundColor: currentTheme.primary,
                      boxShadow: `0 6px 20px -6px ${currentTheme.primary}88`,
                    }
                  : undefined
              }
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{track.short_title}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Active Career Path Hero Card (supports swipe left/right) */}
      <motion.section
        layout
        onTouchStart={onCardTouchStart}
        onTouchEnd={onCardTouchEnd}
        className="relative mt-4 overflow-hidden rounded-[26px] border p-4 shadow-2xl"
        style={{
          borderColor: `${currentTheme.primary}38`,
          background: `linear-gradient(135deg, var(--hero-grad-start) 0%, #0E1828 55%, var(--hero-grad-end) 100%)`,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTrack?.id || 'loading'}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22 }}
            className="flex items-center justify-between gap-2"
          >
            <div className="min-w-0 flex-1 pr-1">
              <div
                className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em]"
                style={{ color: currentTheme.primary }}
              >
                ACTIVE CAREER PATH
              </div>
              <h2 className="mt-1.5 text-[21px] font-bold leading-tight text-white">
                {activeTrack?.title || 'Software Developer'}
              </h2>
              <p className="mt-2 text-[12px] leading-relaxed text-[#94A3B8]">
                {activeTrack?.description || 'Rate your skills (1-5) to calculate your readiness.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={onOpenAssess}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold text-white shadow-md transition"
                  style={{ backgroundColor: currentTheme.primary }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Assess Skills</span>
                </motion.button>

                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={onOpenDetails}
                  className="inline-flex items-center rounded-full border border-sky-400/35 bg-[#102133]/80 px-4 py-2 text-[12px] font-medium text-sky-400 transition hover:bg-[#152B42]"
                >
                  Details
                </motion.button>
              </div>
            </div>

            {/* Animated Orbital Readiness Ring */}
            <OrbitalReadinessRing percentage={dashboard?.readinessPct || 0} size={132} />
          </motion.div>
        </AnimatePresence>

        {/* Bottom Track Pagination Bar */}
        <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
          <motion.button
            whileTap={{ scale: 0.88 }}
            type="button"
            onClick={() => handleCycleTrack(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-300 transition hover:bg-white/[0.15] hover:text-white"
            aria-label="Previous Track"
          >
            <ChevronLeft className="h-4 w-4" />
          </motion.button>

          <span className="text-[12px] font-medium text-slate-300">
            Track {activeIndex} of {totalEnrolled}
          </span>

          <motion.button
            whileTap={{ scale: 0.88 }}
            type="button"
            onClick={() => handleCycleTrack(1)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-slate-300 transition hover:bg-white/[0.15] hover:text-white"
            aria-label="Next Track"
          >
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </motion.section>

      {/* Stats & Overall Learning Progress Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
        className="mt-4 rounded-[24px] border border-white/[0.08] bg-[#111927]/95 p-4 shadow-xl"
      >
        <div className="grid grid-cols-3 divide-x divide-white/[0.08] text-center">
          <div className="px-1">
            <div className="text-[22px] font-bold" style={{ color: currentTheme.primary }}>
              {dashboard?.completedSkills ?? 0}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Completed Skills</div>
          </div>
          <div className="px-1">
            <div className="text-[22px] font-bold text-[#F59E0B]">
              {dashboard?.pendingSkills ?? 12}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Pending Skills</div>
          </div>
          <div className="px-1">
            <div className="text-[22px] font-bold" style={{ color: currentTheme.secondary }}>
              {dashboard?.badgesCount ?? 0}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">Badges</div>
          </div>
        </div>

        <div className="mt-4 border-t border-white/[0.06] pt-3.5">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-medium text-white">Overall Learning Progress</span>
            <span className="font-semibold text-white">
              {dashboard?.overallLearningProgress ?? 0}%
            </span>
          </div>

          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#1C273B]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${dashboard?.overallLearningProgress ?? 0}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
              }}
            />
          </div>

          <div className="mt-2 text-[11.5px] text-slate-400">
            {dashboard?.completedTopicsCount ?? 0} of {dashboard?.totalTopicsCount ?? 7} roadmap topics completed
          </div>
        </div>
      </motion.section>

      {/* Quick Tools Section */}
      <section className="mt-5">
        <h3 className="text-[17px] font-bold text-white">Quick Tools</h3>
        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {quickTools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <motion.button
                key={tool.id}
                whileTap={{ scale: 0.93 }}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111927]/95 px-2 py-3.5 transition hover:border-white/20 hover:bg-[#162033]"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{ backgroundColor: tool.bg, color: tool.color }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="mt-2 text-[11px] font-medium text-slate-200">
                  {tool.label}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Floating-style SCROLL Pill matching Screenshot 2 */}
        <div className="mt-3 flex justify-center">
          <motion.button
            whileTap={{ scale: 0.94 }}
            animate={{ y: [0, 3, 0] }}
            transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
            type="button"
            onClick={() =>
              extraSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[#0D1A26]/95 px-4 py-1.5 text-[11px] font-semibold tracking-wider text-slate-200 shadow-lg backdrop-blur-md"
          >
            <Compass className="h-3.5 w-3.5 text-emerald-400" />
            <span>SCROLL</span>
            <ChevronDown className="h-3.5 w-3.5 text-sky-400" />
          </motion.button>
        </div>
      </section>

      {/* Below-the-fold Rich Modules revealed on Scroll */}
      <div ref={extraSectionRef} className="mt-5 space-y-3">
        {/* Next Recommended Milestone */}
        <div className="rounded-[22px] border border-white/[0.08] bg-[#111927]/90 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400">
              NEXT MILESTONE
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300">
              <Flame className="h-3 w-3" /> {user?.streak_days || 5}d streak
            </span>
          </div>
          <div className="mt-1.5 text-sm font-bold text-white">
            {dashboard?.nextRecommendedTopic?.title || 'All Roadmap Topics Completed!'}
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {dashboard?.nextRecommendedTopic?.summary ||
              'Explore another career path or ace the Tech Quiz to earn badges.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:underline"
          >
            <span>Continue in Roadmap</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Python Engine Quick Insight */}
        {dashboard?.analytics && (
          <div className="rounded-[22px] border border-emerald-500/20 bg-[#0D2126]/80 p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                PYTHON ANALYTICS INSIGHT
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                ~{dashboard.analytics.estimated_weeks}w ETA
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {dashboard.analytics.recommendation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
