import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from './src/api/client';
import { AppProvider, useApp } from './src/context/AppContext';
import AmbientBackground from './src/components/AmbientBackground';
import BottomNav from './src/components/BottomNav';
import {
  AssessSkillsModal,
  RocketBoostModal,
  ServerConfigModal,
  SettingsModal,
  TrackDetailsModal,
} from './src/components/Modals';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import CareersScreen from './src/screens/CareersScreen';
import RoadmapScreen from './src/screens/RoadmapScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import {
  CompareCareersScreen,
  ResourcesScreen,
  SkillGapScreen,
  TechQuizScreen,
} from './src/screens/ToolsScreens';
import { triggerHaptic } from './src/utils/mobileHelpers';

function DrawerModal({ visible, onClose, onNavigate, onOpenServer, onOpenSettings }) {
  const { user, logout, theme } = useApp();
  const insets = useSafeAreaInsets();
  const items = [
    ['home', 'Dashboard Home', 'home-outline'],
    ['careers', 'Career Tracks', 'compass-outline'],
    ['roadmap', 'Learning Roadmap', 'map-outline'],
    ['progress', 'Progress & Badges', 'bar-chart-outline'],
    ['tool:skill-gap', 'Skill Gap Analyzer', 'analytics-outline'],
    ['tool:resources', 'Curated Resources', 'book-outline'],
    ['tool:quiz', 'Tech Quiz Arena', 'globe-outline'],
    ['tool:compare', 'Compare Careers', 'git-compare-outline'],
    ['profile', 'Profile & Settings', 'person-circle-outline'],
  ];

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.drawerBackdrop}>
        <View style={[styles.drawerPanel, { paddingTop: Math.max(20, insets.top + 10) }]}>
          <View style={styles.drawerHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image
                source={require('./assets/icon.png')}
                style={{ width: 38, height: 38, borderRadius: 11 }}
              />
              <View>
                <Text style={{ color: '#FFF', fontSize: 15.5, fontWeight: '700' }}>CareerPath</Text>
                <Text style={{ color: '#38BDF8', fontSize: 9, fontWeight: '700', letterSpacing: 1 }}>
                  PLAN • LEARN • GROW
                </Text>
              </View>
            </View>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={20} color="#94A3B8" />
            </TouchableOpacity>
          </View>
          {user && (
            <View style={styles.drawerUser}>
              <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13.5 }}>{user.name}</Text>
              <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 2 }}>
                {user.degree} • {user.college}
              </Text>
              <Text style={{ color: theme.primary, fontSize: 11, fontWeight: '700', marginTop: 6 }}>
                ⚡ {user.xp || 0} XP • 🔥 {user.streak_days || 5}d streak
              </Text>
            </View>
          )}
          <View style={{ flex: 1, marginTop: 12 }}>
            {items.map(([id, lbl, icon]) => (
              <TouchableOpacity
                key={id}
                onPress={() => {
                  onNavigate(id);
                  onClose();
                }}
                style={styles.drawerItem}
              >
                <Ionicons name={icon} size={17} color={theme.primary} />
                <Text style={{ color: '#CBD5E1', fontSize: 13, fontWeight: '500' }}>{lbl}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            onPress={() => {
              onClose();
              onOpenServer();
            }}
            style={styles.drawerFooterBtn}
          >
            <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: '600' }}>API Server Config</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onClose();
              onOpenSettings();
            }}
            style={styles.drawerFooterBtn}
          >
            <Text style={{ color: '#CBD5E1', fontSize: 12, fontWeight: '600' }}>Mobile Settings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              onClose();
              logout();
            }}
            style={[styles.drawerFooterBtn, { borderColor: 'rgba(244,63,94,0.3)', backgroundColor: 'rgba(244,63,94,0.1)' }]}
          >
            <Text style={{ color: '#FDA4AF', fontSize: 12, fontWeight: '700' }}>Sign Out</Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={{ flex: 1 }} onPress={onClose} />
      </View>
    </Modal>
  );
}

function MainApp() {
  const { user, loading, dashboard, fetchDashboard, reloadUser, isOnline, toast, showToast, hapticsOn, theme } =
    useApp();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState('home');
  const [activeTool, setActiveTool] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [serverOpen, setServerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [assessOpen, setAssessOpen] = useState(false);
  const [detailsTrack, setDetailsTrack] = useState(null);
  const [rocketOpen, setRocketOpen] = useState(false);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (drawerOpen) { setDrawerOpen(false); return true; }
      if (assessOpen) { setAssessOpen(false); return true; }
      if (detailsTrack) { setDetailsTrack(null); return true; }
      if (rocketOpen) { setRocketOpen(false); return true; }
      if (serverOpen) { setServerOpen(false); return true; }
      if (settingsOpen) { setSettingsOpen(false); return true; }
      if (activeTool) { setActiveTool(null); return true; }
      if (activeTab !== 'home') { setActiveTab('home'); return true; }
      return false;
    });
    return () => sub.remove();
  }, [drawerOpen, assessOpen, detailsTrack, rocketOpen, serverOpen, settingsOpen, activeTool, activeTab]);

  const handleSwitchTrack = async (trackId) => {
    await apiRequest('/careers/active', { method: 'POST', body: JSON.stringify({ trackId }) });
    await fetchDashboard();
  };

  const handleBadgeEarned = (badges) => {
    if (badges?.length) {
      triggerHaptic('success', hapticsOn);
      showToast(`🏆 Badge Unlocked: ${badges.map((b) => b.title).join(', ')}`);
    }
  };

  if (loading) {
    return (
      <View style={styles.root}>
        <AmbientBackground />
        <View style={styles.center}>
          <Image
            source={require('./assets/icon.png')}
            style={{ width: 96, height: 96, borderRadius: 24, marginBottom: 16 }}
          />
          <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '700' }}>CareerPath</Text>
          <Text style={{ color: '#38BDF8', fontSize: 10, fontWeight: '700', letterSpacing: 2.4, marginTop: 4 }}>
            PLAN • LEARN • GROW
          </Text>
          <ActivityIndicator size="small" color={theme.primary} style={{ marginTop: 18 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" backgroundColor="#0A0F1A" />
      <AmbientBackground />

      {!isOnline && (
        <View style={[styles.offlineBar, { paddingTop: Math.max(6, insets.top) }]}>
          <Text style={{ color: '#FDE68A', fontSize: 11, fontWeight: '600' }}>
            Offline Mode — Showing cached progress
          </Text>
        </View>
      )}

      {toast && (
        <View style={[styles.toast, { top: Math.max(16, insets.top + 8) }]}>
          <Ionicons name="trophy" size={14} color="#34D399" />
          <Text style={{ color: '#A7F3D0', fontSize: 11.5, fontWeight: '700' }}>{toast}</Text>
        </View>
      )}

      {!user ? (
        <LoginScreen
          onOpenServer={() => setServerOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      ) : (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            {activeTool === 'skill-gap' && (
              <SkillGapScreen onBack={() => setActiveTool(null)} onOpenAssess={() => setAssessOpen(true)} />
            )}
            {activeTool === 'resources' && <ResourcesScreen onBack={() => setActiveTool(null)} />}
            {activeTool === 'quiz' && (
              <TechQuizScreen
                onBack={() => setActiveTool(null)}
                onQuizSubmitted={() => {
                  fetchDashboard();
                  reloadUser();
                }}
                onBadgeEarned={handleBadgeEarned}
              />
            )}
            {activeTool === 'compare' && <CompareCareersScreen onBack={() => setActiveTool(null)} />}

            {!activeTool && activeTab === 'home' && (
              <HomeScreen
                onOpenDrawer={() => setDrawerOpen(true)}
                onOpenRocket={() => setRocketOpen(true)}
                onSwitchTrack={handleSwitchTrack}
                onOpenAssess={() => setAssessOpen(true)}
                onOpenDetails={() => setDetailsTrack(dashboard?.activeTrack)}
                onOpenTool={(id) => setActiveTool(id)}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}
            {!activeTool && activeTab === 'careers' && (
              <CareersScreen
                onTrackActivated={async () => {
                  await fetchDashboard();
                  showToast('Career track updated!');
                }}
                onOpenDetails={(t) => setDetailsTrack(t)}
              />
            )}
            {!activeTool && activeTab === 'roadmap' && (
              <RoadmapScreen
                onProgressUpdated={() => {
                  fetchDashboard();
                  reloadUser();
                }}
                onBadgeEarned={handleBadgeEarned}
              />
            )}
            {!activeTool && activeTab === 'progress' && (
              <ProgressScreen onOpenAssess={() => setAssessOpen(true)} />
            )}
            {!activeTool && activeTab === 'profile' && (
              <ProfileScreen
                onOpenServer={() => setServerOpen(true)}
                onOpenSettings={() => setSettingsOpen(true)}
              />
            )}
          </View>

          <BottomNav
            activeTab={activeTab}
            onChange={(tab) => {
              setActiveTool(null);
              setActiveTab(tab);
            }}
          />
        </View>
      )}

      <DrawerModal
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onNavigate={(target) => {
          if (target.startsWith('tool:')) {
            setActiveTool(target.replace('tool:', ''));
            setActiveTab('home');
          } else {
            setActiveTool(null);
            setActiveTab(target);
          }
        }}
        onOpenServer={() => setServerOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <ServerConfigModal visible={serverOpen} onClose={() => setServerOpen(false)} />
      <SettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onOpenServer={() => setServerOpen(true)}
      />
      <AssessSkillsModal
        visible={assessOpen}
        onClose={() => setAssessOpen(false)}
        trackId={dashboard?.activeTrack?.id}
        trackTitle={dashboard?.activeTrack?.title}
        onSaved={(res) => {
          fetchDashboard();
          reloadUser();
          handleBadgeEarned(res.newlyAwardedBadges);
          showToast(`Readiness updated to ${res.analytics?.readiness_pct ?? 0}%`);
        }}
      />
      <TrackDetailsModal
        visible={Boolean(detailsTrack)}
        track={detailsTrack}
        analytics={dashboard?.analytics}
        onClose={() => setDetailsTrack(null)}
        onAssess={() => setAssessOpen(true)}
        onOpenRoadmap={() => {
          setActiveTool(null);
          setActiveTab('roadmap');
        }}
      />
      <RocketBoostModal
        visible={rocketOpen}
        onClose={() => setRocketOpen(false)}
        dashboard={dashboard}
        onAction={(a) => {
          if (a === 'assess') setAssessOpen(true);
          if (a === 'quiz') setActiveTool('quiz');
        }}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MainApp />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0F1A' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  offlineBar: {
    backgroundColor: 'rgba(245,158,11,0.2)',
    paddingBottom: 6,
    alignItems: 'center',
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    zIndex: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(13,36,38,0.96)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.45)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 99,
  },
  drawerBackdrop: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.65)' },
  drawerPanel: {
    width: 270,
    backgroundColor: '#0D1422',
    borderRightWidth: 1,
    borderRightColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  drawerHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  drawerUser: {
    marginTop: 16,
    backgroundColor: '#121B2B',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  drawerItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  drawerFooterBtn: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
  },
});
