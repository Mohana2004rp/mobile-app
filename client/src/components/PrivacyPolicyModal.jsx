import { AnimatePresence, motion } from 'framer-motion';
import { X, ShieldCheck } from 'lucide-react';

const SECTIONS = [
  {
    title: '1. Information We Collect',
    body: 'CareerPath stores only your profile details (name, email, degree, college, bio) and learning activity (1-5 skill ratings, roadmap completions, quiz scores, bookmarks, XP, and badges). We do not sell your data or run third-party ad trackers.',
  },
  {
    title: '2. Security & Storage',
    body: 'Passwords are hashed with bcryptjs and sessions are secured via signed JWT tokens. Cloud progress is persisted in MongoDB Atlas, with local device caching for offline access.',
  },
  {
    title: '3. Permissions',
    body: 'We request only Internet/Network state to sync your roadmap, optional Notifications for your daily 8:00 PM study reminder, and optional Haptics/Vibration. We never access GPS location, contacts, camera, or microphone.',
  },
  {
    title: '4. Your Data Controls',
    body: 'You can edit your profile, export a JSON readiness report, reset all progress to 0%, or delete your account anytime in the Profile tab (or at /delete-account). Contact: mohana2004rp@gmail.com.',
  },
];

export default function PrivacyPolicyModal({ open, onClose }) {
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
            className="flex max-h-[85vh] w-full max-w-lg flex-col rounded-t-3xl border border-white/10 bg-[#101826] p-5 shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2 text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                <span className="font-mono text-xs font-bold uppercase tracking-wider">
                  PRIVACY POLICY
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-white/5 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex-1 space-y-3 overflow-y-auto pr-1 text-xs">
              <div className="text-[11px] text-slate-400">
                Effective Date: December 8, 2026 • App ID: <code className="text-sky-400">com.careerpath.roadmap</code>
              </div>
              {SECTIONS.map((s) => (
                <div key={s.title} className="rounded-2xl border border-white/[0.08] bg-[#0B111C] p-3.5">
                  <div className="font-bold text-white">{s.title}</div>
                  <p className="mt-1 leading-relaxed text-slate-300">{s.body}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-sky-500 py-2.5 text-xs font-semibold text-white"
            >
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
