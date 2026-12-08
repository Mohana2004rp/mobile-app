import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import OrbitalReadinessRing from '../components/OrbitalReadinessRing';
import { triggerHaptic } from '../utils/mobileHelpers';

const TRACK_ICONS = {
  shield: 'shield-checkmark-outline',
  chart: 'bar-chart-outline',
  code: 'code-slash',
  layers: 'layers-outline',
  cpu: 'hardware-chip-outline',
  cloud: 'cloud-outline',
};

export default function HomeScreen({
  onOpenDrawer,
  onOpenRocket,
  onSwitchTrack,
  onOpenAssess,
  onOpenDetails,
  onOpenTool,
  onNavigate,
}) {
  const { user, dashboard, fetchDashboard, cycleTheme, theme, hapticsOn, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef(null);
  const [refreshing, setRefreshing] = useState(false);
  const bounceAnim = useRef(new Animated.Value(0)).current;
  const swipeX = useRef(null);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, { toValue: 4, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(bounceAnim, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bounceAnim]);

  const enrolledTracks = dashboard?.enrolledTracks || [];
  const activeTrack = dashboard?.activeTrack;
  const activeIndex = dashboard?.activeIndex || 1;
  const totalEnrolled = dashboard?.totalEnrolled || 1;

  const handleCycleTrack = (dir) => {
    if (enrolledTracks.length <= 1) return;
    triggerHaptic('light', hapticsOn);
    const idx = enrolledTracks.findIndex((t) => t.id === activeTrack?.id);
    const nextIdx = (idx + dir + enrolledTracks.length) % enrolledTracks.length;
    onSwitchTrack(enrolledTracks[nextIdx].id);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    triggerHaptic('medium', hapticsOn);
    await fetchDashboard();
    setRefreshing(false);
    showToast('Synced with MongoDB Atlas');
  };

  const quickTools = [
    { id: 'skill-gap', label: 'Skill Gap', icon: 'bar-chart-outline', color: '#38BDF8', bg: 'rgba(14,165,233,0.14)' },
    { id: 'resources', label: 'Resources', icon: 'book-outline', color: '#10B981', bg: 'rgba(16,185,129,0.14)' },
    { id: 'quiz', label: 'Tech Quiz', icon: 'globe-outline', color: '#A78BFA', bg: 'rgba(139,92,246,0.16)' },
    { id: 'compare', label: 'Compare', icon: 'git-compare-outline', color: '#F59E0B', bg: 'rgba(245,158,11,0.14)' },
  ];

  return (
    <ScrollView
      ref={scrollRef}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop: Math.max(14, insets.top + 8) }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />
      }
    >
      {/* Top Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
          <TouchableOpacity onPress={onOpenDrawer} style={styles.menuBtn}>
            <Ionicons name="menu" size={21} color="#FFF" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting} numberOfLines={1}>
              Hi, {user?.name || 'Eswaran L'}
            </Text>
            <Text style={styles.subGreeting} numberOfLines={2}>
              {user?.degree || 'MCA'} • {user?.college || 'RVS College of Arts and Science'}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={() => {
              triggerHaptic('light', hapticsOn);
              cycleTheme();
            }}
            style={[styles.actionBtn, { backgroundColor: '#0E2625', borderColor: `${theme.primary}70` }]}
          >
            <Ionicons name="color-palette-outline" size={20} color={theme.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              triggerHaptic('light', hapticsOn);
              onOpenRocket();
            }}
            style={[styles.actionBtn, { backgroundColor: '#1B162B', borderColor: 'rgba(236,72,153,0.65)' }]}
          >
            <MaterialCommunityIcons name="rocket-launch" size={20} color="#F472B6" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Horizontal Career Track Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsRow}
      >
        {enrolledTracks.map((t) => {
          const isActive = t.id === activeTrack?.id;
          return (
            <TouchableOpacity
              key={t.id}
              onPress={() => {
                triggerHaptic('light', hapticsOn);
                onSwitchTrack(t.id);
              }}
              style={[
                styles.pill,
                isActive
                  ? { backgroundColor: theme.primary, borderColor: theme.primary }
                  : styles.pillInactive,
              ]}
            >
              <Ionicons
                name={TRACK_ICONS[t.icon] || 'code-slash'}
                size={14}
                color={isActive ? '#FFF' : '#CBD5E1'}
              />
              <Text style={[styles.pillTxt, isActive && { color: '#FFF' }]}>{t.short_title}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Active Career Path Hero Card (Swipeable) */}
      <View
        onTouchStart={(e) => {
          swipeX.current = e.nativeEvent.pageX;
        }}
        onTouchEnd={(e) => {
          if (swipeX.current === null) return;
          const dx = e.nativeEvent.pageX - swipeX.current;
          swipeX.current = null;
          if (Math.abs(dx) > 45) handleCycleTrack(dx < 0 ? 1 : -1);
        }}
      >
        <LinearGradient
          colors={[theme.heroStart, theme.heroMid, theme.heroEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.heroCard, { borderColor: `${theme.primary}40` }]}
        >
          <View style={styles.heroBody}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={[styles.activeTag, { color: theme.primary }]}>ACTIVE CAREER PATH</Text>
              <Text style={styles.heroTitle}>{activeTrack?.title || 'Software Developer'}</Text>
              <Text style={styles.heroDesc}>
                {activeTrack?.description || 'Rate your skills (1-5) to calculate your readiness.'}
              </Text>
              <View style={styles.heroBtns}>
                <TouchableOpacity
                  onPress={() => {
                    triggerHaptic('light', hapticsOn);
                    onOpenAssess();
                  }}
                  style={[styles.assessBtn, { backgroundColor: theme.primary }]}
                >
                  <Ionicons name="sparkles" size={14} color="#FFF" />
                  <Text style={styles.assessTxt}>Assess Skills</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={onOpenDetails} style={styles.detailsBtn}>
                  <Text style={styles.detailsTxt}>Details</Text>
                </TouchableOpacity>
              </View>
            </View>

            <OrbitalReadinessRing percentage={dashboard?.readinessPct || 0} size={130} />
          </View>

          <View style={styles.trackPager}>
            <TouchableOpacity onPress={() => handleCycleTrack(-1)} style={styles.pagerBtn}>
              <Ionicons name="chevron-back" size={16} color="#CBD5E1" />
            </TouchableOpacity>
            <Text style={styles.pagerTxt}>
              Track {activeIndex} of {totalEnrolled}
            </Text>
            <TouchableOpacity onPress={() => handleCycleTrack(1)} style={styles.pagerBtn}>
              <Ionicons name="chevron-forward" size={16} color="#CBD5E1" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </View>

      {/* Stats & Overall Learning Progress Card */}
      <View style={styles.statsCard}>
        <View style={styles.metricsRow}>
          <View style={styles.metricCol}>
            <Text style={[styles.metricNum, { color: theme.primary }]}>
              {dashboard?.completedSkills ?? 0}
            </Text>
            <Text style={styles.metricLbl}>Completed Skills</Text>
          </View>
          <View style={[styles.metricCol, styles.metricDivider]}>
            <Text style={[styles.metricNum, { color: '#F59E0B' }]}>
              {dashboard?.pendingSkills ?? 12}
            </Text>
            <Text style={styles.metricLbl}>Pending Skills</Text>
          </View>
          <View style={styles.metricCol}>
            <Text style={[styles.metricNum, { color: theme.secondary }]}>
              {dashboard?.badgesCount ?? 0}
            </Text>
            <Text style={styles.metricLbl}>Badges</Text>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Overall Learning Progress</Text>
            <Text style={styles.progressPct}>{dashboard?.overallLearningProgress ?? 0}%</Text>
          </View>
          <View style={styles.trackBar}>
            <LinearGradient
              colors={[theme.primary, theme.secondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.trackFill,
                { width: `${Math.max(0, Math.min(100, dashboard?.overallLearningProgress ?? 0))}%` },
              ]}
            />
          </View>
          <Text style={styles.progressSub}>
            {dashboard?.completedTopicsCount ?? 0} of {dashboard?.totalTopicsCount ?? 7} roadmap topics completed
          </Text>
        </View>
      </View>

      {/* Quick Tools */}
      <Text style={styles.sectionTitle}>Quick Tools</Text>
      <View style={styles.toolsGrid}>
        {quickTools.map((tool) => (
          <TouchableOpacity
            key={tool.id}
            onPress={() => {
              triggerHaptic('light', hapticsOn);
              onOpenTool(tool.id);
            }}
            style={styles.toolCard}
          >
            <View style={[styles.toolIconBox, { backgroundColor: tool.bg }]}>
              <Ionicons name={tool.icon} size={20} color={tool.color} />
            </View>
            <Text style={styles.toolLbl} numberOfLines={1}>
              {tool.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Animated SCROLL Pill */}
      <Animated.View style={{ alignItems: 'center', marginTop: 12, transform: [{ translateY: bounceAnim }] }}>
        <TouchableOpacity
          onPress={() => scrollRef.current?.scrollToEnd({ animated: true })}
          style={styles.scrollPill}
        >
          <Ionicons name="compass-outline" size={14} color="#10B981" />
          <Text style={styles.scrollTxt}>SCROLL</Text>
          <Ionicons name="chevron-down" size={14} color="#38BDF8" />
        </TouchableOpacity>
      </Animated.View>

      {/* Extra Scrollable Section */}
      <View style={styles.extraCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.monoTag}>NEXT MILESTONE</Text>
          <Text style={styles.streakTag}>🔥 {user?.streak_days || 5}d streak</Text>
        </View>
        <Text style={styles.extraTitle}>
          {dashboard?.nextRecommendedTopic?.title || 'All Roadmap Topics Completed!'}
        </Text>
        <Text style={styles.extraDesc}>
          {dashboard?.nextRecommendedTopic?.summary ||
            'Explore another career path or take the Tech Quiz to unlock badges.'}
        </Text>
        <TouchableOpacity onPress={() => onNavigate('roadmap')} style={{ marginTop: 10 }}>
          <Text style={{ color: '#38BDF8', fontSize: 12, fontWeight: '700' }}>
            Continue in Roadmap →
          </Text>
        </TouchableOpacity>
      </View>

      {dashboard?.analytics?.recommendation && (
        <View style={[styles.extraCard, { borderColor: 'rgba(16,185,129,0.25)', backgroundColor: 'rgba(13,33,38,0.85)' }]}>
          <Text style={styles.monoTag}>PYTHON ANALYTICS INSIGHT</Text>
          <Text style={[styles.extraDesc, { color: '#E2E8F0', marginTop: 6 }]}>
            {dashboard.analytics.recommendation}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 24 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  menuBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: '#141D2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  subGreeting: { color: '#8B9BB4', fontSize: 11, marginTop: 2 },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillsRow: { gap: 10, paddingVertical: 14 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  pillInactive: {
    backgroundColor: '#131C2B',
    borderColor: 'rgba(255,255,255,0.08)',
  },
  pillTxt: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  heroCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 16,
  },
  heroBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activeTag: { fontSize: 10.5, fontWeight: '700', letterSpacing: 1.2 },
  heroTitle: { color: '#FFF', fontSize: 21, fontWeight: '700', marginTop: 6 },
  heroDesc: { color: '#94A3B8', fontSize: 12, lineHeight: 17, marginTop: 6 },
  heroBtns: { flexDirection: 'row', gap: 8, marginTop: 14, flexWrap: 'wrap' },
  assessBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
  },
  assessTxt: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  detailsBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(16,33,51,0.85)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.35)',
  },
  detailsTxt: { color: '#38BDF8', fontSize: 12, fontWeight: '600' },
  trackPager: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    marginTop: 14,
    paddingTop: 12,
  },
  pagerBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagerTxt: { color: '#CBD5E1', fontSize: 12, fontWeight: '600' },
  statsCard: {
    marginTop: 14,
    backgroundColor: 'rgba(17,25,39,0.95)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  metricsRow: { flexDirection: 'row', alignItems: 'center' },
  metricCol: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  metricDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  metricNum: { fontSize: 22, fontWeight: '700' },
  metricLbl: { color: '#94A3B8', fontSize: 11, marginTop: 2, textAlign: 'center' },
  progressSection: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    marginTop: 14,
    paddingTop: 14,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressTitle: { color: '#FFF', fontSize: 12.5, fontWeight: '600' },
  progressPct: { color: '#FFF', fontSize: 12.5, fontWeight: '700' },
  trackBar: {
    marginTop: 10,
    height: 10,
    borderRadius: 99,
    backgroundColor: '#1C273B',
    overflow: 'hidden',
  },
  trackFill: { height: '100%', borderRadius: 99 },
  progressSub: { color: '#94A3B8', fontSize: 11.5, marginTop: 8 },
  sectionTitle: { color: '#FFF', fontSize: 17, fontWeight: '700', marginTop: 18 },
  toolsGrid: { flexDirection: 'row', gap: 9, marginTop: 12 },
  toolCard: {
    flex: 1,
    backgroundColor: 'rgba(17,25,39,0.95)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  toolIconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolLbl: { color: '#E2E8F0', fontSize: 11, fontWeight: '600', marginTop: 8 },
  scrollPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(13,26,38,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.3)',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 99,
  },
  scrollTxt: { color: '#E2E8F0', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  extraCard: {
    marginTop: 14,
    backgroundColor: 'rgba(17,25,39,0.9)',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  monoTag: { color: '#10B981', fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  streakTag: { color: '#FCD34D', fontSize: 11, fontWeight: '700' },
  extraTitle: { color: '#FFF', fontSize: 14.5, fontWeight: '700', marginTop: 6 },
  extraDesc: { color: '#94A3B8', fontSize: 12, lineHeight: 18, marginTop: 4 },
});
