import { useEffect, useState } from 'react';
import { ArrowLeft, BookOpen, Bookmark, ExternalLink } from 'lucide-react';
import { apiRequest } from '../../api/client';

export default function ResourcesView({ activeTrack, onBack }) {
  const [resources, setResources] = useState([]);
  const [showAllTracks, setShowAllTracks] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const qs = showAllTracks ? '' : `?trackId=${activeTrack?.id || 'software-developer'}`;
      const data = await apiRequest(`/resources${qs}`);
      setResources(data.resources || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [activeTrack?.id, showAllTracks]);

  const toggleBookmark = async (id) => {
    await apiRequest(`/resources/${id}/bookmark`, { method: 'POST' });
    setResources((prev) =>
      prev.map((r) => (r.id === id ? { ...r, bookmarked: !r.bookmarked } : r))
    );
  };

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
          <div className="font-mono text-[10px] uppercase tracking-wider text-emerald-400">
            QUICK TOOL // RESOURCES
          </div>
          <h1 className="text-lg font-bold text-white">Curated Study Hub</h1>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => setShowAllTracks(false)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            !showAllTracks
              ? 'bg-emerald-500 text-white'
              : 'border border-white/10 bg-[#111927] text-slate-400'
          }`}
        >
          {activeTrack?.short_title || 'Active Track'}
        </button>
        <button
          type="button"
          onClick={() => setShowAllTracks(true)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            showAllTracks
              ? 'bg-emerald-500 text-white'
              : 'border border-white/10 bg-[#111927] text-slate-400'
          }`}
        >
          All Tracks
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {loading ? (
          <div className="py-10 text-center text-xs text-slate-400">Loading study resources...</div>
        ) : (
          resources.map((res) => (
            <div
              key={res.id}
              className="rounded-3xl border border-white/[0.08] bg-[#111927] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    {res.resource_type}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {res.provider} • {res.duration}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBookmark(res.id)}
                  className={`rounded-lg p-1.5 transition ${
                    res.bookmarked ? 'text-amber-400' : 'text-slate-500 hover:text-white'
                  }`}
                >
                  <Bookmark className="h-4 w-4" fill={res.bookmarked ? 'currentColor' : 'none'} />
                </button>
              </div>

              <h3 className="mt-2 flex items-center gap-1.5 text-sm font-bold text-white">
                <BookOpen className="h-4 w-4 text-emerald-400" />
                {res.title}
              </h3>
              <p className="mt-1 text-xs text-slate-400">{res.description}</p>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-sky-400">{res.difficulty}</span>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 hover:underline"
                >
                  Open Guide <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
