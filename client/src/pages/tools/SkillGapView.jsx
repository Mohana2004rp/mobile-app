import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, BarChart2, Sparkles, Cpu } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function SkillGapView({ activeTrack, onBack, onOpenAssess }) {
  const [skills, setSkills] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const trackId = activeTrack?.id || 'software-developer';

  useEffect(() => {
    setLoading(true);
    apiRequest(`/skills/${trackId}`)
      .then((data) => {
        setSkills(data.skills || []);
        setAnalytics(data.analytics || null);
      })
      .finally(() => setLoading(false));
  }, [trackId]);

  return (
    <div className="px-4 pb-8 pt-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#141D2E] text-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-sky-400">
            QUICK TOOL // SKILL GAP
          </div>
          <h1 className="text-lg font-bold text-white">{activeTrack?.title}</h1>
        </div>
      </div>

      {analytics && (
        <div className="mt-4 rounded-3xl border border-sky-500/25 bg-[#0E1E2E] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-sky-300">
              <Cpu className="h-3.5 w-3.5" /> Python Priority Analysis
            </span>
            <span className="text-xs font-bold text-emerald-400">
              {analytics.readiness_pct}% Ready
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-200">{analytics.recommendation}</p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-white">
          <BarChart2 className="h-4 w-4 text-sky-400" /> Current vs Target (1-5)
        </h2>
        <button
          type="button"
          onClick={onOpenAssess}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-semibold text-white"
        >
          <Sparkles className="h-3 w-3" /> Rate Skills
        </button>
      </div>

      <div className="mt-3 space-y-2.5">
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Analyzing skill gaps...</div>
        ) : (
          skills.map((s) => {
            const currentPct = (s.rating / 5) * 100;
            const targetPct = (s.target_level / 5) * 100;
            const gap = Math.max(0, s.target_level - s.rating);
            return (
              <div
                key={s.id}
                className="rounded-2xl border border-white/[0.08] bg-[#111927] p-3.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{s.name}</span>
                  <span
                    className={`font-mono text-[11px] font-semibold ${
                      gap === 0 ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {s.rating}/{s.target_level} {gap === 0 ? '✓ Met' : `(-${gap})`}
                  </span>
                </div>

                <div className="relative mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#1C273B]">
                  {/* Target marker */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-white/10"
                    style={{ width: `${targetPct}%` }}
                  />
                  {/* Current rating */}
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${currentPct}%` }}
                    className="relative h-full rounded-full bg-gradient-to-r from-emerald-500 to-sky-500"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
