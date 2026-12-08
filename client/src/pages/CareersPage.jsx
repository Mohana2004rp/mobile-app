import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Shield,
  BarChart3,
  Code2,
  Layers,
  Cpu,
  Cloud,
  CheckCircle2,
  Plus,
  Sparkles,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useTheme } from '../context/ThemeContext';

const TRACK_ICONS = {
  shield: Shield,
  chart: BarChart3,
  code: Code2,
  layers: Layers,
  cpu: Cpu,
  cloud: Cloud,
};

export default function CareersPage({ onTrackActivated, onOpenDetails }) {
  const { currentTheme } = useTheme();
  const [tracks, setTracks] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all' | 'enrolled'
  const [loading, setLoading] = useState(true);

  const loadTracks = async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/careers');
      setTracks(data.tracks || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracks();
  }, []);

  const handleActivate = async (trackId) => {
    await apiRequest('/careers/active', {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    });
    await loadTracks();
    onTrackActivated?.(trackId);
  };

  const handleToggleEnroll = async (trackId) => {
    try {
      await apiRequest('/careers/enroll', {
        method: 'POST',
        body: JSON.stringify({ trackId }),
      });
      await loadTracks();
      onTrackActivated?.();
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = tracks.filter((t) => {
    const matchQ =
      t.title.toLowerCase().includes(query.toLowerCase()) ||
      t.overview.toLowerCase().includes(query.toLowerCase());
    const matchF = filter === 'all' || t.enrolled;
    return matchQ && matchF;
  });

  return (
    <div className="px-4 pb-6 pt-5">
      <div className="font-mono text-[10.5px] uppercase tracking-widest text-emerald-400">
        CAREER EXPLORER
      </div>
      <h1 className="mt-1 text-2xl font-bold text-white">Career Paths</h1>
      <p className="mt-1 text-xs text-slate-400">
        Enroll in multiple tech tracks, compare readiness, and switch your active path anytime.
      </p>

      {/* Search & Filter */}
      <div className="mt-4 flex items-center gap-2 rounded-2xl border border-white/10 bg-[#111927] px-3.5 py-2.5">
        <Search className="h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Software, Cyber, Data, AI..."
          className="w-full bg-transparent text-xs text-white placeholder-slate-500 outline-none"
        />
      </div>

      <div className="mt-3 flex gap-2">
        {[
          { id: 'all', label: `All Tracks (${tracks.length})` },
          { id: 'enrolled', label: `My Tracks (${tracks.filter((t) => t.enrolled).length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === tab.id
                ? 'text-white'
                : 'border border-white/10 bg-[#111927] text-slate-400'
            }`}
            style={filter === tab.id ? { backgroundColor: currentTheme.primary } : undefined}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading career catalog...</div>
        ) : (
          filtered.map((track, idx) => {
            const Icon = TRACK_ICONS[track.icon] || Code2;
            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={`rounded-3xl border p-4 transition ${
                  track.is_active
                    ? 'border-emerald-500/40 bg-[#0D2125]/90'
                    : 'border-white/[0.08] bg-[#111927]/95'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: `${track.accent_color}22`,
                        color: track.accent_color,
                      }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{track.title}</h3>
                        {track.is_active && (
                          <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {track.avg_salary} • Demand: {track.demand_level}
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-400">{track.readiness_pct}%</div>
                    <div className="text-[10px] text-slate-400">Ready</div>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{track.overview}</p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3">
                  <div className="text-[11px] text-slate-400">
                    {track.topics_completed}/{track.topics_total} topics • {track.completed_skills}/12 skills
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenDetails?.(track)}
                      className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] text-slate-300 hover:bg-white/10"
                    >
                      Info
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleEnroll(track.id)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-medium ${
                        track.enrolled
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                          : 'border-white/15 bg-white/5 text-slate-300'
                      }`}
                    >
                      {track.enrolled ? <CheckCircle2 className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                      {track.enrolled ? 'Enrolled' : 'Enroll'}
                    </button>
                    {!track.is_active && (
                      <button
                        type="button"
                        onClick={() => handleActivate(track.id)}
                        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white"
                        style={{ backgroundColor: currentTheme.primary }}
                      >
                        <Sparkles className="h-3 w-3" /> Set Active
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}
