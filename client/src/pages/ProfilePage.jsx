import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  GraduationCap,
  Building2,
  Save,
  RotateCcw,
  LogOut,
  Server,
  Palette,
  Download,
  Share2,
  Bell,
  ShieldCheck,
  Pencil,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest, getServerUrl } from '../api/client';
import { hapticImpact, shareProgress, scheduleDailyReminder } from '../utils/mobile';

export default function ProfilePage({ dashboard, onRefreshDashboard, onOpenServer, onOpenSettings }) {
  const { user, updateProfile, logout } = useAuth();
  const { currentTheme } = useTheme();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [degree, setDegree] = useState(user?.degree || '');
  const [college, setCollege] = useState(user?.college || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const openPrivacyInBrowser = () => {
    const base = getServerUrl();
    const privacyUrl =
      base === '/api'
        ? `${window.location.origin}/privacy`
        : `${base.replace(/\/api\/?$/, '')}/privacy`;
    window.open(privacyUrl, '_blank', 'noopener,noreferrer');
  };

  const startEditing = () => {
    setName(user?.name || '');
    setDegree(user?.degree || '');
    setCollege(user?.college || '');
    setBio(user?.bio || '');
    setMessage('');
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await updateProfile({ name, degree, college, bio });
      setEditing(false);
      setMessage('Profile updated in MongoDB Atlas!');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Reset all your skill ratings, roadmap progress, quizzes, and badges to 0%?')) return;
    await apiRequest('/progress/reset', { method: 'POST' });
    await onRefreshDashboard?.();
    setMessage('All progress reset to 0% baseline.');
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Permanently delete your CareerPath account and all saved data? This cannot be undone.')) return;
    await apiRequest('/auth/account', { method: 'DELETE' });
    logout();
  };

  const handleShare = async () => {
    hapticImpact('light');
    const res = await shareProgress({
      title: `${user?.name}'s CareerPath Readiness`,
      text: `I'm ${dashboard?.readinessPct ?? 0}% ready for ${dashboard?.activeTrack?.title || 'Software Developer'} with ${dashboard?.completedTopicsCount ?? 0}/${dashboard?.totalTopicsCount ?? 7} roadmap topics completed on CareerPath!`,
      url: window.location.origin,
    });
    if (res.ok) {
      setMessage(res.method === 'clipboard' ? 'Progress summary copied to clipboard!' : 'Shared successfully!');
    }
  };

  const handleReminder = async () => {
    hapticImpact('light');
    const res = await scheduleDailyReminder(20, 0);
    setMessage(res.ok ? 'Daily 8:00 PM study reminder scheduled!' : res.reason || 'Notifications unavailable');
  };

  const handleExport = () => {
    const report = {
      exportedAt: new Date().toISOString(),
      student: user,
      activeTrack: dashboard?.activeTrack?.title,
      readinessPct: dashboard?.readinessPct,
      analytics: dashboard?.analytics,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `careerpath-report-${(user?.name || 'student').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="px-4 pb-8 pt-5">
      <div className="font-mono text-[10.5px] uppercase tracking-widest text-emerald-400">
        STUDENT PROFILE
      </div>
      <h1 className="mt-1 text-2xl font-bold text-white">Account & Preferences</h1>

      {/* Profile Identity Card */}
      <div className="mt-4 rounded-3xl border border-white/[0.08] bg-[#111927] p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-lg font-bold text-white shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
              }}
            >
              {(user?.name || 'AM')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-base font-bold text-white">{user?.name}</div>
              <div className="truncate text-xs text-slate-400">{user?.email}</div>
              <div className="mt-0.5 truncate text-[11px] text-slate-300">
                {user?.degree || 'Computer Science'} • {user?.college || 'Tech University'}
              </div>
              <div className="mt-1 font-mono text-[10.5px] text-emerald-400">
                ⚡ {user?.xp || 0} XP • {dashboard?.enrolledTracks?.length || 3} Tracks
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => (editing ? setEditing(false) : startEditing())}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition ${
              editing
                ? 'border-white/15 bg-white/5 text-slate-300'
                : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
            }`}
          >
            {editing ? (
              <>
                <X className="h-3.5 w-3.5" /> Cancel
              </>
            ) : (
              <>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </>
            )}
          </button>
        </div>

        {!editing && user?.bio && (
          <p className="mt-3 border-t border-white/[0.06] pt-3 text-xs leading-relaxed text-slate-400">
            {user.bio}
          </p>
        )}
      </div>

      {message && (
        <div className="mt-3 rounded-2xl border border-emerald-500/25 bg-emerald-500/15 px-3.5 py-2.5 text-xs text-emerald-300">
          {message}
        </div>
      )}

      {/* Edit Profile Form (shown only after clicking Edit) */}
      <AnimatePresence>
        {editing && (
          <motion.form
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            onSubmit={handleSave}
            className="mt-3 space-y-3 overflow-hidden rounded-3xl border border-emerald-500/25 bg-[#111927] p-4"
          >
            <div>
              <label className="mb-1 block text-xs text-slate-300">Full Name</label>
              <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0B111C] px-3 py-2.5">
                <User className="h-4 w-4 text-emerald-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs text-slate-300">Degree</label>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0B111C] px-3 py-2.5">
                  <GraduationCap className="h-4 w-4 text-emerald-400" />
                  <input
                    type="text"
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="B.Tech / MCA"
                    className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">College</label>
                <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0B111C] px-3 py-2.5">
                  <Building2 className="h-4 w-4 text-emerald-400" />
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="Tech University"
                    className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">Career Bio</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Share your career focus..."
                className="w-full rounded-2xl border border-white/10 bg-[#0B111C] p-3 text-xs text-white placeholder-slate-500 outline-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 rounded-2xl border border-white/10 bg-white/5 py-3 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={saving}
                className="flex flex-[2] items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold text-white"
                style={{
                  background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                }}
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </motion.button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <div className="mt-4 space-y-2">
        <button
          type="button"
          onClick={handleShare}
          className="flex w-full items-center justify-between rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-200"
        >
          <span className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-emerald-400" /> Share Career Progress
          </span>
          <span className="text-emerald-400">Share</span>
        </button>

        <button
          type="button"
          onClick={handleReminder}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#111927] px-4 py-3 text-xs text-slate-200"
        >
          <span className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-purple-400" /> Daily 8:00 PM Study Reminder
          </span>
          <span className="text-purple-300">Schedule</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#111927] px-4 py-3 text-xs text-slate-200"
        >
          <span className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-emerald-400" /> Theme & Font Preferences
          </span>
          <span className="text-slate-400">Open</span>
        </button>

        <button
          type="button"
          onClick={onOpenServer}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#111927] px-4 py-3 text-xs text-slate-200"
        >
          <span className="flex items-center gap-2">
            <Server className="h-4 w-4 text-sky-400" /> Backend API Server
          </span>
          <span className="text-sky-400">Change</span>
        </button>

        <button
          type="button"
          onClick={handleExport}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#111927] px-4 py-3 text-xs text-slate-200"
        >
          <span className="flex items-center gap-2">
            <Download className="h-4 w-4 text-amber-400" /> Export Career Readiness JSON
          </span>
          <span className="text-slate-400">Download</span>
        </button>

        <button
          type="button"
          onClick={openPrivacyInBrowser}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-[#111927] px-4 py-3 text-xs text-slate-200"
        >
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" /> Privacy Policy
          </span>
          <span className="text-sky-400">Open in Chrome ↗</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="flex w-full items-center justify-between rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-300"
        >
          <span className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" /> Reset All Progress to 0%
          </span>
          <span>Reset</span>
        </button>

        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 py-3 text-xs font-semibold text-rose-300"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>

        <button
          type="button"
          onClick={handleDeleteAccount}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/20 bg-transparent py-2.5 text-[11.5px] font-medium text-rose-400/90 hover:bg-rose-500/10"
        >
          Delete Account Permanently
        </button>
      </div>
    </div>
  );
}
