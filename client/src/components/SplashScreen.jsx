import { motion } from 'framer-motion';
import AmbientBackground from './AmbientBackground';

export default function SplashScreenView() {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0A0F1A]"
    >
      <AmbientBackground />
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          <svg viewBox="0 0 140 140" className="animate-orbit-slow absolute inset-0 h-full w-full">
            <circle
              cx="70"
              cy="70"
              r="64"
              fill="none"
              stroke="#8B5CF6"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              strokeDasharray="5 6"
            />
            <circle cx="70" cy="6" r="4" fill="#38BDF8" />
            <circle cx="128" cy="54" r="3.5" fill="#10B981" />
            <circle cx="16" cy="98" r="3.5" fill="#A78BFA" />
          </svg>
          <motion.img
            src="/logo.png"
            alt="CareerPath Logo"
            initial={{ scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="h-24 w-24 rounded-[24px] shadow-2xl shadow-indigo-950/80 ring-1 ring-white/15"
          />
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="mt-4 text-2xl font-bold tracking-tight text-white"
        >
          Career<span className="bg-gradient-to-r from-violet-400 to-cyan-400 bg-clip-text text-transparent">Path</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28 }}
          className="mt-1 font-mono text-[10px] uppercase tracking-[0.26em] text-sky-300"
        >
          PLAN • LEARN • GROW
        </motion.p>
      </div>
    </motion.div>
  );
}
