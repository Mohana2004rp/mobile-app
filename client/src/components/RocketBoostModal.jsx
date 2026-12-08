import { AnimatePresence, motion } from 'framer-motion';
import { X, Rocket, Sparkles, Target, ArrowRight } from 'lucide-react';

export default function RocketBoostModal({ open, onClose, dashboard, onAction }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            className="w-full max-w-md rounded-3xl border border-pink-500/30 bg-[#111927] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-pink-400">
                <Rocket className="h-4 w-4" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  CAREER SPRINT BOOSTER
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl border border-white/10 bg-[#0B111C] p-4">
              <div className="text-xs text-slate-400">Active Focus</div>
              <div className="mt-0.5 text-base font-bold text-white">
                {dashboard?.activeTrack?.title || 'Software Developer'}
              </div>
              <p className="mt-2 text-xs text-emerald-300">
                {dashboard?.analytics?.recommendation ||
                  'Complete a quick 3-minute skill check or roadmap sprint to earn +40 XP.'}
              </p>
            </div>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAction('assess');
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-left transition hover:bg-emerald-500/20"
              >
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">Quick Skill Self-Check</div>
                    <div className="text-[11px] text-slate-400">Rate 12 skills & recalculate readiness</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onAction('quiz');
                }}
                className="flex w-full items-center justify-between rounded-2xl border border-purple-500/25 bg-purple-500/10 p-3 text-left transition hover:bg-purple-500/20"
              >
                <div className="flex items-center gap-2.5">
                  <Target className="h-4 w-4 text-purple-400" />
                  <div>
                    <div className="text-xs font-semibold text-white">Take 5-Question Tech Quiz</div>
                    <div className="text-[11px] text-slate-400">Earn Quiz Ace badge & boost XP</div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-purple-400" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
