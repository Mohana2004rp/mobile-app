import { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

export default function PullToRefresh({ onRefresh, children }) {
  const startY = useRef(null);
  const containerRef = useRef(null);
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleTouchStart = (e) => {
    if (containerRef.current && containerRef.current.scrollTop <= 0 && !refreshing) {
      startY.current = e.touches[0].clientY;
    } else {
      startY.current = null;
    }
  };

  const handleTouchMove = (e) => {
    if (startY.current === null || refreshing) return;
    const diff = e.touches[0].clientY - startY.current;
    if (diff > 0) {
      setPullDist(Math.min(72, diff * 0.45));
    }
  };

  const handleTouchEnd = async () => {
    if (startY.current === null) return;
    startY.current = null;
    if (pullDist >= 48 && onRefresh) {
      setRefreshing(true);
      setPullDist(44);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullDist(0);
      }
    } else {
      setPullDist(0);
    }
  };

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative flex-1 overflow-y-auto overscroll-y-contain"
    >
      {(pullDist > 4 || refreshing) && (
        <div
          className="flex items-center justify-center overflow-hidden transition-all duration-150"
          style={{ height: pullDist }}
        >
          <div className="flex items-center gap-2 rounded-full border border-emerald-500/30 bg-[#111927] px-3 py-1 text-[11px] text-emerald-300 shadow">
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Syncing...' : pullDist >= 48 ? 'Release to refresh' : 'Pull to refresh'}</span>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
