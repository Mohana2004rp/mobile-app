import { useEffect, useState } from 'react';
import { ArrowLeft, GitCompare } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function CompareCareersView({ tracks, onBack }) {
  const [leftId, setLeftId] = useState('software-developer');
  const [rightId, setRightId] = useState('data-analyst');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/careers/compare?left=${leftId}&right=${rightId}`)
      .then(setData)
      .finally(() => setLoading(false));
  }, [leftId, rightId]);

  const options = tracks?.length
    ? tracks
    : [
        { id: 'software-developer', title: 'Software Developer' },
        { id: 'cyber-security-analyst', title: 'Cyber Security Analyst' },
        { id: 'data-analyst', title: 'Data Analyst' },
      ];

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
          <div className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
            QUICK TOOL // COMPARE
          </div>
          <h1 className="text-lg font-bold text-white">Compare Career Paths</h1>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <select
          value={leftId}
          onChange={(e) => setLeftId(e.target.value)}
          className="rounded-2xl border border-white/10 bg-[#111927] px-3 py-2.5 text-xs text-white outline-none"
        >
          {options.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        <select
          value={rightId}
          onChange={(e) => setRightId(e.target.value)}
          className="rounded-2xl border border-white/10 bg-[#111927] px-3 py-2.5 text-xs text-white outline-none"
        >
          {options.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {loading || !data ? (
        <div className="py-12 text-center text-xs text-slate-400">Comparing career tracks...</div>
      ) : (
        <div className="mt-4 space-y-3">
          {[
            {
              label: 'Your Readiness',
              left: `${data.left.analytics.readiness_pct}%`,
              right: `${data.right.analytics.readiness_pct}%`,
            },
            {
              label: 'Average Salary',
              left: data.left.track.avg_salary,
              right: data.right.track.avg_salary,
            },
            {
              label: 'Market Demand',
              left: data.left.track.demand_level,
              right: data.right.track.demand_level,
            },
            {
              label: 'Learning Curve',
              left: data.left.track.learning_curve,
              right: data.right.track.learning_curve,
            },
            {
              label: 'Est. Time to Ready',
              left: `${data.left.analytics.estimated_weeks} weeks`,
              right: `${data.right.analytics.estimated_weeks} weeks`,
            },
          ].map((row) => (
            <div key={row.label} className="rounded-2xl border border-white/[0.08] bg-[#111927] p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-amber-400">
                <GitCompare className="h-3 w-3" /> {row.label}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-3 text-xs font-semibold text-white">
                <div className="rounded-xl bg-[#0B111C] p-2.5">{row.left}</div>
                <div className="rounded-xl bg-[#0B111C] p-2.5">{row.right}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
