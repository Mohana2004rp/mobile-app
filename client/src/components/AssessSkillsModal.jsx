import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles, Check } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useTheme } from '../context/ThemeContext';

const RATING_LABELS = ['Unrated', 'Beginner', 'Basic', 'Proficient', 'Strong', 'Expert'];

export default function AssessSkillsModal({ open, onClose, trackId, trackTitle, onSaved }) {
  const { currentTheme } = useTheme();
  const [skills, setSkills] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !trackId) return;
    setLoading(true);
    apiRequest(`/skills/${trackId}`)
      .then((data) => {
        setSkills(data.skills || []);
        const map = {};
        for (const s of data.skills || []) map[s.id] = s.rating || 0;
        setRatings(map);
      })
      .finally(() => setLoading(false));
  }, [open, trackId]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = Object.entries(ratings).map(([skillId, rating]) => ({ skillId, rating }));
      const res = await apiRequest(`/skills/${trackId}/rate`, {
        method: 'PUT',
        body: JSON.stringify({ ratings: payload }),
      });
      onSaved?.(res);
      onClose();
    } finally {
      setSaving(false);
    }
  };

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
            className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl border border-white/10 bg-[#101826] shadow-2xl sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>SKILL ASSESSMENT (1-5)</span>
                </div>
                <h3 className="mt-0.5 text-base font-bold text-white">{trackTitle}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {loading ? (
                <div className="py-10 text-center text-xs text-slate-400">Loading 12 track skills...</div>
              ) : (
                skills.map((skill, idx) => {
                  const val = ratings[skill.id] || 0;
                  return (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.025 }}
                      className="rounded-2xl border border-white/[0.08] bg-[#0B111C] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-white">{skill.name}</div>
                          <div className="mt-0.5 text-[11px] text-slate-400">{skill.description}</div>
                        </div>
                        <span className="shrink-0 rounded-lg bg-white/5 px-2 py-0.5 font-mono text-[10px] text-sky-400">
                          {skill.category}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((num) => {
                            const selected = val >= num;
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() =>
                                  setRatings((prev) => ({
                                    ...prev,
                                    [skill.id]: prev[skill.id] === num ? 0 : num,
                                  }))
                                }
                                className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-all active:scale-90 ${
                                  selected
                                    ? 'text-white shadow-md'
                                    : 'border border-white/10 bg-[#131C2D] text-slate-400 hover:border-white/25'
                                }`}
                                style={
                                  selected
                                    ? {
                                        background: `linear-gradient(135deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                                      }
                                    : undefined
                                }
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>
                        <span className="text-[11px] font-medium text-emerald-400">
                          {RATING_LABELS[val]}
                        </span>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/10 px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  const reset = {};
                  for (const s of skills) reset[s.id] = 0;
                  setRatings(reset);
                }}
                className="text-xs text-slate-400 hover:text-white"
              >
                Clear All
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="flex items-center gap-2 rounded-2xl px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition active:scale-95 disabled:opacity-60"
                style={{
                  background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
                }}
              >
                <Check className="h-4 w-4" />
                {saving ? 'Calculating Readiness...' : 'Save & Calculate Readiness'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
