import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, Clock, ChevronDown, Sparkles } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useTheme } from '../context/ThemeContext';

export default function RoadmapPage({ activeTrack, onProgressUpdated, onBadgeEarned }) {
  const { currentTheme } = useTheme();
  const [topics, setTopics] = useState([]);
  const [progressPct, setProgressPct] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);

  const trackId = activeTrack?.id || 'software-developer';

  const loadRoadmap = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/roadmap/${trackId}`);
      setTopics(data.topics || []);
      setProgressPct(data.progressPct || 0);
      setCompletedCount(data.completedCount || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoadmap();
  }, [trackId]);

  const handleToggle = async (topicId) => {
    const res = await apiRequest(`/roadmap/${topicId}/toggle`, { method: 'POST' });
    if (res.newlyAwardedBadges?.length) {
      onBadgeEarned?.(res.newlyAwardedBadges);
    }
    await loadRoadmap();
    onProgressUpdated?.();
  };

  return (
    <div className="px-4 pb-8 pt-5">
      <div className="font-mono text-[10.5px] uppercase tracking-widest text-emerald-400">
        LEARNING ROADMAP
      </div>
      <h1 className="mt-1 text-2xl font-bold text-white">{activeTrack?.title || 'Software Developer'}</h1>

      {/* Progress Banner */}
      <div className="mt-4 rounded-3xl border border-white/[0.08] bg-[#111927] p-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-white">Milestone Completion</span>
          <span className="font-bold text-emerald-400">
            {completedCount} of {topics.length} ({progressPct}%)
          </span>
        </div>
        <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#1C273B]">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.6 }}
            className="h-full rounded-full"
            style={{
              background: `linear-gradient(90deg, ${currentTheme.primary}, ${currentTheme.secondary})`,
            }}
          />
        </div>
      </div>

      {/* Vertical Timeline Nodes */}
      <div className="relative mt-5 space-y-3.5 pl-5">
        <div className="absolute bottom-4 left-[9px] top-4 w-0.5 bg-gradient-to-b from-emerald-500/60 via-sky-500/40 to-white/10" />

        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading roadmap milestones...</div>
        ) : (
          topics.map((topic, idx) => {
            const isExpanded = expandedId === topic.id;
            return (
              <motion.div
                key={topic.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="relative"
              >
                {/* Node Dot */}
                <button
                  type="button"
                  onClick={() => handleToggle(topic.id)}
                  className="absolute -left-[21px] top-4 flex h-5 w-5 items-center justify-center rounded-full bg-[#0A0F1A]"
                  aria-label="Toggle completed"
                >
                  {topic.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5 text-slate-500 hover:text-sky-400" />
                  )}
                </button>

                <div
                  className={`rounded-3xl border p-4 transition ${
                    topic.completed
                      ? 'border-emerald-500/35 bg-[#0D2124]/90'
                      : 'border-white/[0.08] bg-[#111927]/95'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : topic.id)}
                      className="flex-1 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold text-sky-400">
                          STEP 0{topic.step_number}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                          <Clock className="h-3 w-3" /> {topic.estimated_hours}h
                        </span>
                      </div>
                      <h3
                        className={`mt-1 text-sm font-bold ${
                          topic.completed ? 'text-emerald-300' : 'text-white'
                        }`}
                      >
                        {topic.title}
                      </h3>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedId(isExpanded ? null : topic.id)}
                      className="rounded-xl bg-white/5 p-1.5 text-slate-400"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-400">{topic.summary}</p>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 space-y-2 overflow-hidden border-t border-white/[0.07] pt-3"
                      >
                        <div className="text-[11px] font-semibold text-slate-300">Key Subtopics</div>
                        <div className="flex flex-wrap gap-1.5">
                          {(topic.subtopics || []).map((sub) => (
                            <span
                              key={sub}
                              className="rounded-xl border border-white/10 bg-[#0B111C] px-2.5 py-1 text-[11px] text-slate-300"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleToggle(topic.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                        topic.completed
                          ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'bg-white/10 text-white hover:bg-emerald-500'
                      }`}
                    >
                      <Sparkles className="h-3 w-3" />
                      {topic.completed ? 'Completed (+40 XP)' : 'Mark Complete'}
                    </button>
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
