import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Home,
  Compass,
  Map,
  BarChart2,
  UserCog,
  BookOpen,
  Globe,
  GitCompare,
  LogOut,
  Server,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SideDrawer({ open, onClose, onNavigate, onOpenServer, onOpenSettings }) {
  const { user, logout } = useAuth();
  const { currentTheme } = useTheme();

  const navItems = [
    { id: 'home', label: 'Dashboard Home', icon: Home },
    { id: 'careers', label: 'Career Tracks', icon: Compass },
    { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
    { id: 'progress', label: 'Progress & Badges', icon: BarChart2 },
    { id: 'tool:skill-gap', label: 'Skill Gap Analyzer', icon: BarChart2 },
    { id: 'tool:resources', label: 'Curated Resources', icon: BookOpen },
    { id: 'tool:quiz', label: 'Tech Quiz Arena', icon: Globe },
    { id: 'tool:compare', label: 'Compare Careers', icon: GitCompare },
    { id: 'profile', label: 'Profile & Settings', icon: UserCog },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="fixed inset-y-0 left-0 z-50 flex w-[285px] flex-col border-r border-white/10 bg-[#0D1422] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/logo.png"
                  alt="CareerPath"
                  className="h-10 w-10 rounded-xl shadow-lg ring-1 ring-white/15"
                />
                <div>
                  <div className="text-sm font-bold text-white">CareerPath</div>
                  <div className="font-mono text-[9.5px] uppercase tracking-wider text-sky-400">
                    PLAN • LEARN • GROW
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {user && (
              <div className="mt-5 rounded-2xl border border-white/10 bg-[#121B2B] p-3.5">
                <div className="text-sm font-bold text-white">{user.name}</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {user.degree} • {user.college}
                </div>
                <div className="mt-2 flex items-center gap-2 text-[11px] font-mono text-emerald-400">
                  <span>⚡ {user.xp || 0} XP</span>
                  <span>•</span>
                  <span>🔥 {user.streak_days || 1}d streak</span>
                </div>
              </div>
            )}

            <div className="mt-4 flex-1 space-y-1 overflow-y-auto pr-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onNavigate(item.id);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
                  >
                    <Icon className="h-4 w-4 text-emerald-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenServer();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-sky-400 hover:bg-white/[0.08]"
              >
                <Server className="h-3.5 w-3.5" />
                <span>API Server Config</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.08]"
              >
                <UserCog className="h-3.5 w-3.5" />
                <span>Appearance & Font</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  logout();
                }}
                className="flex w-full items-center gap-2.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
