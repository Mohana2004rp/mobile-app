import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Server, CheckCircle2, AlertCircle, RotateCcw } from 'lucide-react';
import { getServerUrl, setServerUrl } from '../api/client';

export default function ServerConfigModal({ open, onClose, onSaved }) {
  const [url, setUrl] = useState(() => getServerUrl());
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState(null);

  const testAndSave = async (targetUrl) => {
    setTesting(true);
    setStatus(null);
    const cleaned = (targetUrl || '/api').trim().replace(/\/+$/, '');
    try {
      const res = await fetch(`${cleaned}/health`);
      const data = await res.json();
      if (!res.ok) throw new Error('Health check failed');
      setServerUrl(cleaned);
      setStatus({ ok: true, msg: `Connected (${data.runtime || 'Node API'} • ${data.database || 'SQLite'})` });
      onSaved?.(cleaned);
    } catch {
      setStatus({ ok: false, msg: 'Could not reach /health on that URL. Saved locally anyway.' });
      setServerUrl(cleaned);
      onSaved?.(cleaned);
    } finally {
      setTesting(false);
    }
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
              <div className="flex items-center gap-2 text-sky-400">
                <Server className="h-4 w-4" />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                  API SERVER ENDPOINT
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

            <p className="mt-2 text-xs text-slate-400">
              Switch between your live Render Cloud API (<code className="text-emerald-400">mobile-app-1-mw0u.onrender.com</code>) or local Node.js backend.
            </p>

            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://mobile-app-1-mw0u.onrender.com/api"
              className="mt-3 w-full rounded-2xl border border-white/10 bg-[#0A0F1A] px-3.5 py-2.5 text-xs text-white outline-none focus:border-sky-500"
            />

            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setUrl('https://mobile-app-1-mw0u.onrender.com/api')}
                className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-300"
              >
                Render Cloud (Default)
              </button>
              <button
                type="button"
                onClick={() => setUrl('/api')}
                className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[11px] text-sky-300"
              >
                Local Node (/api)
              </button>
              <button
                type="button"
                onClick={() => setUrl('http://localhost:5000/api')}
                className="rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-slate-300"
              >
                localhost:5000/api
              </button>
            </div>

            {status && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                  status.ok ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {status.ok ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
                <span>{status.msg}</span>
              </div>
            )}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const def = 'https://mobile-app-1-mw0u.onrender.com/api';
                  setUrl(def);
                  testAndSave(def);
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300 hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              <button
                type="button"
                disabled={testing}
                onClick={() => testAndSave(url)}
                className="rounded-xl bg-gradient-to-r from-emerald-500 to-sky-500 px-4 py-2 text-xs font-semibold text-white shadow-lg disabled:opacity-60"
              >
                {testing ? 'Checking...' : 'Test & Save'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
