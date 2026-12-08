import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Smartphone, Maximize2, WifiOff, Download } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { apiRequest } from './api/client';
import {
  initNativeShell,
  subscribeBackButton,
  subscribeNetworkStatus,
  hapticSuccess,
  hapticImpact,
  writeOfflineCache,
  readOfflineCache,
} from './utils/mobile';
import AmbientBackground from './components/AmbientBackground';
import SplashScreenView from './components/SplashScreen';
import PullToRefresh from './components/PullToRefresh';
import BottomNav from './components/BottomNav';
import SideDrawer from './components/SideDrawer';
import ServerConfigModal from './components/ServerConfigModal';
import AssessSkillsModal from './components/AssessSkillsModal';
import TrackDetailsModal from './components/TrackDetailsModal';
import RocketBoostModal from './components/RocketBoostModal';
import SettingsModal from './components/SettingsModal';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import CareersPage from './pages/CareersPage';
import RoadmapPage from './pages/RoadmapPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import SkillGapView from './pages/tools/SkillGapView';
import ResourcesView from './pages/tools/ResourcesView';
import TechQuizView from './pages/tools/TechQuizView';
import CompareCareersView from './pages/tools/CompareCareersView';

function AppShell() {
  const { user, loading, reloadUser } = useAuth();
  const [showSplash, setShowSplash] = useState(true);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [installPrompt, setInstallPrompt] = useState(null);

  const [activeTab, setActiveTab] = useState('home');
  const [activeTool, setActiveTool] = useState(null);
  const [dashboard, setDashboard] = useState(() => readOfflineCache('dashboard'));
  const [fullWidthDesktop, setFullWidthDesktop] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [serverModalOpen, setServerModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [assessModalOpen, setAssessModalOpen] = useState(false);
  const [detailsTrack, setDetailsTrack] = useState(null);
  const [rocketOpen, setRocketOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    initNativeShell();
    const timer = setTimeout(() => setShowSplash(false), 1150);
    const unsubNet = subscribeNetworkStatus((connected) => setIsOnline(connected));

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      clearTimeout(timer);
      unsubNet();
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  // Android hardware back button handling
  useEffect(() => {
    return subscribeBackButton(() => {
      if (drawerOpen) { setDrawerOpen(false); return true; }
      if (assessModalOpen) { setAssessModalOpen(false); return true; }
      if (detailsTrack) { setDetailsTrack(null); return true; }
      if (rocketOpen) { setRocketOpen(false); return true; }
      if (serverModalOpen) { setServerModalOpen(false); return true; }
      if (settingsModalOpen) { setSettingsModalOpen(false); return true; }
      if (activeTool) { setActiveTool(null); return true; }
      if (activeTab !== 'home') { setActiveTab('home'); return true; }
      return false;
    });
  }, [drawerOpen, assessModalOpen, detailsTrack, rocketOpen, serverModalOpen, settingsModalOpen, activeTool, activeTab]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchDashboard = useCallback(async () => {
    if (!user) return;
    try {
      const data = await apiRequest('/progress/dashboard');
      setDashboard(data);
      writeOfflineCache('dashboard', data);
    } catch {
      const cached = readOfflineCache('dashboard');
      if (cached) setDashboard(cached);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchDashboard();
    } else {
      setDashboard(null);
      setActiveTab('home');
      setActiveTool(null);
    }
  }, [user, fetchDashboard]);

  const handleSwitchTrack = async (trackId) => {
    await apiRequest('/careers/active', {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    });
    await fetchDashboard();
  };

  const handleNavigate = (target) => {
    hapticImpact('light');
    if (target.startsWith('tool:')) {
      setActiveTool(target.replace('tool:', ''));
      setActiveTab('home');
    } else {
      setActiveTool(null);
      setActiveTab(target);
    }
  };

  const handleBadgeEarned = (badges) => {
    if (badges?.length) {
      hapticSuccess();
      showToast(`🏆 Badge Unlocked: ${badges.map((b) => b.title).join(', ')}`);
    }
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  return (
    <div className="relative flex min-h-screen w-full justify-center bg-[#050811]">
      <AnimatePresence>{(showSplash || loading) && <SplashScreenView />}</AnimatePresence>

      {/* Desktop Viewport Mode Toggle */}
      <button
        type="button"
        onClick={() => setFullWidthDesktop(!fullWidthDesktop)}
        className="fixed right-4 top-4 z-40 hidden items-center gap-1.5 rounded-full border border-white/10 bg-[#111927]/90 px-3 py-1.5 text-[11px] text-slate-300 shadow-lg backdrop-blur-md hover:text-white lg:inline-flex"
        title="Toggle Mobile Frame vs Full Width"
      >
        {fullWidthDesktop ? (
          <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
        ) : (
          <Maximize2 className="h-3.5 w-3.5 text-sky-400" />
        )}
        <span>{fullWidthDesktop ? 'Mobile Frame' : 'Expand View'}</span>
      </button>

      {/* Main Mobile App Shell */}
      <div
        className={`safe-top relative flex min-h-screen w-full flex-col overflow-hidden bg-[#0A0F1A] shadow-2xl transition-all duration-300 ${
          fullWidthDesktop
            ? 'max-w-4xl sm:my-4 sm:min-h-[calc(100vh-2rem)] sm:rounded-[32px] sm:border sm:border-white/10'
            : 'max-w-[430px] sm:my-4 sm:min-h-[calc(100vh-2rem)] sm:rounded-[38px] sm:border sm:border-white/10'
        }`}
      >
        <AmbientBackground />

        {/* Offline / Install Banner */}
        {!isOnline && (
          <div className="relative z-40 flex items-center justify-center gap-2 bg-amber-500/20 px-3 py-1.5 text-[11px] font-medium text-amber-200">
            <WifiOff className="h-3.5 w-3.5" />
            <span>Offline Mode — Showing cached progress</span>
          </div>
        )}

        {installPrompt && (
          <div className="relative z-40 flex items-center justify-between border-b border-emerald-500/25 bg-emerald-500/15 px-4 py-2 text-xs text-emerald-200">
            <span>Install CareerPath Mobile App</span>
            <button
              type="button"
              onClick={handleInstallPwa}
              className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-3 py-1 text-[11px] font-semibold text-white"
            >
              <Download className="h-3 w-3" /> Install
            </button>
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="fixed left-1/2 top-5 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-emerald-500/40 bg-[#0D2426]/95 px-4 py-2 text-xs font-semibold text-emerald-200 shadow-2xl backdrop-blur-md"
            >
              <Award className="h-4 w-4 text-emerald-400" />
              <span>{toast}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Authenticated vs Login View */}
        <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
          {!user ? (
            <LoginPage
              onOpenServer={() => setServerModalOpen(true)}
              onOpenSettings={() => setSettingsModalOpen(true)}
            />
          ) : (
            <>
              <PullToRefresh
                onRefresh={async () => {
                  hapticImpact('medium');
                  await fetchDashboard();
                  showToast('Synced with MongoDB Atlas');
                }}
              >
                <AnimatePresence mode="wait">
                  {activeTool === 'skill-gap' && (
                    <motion.div key="tool-gap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <SkillGapView
                        activeTrack={dashboard?.activeTrack}
                        onBack={() => setActiveTool(null)}
                        onOpenAssess={() => setAssessModalOpen(true)}
                      />
                    </motion.div>
                  )}

                  {activeTool === 'resources' && (
                    <motion.div key="tool-res" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ResourcesView
                        activeTrack={dashboard?.activeTrack}
                        onBack={() => setActiveTool(null)}
                      />
                    </motion.div>
                  )}

                  {activeTool === 'quiz' && (
                    <motion.div key="tool-quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <TechQuizView
                        activeTrack={dashboard?.activeTrack}
                        onBack={() => setActiveTool(null)}
                        onQuizSubmitted={() => {
                          hapticSuccess();
                          fetchDashboard();
                          reloadUser();
                        }}
                        onBadgeEarned={handleBadgeEarned}
                      />
                    </motion.div>
                  )}

                  {activeTool === 'compare' && (
                    <motion.div key="tool-cmp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <CompareCareersView
                        tracks={dashboard?.enrolledTracks}
                        onBack={() => setActiveTool(null)}
                      />
                    </motion.div>
                  )}

                  {!activeTool && activeTab === 'home' && (
                    <motion.div key="tab-home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <HomePage
                        dashboard={dashboard}
                        onOpenDrawer={() => setDrawerOpen(true)}
                        onOpenRocket={() => setRocketOpen(true)}
                        onSwitchTrack={handleSwitchTrack}
                        onOpenAssess={() => setAssessModalOpen(true)}
                        onOpenDetails={() => setDetailsTrack(dashboard?.activeTrack)}
                        onOpenTool={(toolId) => {
                          hapticImpact('light');
                          setActiveTool(toolId);
                        }}
                        onNavigate={(tab) => setActiveTab(tab)}
                        onThemeToast={showToast}
                      />
                    </motion.div>
                  )}

                  {!activeTool && activeTab === 'careers' && (
                    <motion.div key="tab-careers" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <CareersPage
                        onTrackActivated={async () => {
                          hapticSuccess();
                          await fetchDashboard();
                          showToast('Career track updated!');
                        }}
                        onOpenDetails={(track) => setDetailsTrack(track)}
                      />
                    </motion.div>
                  )}

                  {!activeTool && activeTab === 'roadmap' && (
                    <motion.div key="tab-roadmap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <RoadmapPage
                        activeTrack={dashboard?.activeTrack}
                        onProgressUpdated={() => {
                          hapticSuccess();
                          fetchDashboard();
                          reloadUser();
                        }}
                        onBadgeEarned={handleBadgeEarned}
                      />
                    </motion.div>
                  )}

                  {!activeTool && activeTab === 'progress' && (
                    <motion.div key="tab-progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ProgressPage
                        dashboard={dashboard}
                        onOpenAssess={() => setAssessModalOpen(true)}
                      />
                    </motion.div>
                  )}

                  {!activeTool && activeTab === 'profile' && (
                    <motion.div key="tab-profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <ProfilePage
                        dashboard={dashboard}
                        onRefreshDashboard={fetchDashboard}
                        onOpenServer={() => setServerModalOpen(true)}
                        onOpenSettings={() => setSettingsModalOpen(true)}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </PullToRefresh>

              <BottomNav
                activeTab={activeTab}
                onChange={(tab) => {
                  setActiveTool(null);
                  setActiveTab(tab);
                }}
              />
            </>
          )}
        </div>

        {/* Modals & Side Drawer */}
        <SideDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          onNavigate={handleNavigate}
          onOpenServer={() => setServerModalOpen(true)}
          onOpenSettings={() => setSettingsModalOpen(true)}
        />

        <ServerConfigModal
          open={serverModalOpen}
          onClose={() => setServerModalOpen(false)}
          onSaved={(u) => showToast(`Server saved: ${u}`)}
        />

        <SettingsModal
          open={settingsModalOpen}
          onClose={() => setSettingsModalOpen(false)}
          onOpenServer={() => setServerModalOpen(true)}
        />

        <AssessSkillsModal
          open={assessModalOpen}
          onClose={() => setAssessModalOpen(false)}
          trackId={dashboard?.activeTrack?.id}
          trackTitle={dashboard?.activeTrack?.title}
          onSaved={(res) => {
            hapticSuccess();
            fetchDashboard();
            reloadUser();
            handleBadgeEarned(res.newlyAwardedBadges);
            showToast(`Readiness updated to ${res.analytics?.readiness_pct ?? 0}%`);
          }}
        />

        <TrackDetailsModal
          open={Boolean(detailsTrack)}
          onClose={() => setDetailsTrack(null)}
          track={detailsTrack}
          analytics={dashboard?.analytics}
          onAssess={() => setAssessModalOpen(true)}
          onOpenRoadmap={() => {
            setActiveTool(null);
            setActiveTab('roadmap');
          }}
        />

        <RocketBoostModal
          open={rocketOpen}
          onClose={() => setRocketOpen(false)}
          dashboard={dashboard}
          onAction={(action) => {
            if (action === 'assess') setAssessModalOpen(true);
            if (action === 'quiz') setActiveTool('quiz');
          }}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  );
}
