import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  Database,
  Settings,
  User,
  GraduationCap,
  Building2,
  UserPlus,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getServerUrl } from '../api/client';

export default function LoginPage({ onOpenServer, onOpenSettings }) {
  const { login, register } = useAuth();
  const { currentTheme } = useTheme();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [email, setEmail] = useState('student@college.edu');
  const [password, setPassword] = useState('password123');
  const [name, setName] = useState('');
  const [degree, setDegree] = useState('MCA');
  const [college, setCollege] = useState('RVS College of Arts and Science');
  const [newPassword, setNewPassword] = useState('');
  const [forgotVerified, setForgotVerified] = useState(false);

  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const serverDisplay =
    getServerUrl() === '/api' ? 'http://localhost:5000/api' : getServerUrl();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else if (mode === 'register') {
        await register({ name, email, password, degree, college });
      } else if (mode === 'forgot') {
        const res = await fetch(`${getServerUrl()}/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            newPassword: forgotVerified ? newPassword : undefined,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Reset failed');
        if (!forgotVerified) {
          setForgotVerified(true);
          setInfo(data.message);
        } else {
          setInfo(data.message);
          setMode('login');
          setForgotVerified(false);
          setPassword(newPassword);
          setNewPassword('');
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between px-5 pb-8 pt-6">
      <div>
        {/* Top Row: Back Button + Brand Logo Badge */}
        <div className="flex items-center justify-between">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              setError('');
              setInfo('');
              if (mode !== 'login') {
                setMode('login');
                setForgotVerified(false);
              } else {
                setEmail('student@college.edu');
                setPassword('password123');
                setInfo('Demo student credentials loaded.');
              }
            }}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#151E2E] text-white shadow-sm transition hover:bg-[#1B263B]"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </motion.button>

          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111927]/90 px-2.5 py-1.5 shadow-sm">
            <img src="/logo.png" alt="CareerPath" className="h-6 w-6 rounded-lg" />
            <span className="text-xs font-bold text-white">
              Career<span className="text-sky-400">Path</span>
            </span>
          </div>
        </div>

        {/* Hero Heading */}
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-7"
        >
          <h1 className="text-[28px] font-bold tracking-tight text-white">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'register' && 'Create Account'}
            {mode === 'forgot' && 'Reset Password'}
          </h1>
          <p className="mt-1.5 max-w-[300px] text-[13.5px] leading-relaxed text-[#8B9BB4]">
            {mode === 'login' && 'Sign in to continue your personalized tech career roadmap.'}
            {mode === 'register' && 'Build your profile to unlock skill ratings, roadmaps, and badges.'}
            {mode === 'forgot' && 'Verify your college email to set a fresh password.'}
          </p>
        </motion.div>

        {/* Main Auth Card */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05 }}
          className="mt-6 rounded-[24px] border border-white/[0.08] bg-[#111927]/95 p-5 shadow-2xl backdrop-blur-md"
        >
          {/* AUTH // LOGIN Tag */}
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 animate-pulse rounded-full"
              style={{ backgroundColor: currentTheme.primary }}
            />
            <span
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: currentTheme.primary }}
            >
              {mode === 'login' && 'AUTH // LOGIN'}
              {mode === 'register' && 'AUTH // REGISTER'}
              {mode === 'forgot' && 'AUTH // RECOVERY'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'register' && (
              <motion.div
                key="reg-fields"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 space-y-3.5 overflow-hidden"
              >
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-200">Full Name</label>
                  <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.07] bg-[#0B111C] px-3.5 py-3 focus-within:border-emerald-500/50">
                    <User className="h-4 w-4 shrink-0 text-emerald-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Eswaran L"
                      className="w-full bg-transparent text-[13px] text-white placeholder-slate-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-200">Degree</label>
                    <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0B111C] px-3 py-2.5">
                      <GraduationCap className="h-4 w-4 shrink-0 text-emerald-400" />
                      <input
                        type="text"
                        value={degree}
                        onChange={(e) => setDegree(e.target.value)}
                        placeholder="MCA"
                        className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-slate-200">College</label>
                    <div className="flex items-center gap-2 rounded-2xl border border-white/[0.07] bg-[#0B111C] px-3 py-2.5">
                      <Building2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      <input
                        type="text"
                        value={college}
                        onChange={(e) => setCollege(e.target.value)}
                        placeholder="RVS College"
                        className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Email Field */}
          <div className="mt-4">
            <label className="mb-1.5 block text-[13px] font-medium text-slate-200">
              Email Address
            </label>
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#0B111C] px-3.5 py-3.5 transition focus-within:border-emerald-500/50">
              <Mail className="h-4 w-4 shrink-0" style={{ color: currentTheme.primary }} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@college.edu"
                className="w-full bg-transparent text-[13.5px] text-white placeholder-slate-500 outline-none"
              />
            </div>
          </div>

          {/* Password Field (Login & Register) */}
          {mode !== 'forgot' && (
            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-200">
                Password
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#0B111C] px-3.5 py-3.5 transition focus-within:border-emerald-500/50">
                <Lock className="h-4 w-4 shrink-0" style={{ color: currentTheme.primary }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-transparent text-[13.5px] text-white placeholder-slate-500 outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="text-slate-400 transition hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          )}

          {/* New Password Field for Forgot Password step 2 */}
          {mode === 'forgot' && forgotVerified && (
            <div className="mt-4">
              <label className="mb-1.5 block text-[13px] font-medium text-slate-200">
                New Password
              </label>
              <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#0B111C] px-3.5 py-3.5">
                <KeyRound className="h-4 w-4 shrink-0 text-emerald-400" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (6+ chars)"
                  className="w-full bg-transparent text-[13.5px] text-white placeholder-slate-500 outline-none"
                />
              </div>
            </div>
          )}

          {/* Forgot Password Link */}
          {mode === 'login' && (
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError('');
                  setInfo('');
                }}
                className="text-[12.5px] font-medium text-[#38BDF8] transition hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {/* Feedback messages */}
          {error && (
            <div className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}
          {info && (
            <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {info}
            </div>
          )}

          {/* Primary Gradient Sign In Button */}
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="btn-shimmer relative mt-4 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-emerald-950/50 transition disabled:opacity-60"
            style={{
              background: `linear-gradient(90deg, ${currentTheme.primary} 0%, ${currentTheme.secondary} 100%)`,
            }}
          >
            {mode === 'login' && <LogIn className="h-4 w-4" />}
            {mode === 'register' && <UserPlus className="h-4 w-4" />}
            {mode === 'forgot' && <KeyRound className="h-4 w-4" />}
            <span>
              {loading
                ? 'Please wait...'
                : mode === 'login'
                ? 'Sign In'
                : mode === 'register'
                ? 'Create Account'
                : forgotVerified
                ? 'Update Password'
                : 'Verify Email'}
            </span>
          </motion.button>
        </motion.form>

        {/* Server Indicator & Create Account Footer */}
        <div className="mt-5 flex flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={onOpenServer}
            className="inline-flex max-w-full items-center gap-1.5 text-[11px] text-[#5B9BD5] transition hover:text-sky-300"
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              Server: {serverDisplay} (Change)
            </span>
          </button>

          <div className="text-[13px] text-slate-400">
            {mode === 'login' ? (
              <>
                New to CareerPath?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setInfo('');
                  }}
                  className="font-semibold transition hover:underline"
                  style={{ color: currentTheme.primary }}
                >
                  Create Account
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setInfo('');
                  }}
                  className="font-semibold transition hover:underline"
                  style={{ color: currentTheme.primary }}
                >
                  Back to Sign In
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMode('login');
              setEmail('student@college.edu');
              setPassword('password123');
            }}
            className="mt-1 inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-slate-400 transition hover:bg-white/[0.08] hover:text-emerald-300"
          >
            <Sparkles className="h-3 w-3 text-emerald-400" />
            <span>Demo: Eswaran L (student@college.edu / password123)</span>
          </button>
        </div>
      </div>

      {/* Bottom-right Floating Settings Gear Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        whileHover={{ rotate: 45 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        type="button"
        onClick={onOpenSettings}
        className="fixed bottom-5 right-5 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-300 shadow-xl backdrop-blur-md transition hover:bg-white/20 hover:text-white"
        aria-label="Settings"
      >
        <Settings className="h-5 w-5" />
      </motion.button>
    </div>
  );
}
