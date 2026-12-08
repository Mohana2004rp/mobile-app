import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Palette, Type, Sparkles, Server, Vibrate, Bell } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { hapticImpact, scheduleDailyReminder } from '../utils/mobile';

export default function SettingsModal({ open, onClose, onOpenServer }) {
  const {
    theme,
    setTheme,
    themes,
    cleanFont,
    setCleanFont,
    animationsEnabled,
    setAnimationsEnabled,
  } = useTheme();

  const [haptics, setHaptics] = useState(() => localStorage.getItem('careerpath_haptics') !== 'false');
  const [reminderMsg, setReminderMsg] = useState('');

  const toggleHaptics = () => {
    const next = !haptics;
    setHaptics(next);
    localStorage.setItem('careerpath_haptics', String(next));
    if (next) hapticImpact('medium');
  };

  const handleEnableReminder = async () => {
    hapticImpact('light');
    const res = await scheduleDailyReminder(20, 0);
    setReminderMsg(res.ok ? 'Daily 8:00 PM reminder scheduled!' : res.reason || 'Unavailable');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111927] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-400">
                MOBILE APP SETTINGS
              </span>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-white/5 p-1.5 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                <Palette className="h-3.5 w-3.5 text-emerald-400" /> Color Palette
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      hapticImpact('light');
                      setTheme(t.id);
                    }}
                    className={`rounded-2xl border p-2.5 text-left text-[11px] transition ${
                      theme === t.id
                        ? 'border-emerald-400 bg-white/10 text-white'
                        : 'border-white/10 bg-[#0B111C] text-slate-400'
                    }`}
                  >
                    <div className="flex gap-1.5">
                      <span className="h-3 w-3 rounded-full" style={{ background: t.primary }} />
                      <span className="h-3 w-3 rounded-full" style={{ background: t.secondary }} />
                    </div>
                    <div className="mt-1.5 font-medium">{t.label}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => setAnimationsEnabled(!animationsEnabled)}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#0B111C] px-3.5 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <Sparkles className="h-4 w-4 text-emerald-400" />
                  Orbital & Ambient Animations
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    animationsEnabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {animationsEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleHaptics}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#0B111C] px-3.5 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <Vibrate className="h-4 w-4 text-purple-400" />
                  Haptic Vibration Feedback
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    haptics ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {haptics ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setCleanFont(!cleanFont)}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#0B111C] px-3.5 py-2.5 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-200">
                  <Type className="h-4 w-4 text-sky-400" />
                  Playful Handwritten Font
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    !cleanFont ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {!cleanFont ? 'ACTIVE' : 'CLEAN'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleEnableReminder}
                className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#0B111C] px-3.5 py-2.5 text-xs text-amber-300"
              >
                <span className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Daily 8:00 PM Study Reminder
                </span>
                <span>Enable</span>
              </button>
              {reminderMsg && (
                <div className="px-1 text-[11px] text-emerald-300">{reminderMsg}</div>
              )}

              {onOpenServer && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenServer();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#0B111C] px-3.5 py-2.5 text-xs text-sky-300"
                >
                  <span className="flex items-center gap-2">
                    <Server className="h-4 w-4" />
                    Configure Backend Server URL
                  </span>
                  <span>Change</span>
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
