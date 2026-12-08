import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Line, Polygon, Polyline, Stop } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/mobileHelpers';

function DualTelemetryGauge({ readiness = 0, mastery = 0, theme, animationsOn }) {
  const sweepAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animationsOn) return;
    const sweepLoop = Animated.loop(
      Animated.timing(sweepAnim, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    sweepLoop.start();
    pulseLoop.start();
    return () => {
      sweepLoop.stop();
      pulseLoop.stop();
    };
  }, [animationsOn, sweepAnim, pulseAnim]);

  const rotate = sweepAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowScale = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.04] });

  const rOuter = 54;
  const rInner = 40;
  const cOuter = 2 * Math.PI * rOuter;
  const cInner = 2 * Math.PI * rInner;
  const combined = Math.round(readiness * 0.65 + mastery * 0.35);

  return (
    <View style={styles.gaugeWrap}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
        <Svg viewBox="0 0 140 140" width={136} height={136}>
          <Circle
            cx="70"
            cy="70"
            r="64"
            fill="none"
            stroke={theme.primary}
            strokeOpacity={0.3}
            strokeWidth={1.5}
            strokeDasharray="4 6"
          />
          <Circle cx="70" cy="6" r="4" fill={theme.primary} />
          <Circle cx="70" cy="134" r="3.5" fill={theme.secondary} />
        </Svg>
      </Animated.View>

      <Svg viewBox="0 0 140 140" width={136} height={136} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <SvgGrad id="outerG" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={theme.primary} />
            <Stop offset="100%" stopColor={theme.secondary} />
          </SvgGrad>
          <SvgGrad id="innerG" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#38BDF8" />
            <Stop offset="100%" stopColor="#A78BFA" />
          </SvgGrad>
        </Defs>
        {/* Outer Skill Readiness Ring */}
        <Circle cx="70" cy="70" r={rOuter} fill="none" stroke="#182235" strokeWidth={8} />
        {readiness > 0 && (
          <Circle
            cx="70"
            cy="70"
            r={rOuter}
            fill="none"
            stroke="url(#outerG)"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={`${cOuter}`}
            strokeDashoffset={cOuter - (readiness / 100) * cOuter}
          />
        )}
        {/* Inner Roadmap Mastery Ring */}
        <Circle cx="70" cy="70" r={rInner} fill="none" stroke="#182235" strokeWidth={7} />
        {mastery > 0 && (
          <Circle
            cx="70"
            cy="70"
            r={rInner}
            fill="none"
            stroke="url(#innerG)"
            strokeWidth={7}
            strokeLinecap="round"
            strokeDasharray={`${cInner}`}
            strokeDashoffset={cInner - (mastery / 100) * cInner}
          />
        )}
      </Svg>

      <Animated.View style={[styles.gaugeCenter, { transform: [{ scale: glowScale }] }]}>
        <Text style={styles.gaugeBig}>{combined}%</Text>
        <Text style={styles.gaugeSub}>INDEX</Text>
      </Animated.View>
    </View>
  );
}

function SkillRadarChart({ categories, theme }) {
  const size = 230;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 78;
  const items = categories.length >= 3 ? categories : [
    { category: 'Core', percentage: 0 },
    { category: 'Frontend', percentage: 0 },
    { category: 'Backend', percentage: 0 },
    { category: 'Data', percentage: 0 },
    { category: 'Tooling', percentage: 0 },
  ];
  const n = items.length;

  const getPt = (idx, ratio) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return [cx + Math.cos(angle) * maxR * ratio, cy + Math.sin(angle) * maxR * ratio];
  };

  const dataPoints = items
    .map((c, i) => {
      const r = Math.max(0.08, (c.percentage || 0) / 100);
      return getPt(i, r).join(',');
    })
    .join(' ');

  return (
    <View style={{ alignItems: 'center', marginTop: 8 }}>
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Defs>
            <SvgGrad id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={theme.primary} stopOpacity="0.45" />
              <Stop offset="100%" stopColor={theme.secondary} stopOpacity="0.25" />
            </SvgGrad>
          </Defs>
          {[0.33, 0.66, 1].map((lvl) => (
            <Polygon
              key={lvl}
              points={items.map((_, i) => getPt(i, lvl).join(',')).join(' ')}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth={1}
            />
          ))}
          {items.map((_, i) => {
            const [x, y] = getPt(i, 1);
            return (
              <Line
                key={i}
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={1}
              />
            );
          })}
          <Polygon
            points={dataPoints}
            fill="url(#radarFill)"
            stroke={theme.primary}
            strokeWidth={2.2}
          />
          {items.map((c, i) => {
            const r = Math.max(0.08, (c.percentage || 0) / 100);
            const [px, py] = getPt(i, r);
            return <Circle key={c.category} cx={px} cy={py} r="4" fill={theme.secondary} />;
          })}
        </Svg>

        {items.map((c, i) => {
          const [lx, ly] = getPt(i, 1.24);
          return (
            <View
              key={c.category}
              style={{
                position: 'absolute',
                left: lx - 36,
                top: ly - 10,
                width: 72,
                alignItems: 'center',
              }}
            >
              <Text style={{ color: '#CBD5E1', fontSize: 9.5, fontWeight: '700' }} numberOfLines={1}>
                {c.category}
              </Text>
              <Text style={{ color: theme.primary, fontSize: 9.5, fontWeight: '700' }}>
                {c.percentage}%
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

export default function ProgressScreen({ onOpenAssess }) {
  const { user, dashboard, theme, hapticsOn, animationsOn, showToast } = useApp();
  const insets = useSafeAreaInsets();
  const [viewMode, setViewMode] = useState('matrix'); // 'matrix' | 'radar' | 'vault'
  const [selectedCat, setSelectedCat] = useState(null);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const analytics = dashboard?.analytics;
  const categories = analytics?.category_breakdown || [];
  const badges = dashboard?.badges || [];
  const attempts = dashboard?.quizAttempts || [];
  const readiness = analytics?.readiness_pct ?? 0;
  const mastery = dashboard?.overallLearningProgress ?? 0;
  const xp = user?.xp ?? 0;
  const level = Math.floor(xp / 100) + 1;

  const switchMode = (next) => {
    triggerHaptic('light', hapticsOn);
    fadeAnim.setValue(0.35);
    setViewMode(next);
    Animated.timing(fadeAnim, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  };

  const sparkPts =
    attempts.length > 1
      ? [...attempts]
          .reverse()
          .map((a, i, arr) => {
            const x = 10 + (i / (arr.length - 1)) * 260;
            const y = 52 - (a.percentage / 100) * 40;
            return `${x},${y}`;
          })
          .join(' ')
      : null;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.container, { paddingTop: Math.max(16, insets.top + 8) }]}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.mono, { color: theme.primary }]}>PROCESS // TELEMETRY</Text>
          <Text style={styles.title}>Growth Studio</Text>
        </View>
        <View style={styles.xpPill}>
          <Ionicons name="flash" size={13} color="#FBBF24" />
          <Text style={styles.xpTxt}>
            LVL {level} • {xp} XP
          </Text>
        </View>
      </View>

      {/* Holographic Dual-Ring Velocity Card */}
      <LinearGradient
        colors={[theme.heroStart, '#0D1727', theme.heroEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.heroCard, { borderColor: `${theme.primary}45` }]}
      >
        <View style={styles.heroFlex}>
          <DualTelemetryGauge
            readiness={readiness}
            mastery={mastery}
            theme={theme}
            animationsOn={animationsOn}
          />
          <View style={{ flex: 1, gap: 10 }}>
            <View style={styles.metricPill}>
              <View style={[styles.dot, { backgroundColor: theme.primary }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.metricTitle}>Skill Readiness</Text>
                <Text style={styles.metricSub}>
                  {analytics?.completed_skills ?? 0}/12 strong skills
                </Text>
              </View>
              <Text style={[styles.metricPct, { color: theme.primary }]}>{readiness}%</Text>
            </View>

            <View style={styles.metricPill}>
              <View style={[styles.dot, { backgroundColor: '#A78BFA' }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.metricTitle}>Roadmap Mastery</Text>
                <Text style={styles.metricSub}>
                  {dashboard?.completedTopicsCount ?? 0}/{dashboard?.totalTopicsCount ?? 7} topics
                </Text>
              </View>
              <Text style={[styles.metricPct, { color: '#38BDF8' }]}>{mastery}%</Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                triggerHaptic('light', hapticsOn);
                onOpenAssess();
              }}
              style={[styles.boostBtn, { backgroundColor: `${theme.primary}25`, borderColor: `${theme.primary}66` }]}
            >
              <Ionicons name="sparkles" size={13} color={theme.primary} />
              <Text style={[styles.boostTxt, { color: theme.primary }]}>Calibrate Skills</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      {/* Segmented View Switcher */}
      <View style={styles.segmentWrap}>
        {[
          { id: 'matrix', label: 'Skill Bars', icon: 'stats-chart' },
          { id: 'radar', label: 'Radar Web', icon: 'aperture' },
          { id: 'vault', label: 'Badge Vault', icon: 'trophy' },
        ].map((tab) => {
          const active = viewMode === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => switchMode(tab.id)}
              style={[styles.segmentBtn, active && { backgroundColor: theme.primary }]}
            >
              <Ionicons name={tab.icon} size={13} color={active ? '#FFF' : '#94A3B8'} />
              <Text style={[styles.segmentTxt, active && { color: '#FFF' }]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Animated.View style={{ opacity: fadeAnim }}>
        {viewMode === 'matrix' && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Category Velocity</Text>
              <Text style={{ color: '#94A3B8', fontSize: 11 }}>
                ~{analytics?.estimated_weeks ?? 12}w ETA
              </Text>
            </View>

            {categories.map((cat) => {
              const isSel = selectedCat === cat.category;
              return (
                <TouchableOpacity
                  key={cat.category}
                  activeOpacity={0.8}
                  onPress={() => {
                    triggerHaptic('light', hapticsOn);
                    setSelectedCat(isSel ? null : cat.category);
                  }}
                  style={[styles.catBox, isSel && { borderColor: `${theme.primary}55`, backgroundColor: '#0D1C26' }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ color: '#E2E8F0', fontSize: 12.5, fontWeight: '600' }}>
                      {cat.category}{' '}
                      <Text style={{ color: '#64748B', fontSize: 11 }}>({cat.count} skills)</Text>
                    </Text>
                    <Text style={{ color: theme.primary, fontSize: 12.5, fontWeight: '700' }}>
                      {cat.percentage}%
                    </Text>
                  </View>
                  <View style={styles.barBg}>
                    <LinearGradient
                      colors={[theme.primary, theme.secondary]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={{ height: '100%', width: `${Math.max(3, cat.percentage)}%`, borderRadius: 99 }}
                    />
                  </View>
                  {isSel && (
                    <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 6 }}>
                      Tap Calibrate Skills above to boost {cat.category} ratings toward 100%.
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {viewMode === 'radar' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Competency Radar Polygon</Text>
            <Text style={{ color: '#94A3B8', fontSize: 11.5, marginTop: 2 }}>
              Live shape of your {dashboard?.activeTrack?.title} skill balance
            </Text>
            <SkillRadarChart categories={categories} theme={theme} />
          </View>
        )}

        {viewMode === 'vault' && (
          <View style={{ marginTop: 12 }}>
            <View style={styles.badgeGrid}>
              {badges.map((b) => (
                <TouchableOpacity
                  key={b.id}
                  onPress={() => {
                    triggerHaptic('light', hapticsOn);
                    showToast(b.earned ? `Unlocked: ${b.title}` : `Unlock rule: ${b.description}`);
                  }}
                  style={[
                    styles.badgeCard,
                    b.earned
                      ? { borderColor: `${b.color}66`, backgroundColor: '#0D2124' }
                      : { opacity: 0.65 },
                  ]}
                >
                  <View style={[styles.badgeIcon, { backgroundColor: `${b.color}25` }]}>
                    <Ionicons
                      name={b.earned ? 'trophy' : 'lock-closed-outline'}
                      size={18}
                      color={b.color}
                    />
                  </View>
                  <Text style={styles.badgeTitle}>{b.title}</Text>
                  <Text style={styles.badgeDesc}>{b.description}</Text>
                  <Text style={[styles.badgeStatus, { color: b.earned ? '#34D399' : '#64748B' }]}>
                    {b.earned ? '★ UNLOCKED' : 'LOCKED'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </Animated.View>

      {/* Python Engine Recommendation Banner */}
      {analytics?.recommendation && (
        <View style={styles.pyBox}>
          <View style={styles.rowBetween}>
            <Text style={[styles.mono, { color: theme.primary }]}>
              PYTHON INSIGHT ({analytics.engine})
            </Text>
            <Ionicons name="hardware-chip-outline" size={14} color={theme.primary} />
          </View>
          <Text style={{ color: '#E2E8F0', fontSize: 12, lineHeight: 18, marginTop: 6 }}>
            {analytics.recommendation}
          </Text>
        </View>
      )}

      {/* Quiz Performance Sparkline & History */}
      {attempts.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quiz Trend & Scores</Text>
          {sparkPts && (
            <View style={{ alignItems: 'center', marginVertical: 10 }}>
              <Svg width={280} height={64} viewBox="0 0 280 64">
                <Polyline
                  fill="none"
                  stroke={theme.secondary}
                  strokeWidth={2.5}
                  points={sparkPts}
                />
              </Svg>
            </View>
          )}
          {attempts.map((a) => (
            <View key={a.id} style={styles.attemptRow}>
              <Text style={{ color: '#E2E8F0', fontSize: 12 }}>{a.track_title}</Text>
              <Text style={{ color: '#34D399', fontSize: 12, fontWeight: '700' }}>
                {a.score}/{a.total} ({a.percentage}%)
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 28 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mono: { fontSize: 10, fontWeight: '700', letterSpacing: 1.3 },
  title: { color: '#FFF', fontSize: 23, fontWeight: '700', marginTop: 2 },
  xpPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(245,158,11,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.35)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
  },
  xpTxt: { color: '#FDE68A', fontSize: 11, fontWeight: '700' },
  heroCard: {
    marginTop: 14,
    borderRadius: 26,
    borderWidth: 1,
    padding: 15,
  },
  heroFlex: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  gaugeWrap: { width: 136, height: 136, alignItems: 'center', justifyContent: 'center' },
  gaugeCenter: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  gaugeBig: { color: '#FFF', fontSize: 21, fontWeight: '700' },
  gaugeSub: { color: '#94A3B8', fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(11,17,28,0.78)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  metricTitle: { color: '#FFF', fontSize: 11.5, fontWeight: '700' },
  metricSub: { color: '#94A3B8', fontSize: 10 },
  metricPct: { fontSize: 13, fontWeight: '700' },
  boostBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 99,
    borderWidth: 1,
    paddingVertical: 7,
  },
  boostTxt: { fontSize: 11.5, fontWeight: '700' },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: '#111927',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 4,
    marginTop: 14,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 12,
  },
  segmentTxt: { color: '#94A3B8', fontSize: 11.5, fontWeight: '700' },
  card: {
    marginTop: 14,
    backgroundColor: '#111927',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 16,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: '#FFF', fontSize: 14.5, fontWeight: '700' },
  catBox: {
    marginTop: 10,
    backgroundColor: '#0B111C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 12,
  },
  barBg: { marginTop: 8, height: 8, borderRadius: 99, backgroundColor: '#1C273B', overflow: 'hidden' },
  pyBox: {
    marginTop: 14,
    borderRadius: 20,
    padding: 14,
    backgroundColor: '#0D2124',
    borderWidth: 1,
    borderColor: 'rgba(16,185,129,0.28)',
  },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  badgeCard: {
    width: '48%',
    backgroundColor: '#111927',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 14,
  },
  badgeIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  badgeTitle: { color: '#FFF', fontSize: 12.5, fontWeight: '700', marginTop: 8 },
  badgeDesc: { color: '#94A3B8', fontSize: 10.5, marginTop: 3 },
  badgeStatus: { fontSize: 9.5, fontWeight: '700', marginTop: 8 },
  attemptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#0B111C',
    padding: 10,
    borderRadius: 12,
    marginTop: 8,
  },
});
