import { AnimatePresence, motion } from 'framer-motion';
import { X, TrendingUp, DollarSign, Clock, Cpu, ArrowRight } from 'lucide-react';

export default function TrackDetailsModal({ open, onClose, track, analytics, onOpenRoadmap, onAssess }) {
  if (!track) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#101826] p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                  CAREER INTELLIGENCE
                </div>
                <h3 className="mt-1 text-lg font-bold text-white">{track.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-300">{track.overview}</p>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-[#0B111C] p-3">
                <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                  <DollarSign className="h-3 w-3" /> Salary
                </div>
                <div className="mt-1 text-xs font-bold text-white">{track.avg_salary}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0B111C] p-3">
                <div className="flex items-center gap-1 text-[10px] text-sky-400">
                  <TrendingUp className="h-3 w-3" /> Demand
                </div>
                <div className="mt-1 text-xs font-bold text-white">{track.demand_level}</div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0B111C] p-3">
                <div className="flex items-center gap-1 text-[10px] text-amber-400">
                  <Clock className="h-3 w-3" /> Est. ETA
                </div>
                <div className="mt-1 text-xs font-bold text-white">
                  {analytics?.estimated_weeks || 8} weeks
                </div>
              </div>
            </div>

            {analytics?.recommendation && (
              <div className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-emerald-300">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>Python Engine Insight ({analytics.engine})</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-200">{analytics.recommendation}</p>
              </div>
            )}

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAssess();
                }}
                className="flex-1 rounded-2xl bg-emerald-500 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-400"
              >
                Assess Skills
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenRoadmap();
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-sky-500/40 bg-sky-500/15 py-2.5 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25"
              >
                <span>Open Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
