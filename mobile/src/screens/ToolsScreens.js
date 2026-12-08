import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import { triggerHaptic } from '../utils/mobileHelpers';

function ToolHeader({ tag, title, color, onBack }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: Math.max(14, insets.top + 8) }]}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={18} color="#FFF" />
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        <Text style={[styles.mono, { color }]}>{tag}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

export function SkillGapScreen({ onBack, onOpenAssess }) {
  const { dashboard, theme } = useApp();
  const [skills, setSkills] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const trackId = dashboard?.activeTrack?.id || 'software-developer';

  useEffect(() => {
    setLoading(true);
    apiRequest(`/skills/${trackId}`)
      .then((d) => {
        setSkills(d.skills || []);
        setAnalytics(d.analytics || null);
      })
      .finally(() => setLoading(false));
  }, [trackId]);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <ToolHeader
        tag="QUICK TOOL // SKILL GAP"
        title={dashboard?.activeTrack?.title || 'Skill Gap'}
        color="#38BDF8"
        onBack={onBack}
      />

      {analytics && (
        <View style={styles.insightCard}>
          <View style={styles.rowBetween}>
            <Text style={[styles.mono, { color: '#38BDF8' }]}>PYTHON PRIORITY ENGINE</Text>
            <Text style={{ color: '#34D399', fontSize: 12, fontWeight: '700' }}>
              {analytics.readiness_pct}% Ready
            </Text>
          </View>
          <Text style={{ color: '#E2E8F0', fontSize: 12, marginTop: 6 }}>{analytics.recommendation}</Text>
        </View>
      )}

      <View style={[styles.rowBetween, { marginTop: 14 }]}>
        <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '700' }}>Current vs Target (1-5)</Text>
        <TouchableOpacity onPress={onOpenAssess} style={[styles.pillBtn, { backgroundColor: theme.primary }]}>
          <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>Rate Skills</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#38BDF8" style={{ marginTop: 32 }} />
      ) : (
        skills.map((s) => {
          const gap = Math.max(0, s.target_level - s.rating);
          return (
            <View key={s.id} style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={{ color: '#FFF', fontSize: 12.5, fontWeight: '600', flex: 1 }}>{s.name}</Text>
                <Text style={{ color: gap === 0 ? '#34D399' : '#FBBF24', fontSize: 11.5, fontWeight: '700' }}>
                  {s.rating}/{s.target_level} {gap === 0 ? '✓ Met' : `(-${gap})`}
                </Text>
              </View>
              <View style={styles.barBg}>
                <LinearGradient
                  colors={[theme.primary, theme.secondary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ height: '100%', width: `${(s.rating / 5) * 100}%`, borderRadius: 99 }}
                />
              </View>
            </View>
          );
        })
      )}
    </ScrollView>
  );
}

export function ResourcesScreen({ onBack }) {
  const { dashboard, theme } = useApp();
  const [resources, setResources] = useState([]);
  const [all, setAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const trackId = dashboard?.activeTrack?.id || 'software-developer';

  useEffect(() => {
    setLoading(true);
    apiRequest(`/resources${all ? '' : `?trackId=${trackId}`}`)
      .then((d) => setResources(d.resources || []))
      .finally(() => setLoading(false));
  }, [trackId, all]);

  const toggleBookmark = async (id) => {
    await apiRequest(`/resources/${id}/bookmark`, { method: 'POST' });
    setResources((prev) => prev.map((r) => (r.id === id ? { ...r, bookmarked: !r.bookmarked } : r)));
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <ToolHeader tag="QUICK TOOL // RESOURCES" title="Curated Study Hub" color="#10B981" onBack={onBack} />
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
        <TouchableOpacity
          onPress={() => setAll(false)}
          style={[styles.filterPill, !all && { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.filterTxt, !all && { color: '#FFF' }]}>
            {dashboard?.activeTrack?.short_title || 'Active Track'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setAll(true)}
          style={[styles.filterPill, all && { backgroundColor: theme.primary }]}
        >
          <Text style={[styles.filterTxt, all && { color: '#FFF' }]}>All Tracks</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={theme.primary} style={{ marginTop: 32 }} />
      ) : (
        resources.map((r) => (
          <View key={r.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={{ color: '#6EE7B7', fontSize: 10.5, fontWeight: '700' }}>
                {r.resource_type} • {r.provider} • {r.duration}
              </Text>
              <TouchableOpacity onPress={() => toggleBookmark(r.id)}>
                <Ionicons
                  name={r.bookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={18}
                  color={r.bookmarked ? '#FBBF24' : '#64748B'}
                />
              </TouchableOpacity>
            </View>
            <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '700', marginTop: 6 }}>{r.title}</Text>
            <Text style={{ color: '#94A3B8', fontSize: 12, marginTop: 4 }}>{r.description}</Text>
            <TouchableOpacity onPress={() => Linking.openURL(r.url)} style={{ marginTop: 10 }}>
              <Text style={{ color: '#10B981', fontSize: 12, fontWeight: '700' }}>Open Resource ↗</Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );
}

export function TechQuizScreen({ onBack, onQuizSubmitted, onBadgeEarned }) {
  const { dashboard, theme, hapticsOn } = useApp();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const trackId = dashboard?.activeTrack?.id || 'software-developer';

  const loadQuiz = async () => {
    setLoading(true);
    setResult(null);
    setAnswers({});
    try {
      const d = await apiRequest(`/quiz/${trackId}`);
      setQuestions(d.questions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuiz();
  }, [trackId]);

  const submitQuiz = async () => {
    triggerHaptic('success', hapticsOn);
    const res = await apiRequest(`/quiz/${trackId}/submit`, {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    setResult(res);
    if (res.newlyAwardedBadges?.length) onBadgeEarned?.(res.newlyAwardedBadges);
    onQuizSubmitted?.();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <ToolHeader
        tag="QUICK TOOL // TECH QUIZ"
        title={dashboard?.activeTrack?.title || 'Tech Quiz'}
        color="#A78BFA"
        onBack={onBack}
      />
      {loading ? (
        <ActivityIndicator color="#A78BFA" style={{ marginTop: 32 }} />
      ) : result ? (
        <View style={{ marginTop: 14 }}>
          <View style={[styles.card, { borderColor: 'rgba(139,92,246,0.4)', backgroundColor: '#19152E', alignItems: 'center' }]}>
            <Ionicons name="trophy" size={34} color="#FBBF24" />
            <Text style={{ color: '#FFF', fontSize: 22, fontWeight: '700', marginTop: 8 }}>
              {result.score} / {result.total} ({result.percentage}%)
            </Text>
            <Text style={{ color: '#CBD5E1', fontSize: 12, marginTop: 4 }}>
              +{result.score * 20} XP earned!
            </Text>
            <TouchableOpacity onPress={loadQuiz} style={[styles.pillBtn, { backgroundColor: 'rgba(255,255,255,0.12)', marginTop: 12 }]}>
              <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '700' }}>Retake Quiz</Text>
            </TouchableOpacity>
          </View>
          {result.review.map((r, i) => (
            <View key={r.id} style={styles.card}>
              <Text style={{ color: r.isCorrect ? '#34D399' : '#FDA4AF', fontSize: 12.5, fontWeight: '700' }}>
                Q{i + 1}. {r.question}
              </Text>
              <Text style={{ color: '#6EE7B7', fontSize: 11.5, marginTop: 4 }}>
                Answer: {r.options[r.correctIndex]}
              </Text>
              <Text style={{ color: '#94A3B8', fontSize: 11, marginTop: 4 }}>{r.explanation}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={{ marginTop: 10 }}>
          {questions.map((q, idx) => (
            <View key={q.id} style={styles.card}>
              <Text style={{ color: '#A78BFA', fontSize: 10.5, fontWeight: '700' }}>QUESTION 0{idx + 1}</Text>
              <Text style={{ color: '#FFF', fontSize: 13.5, fontWeight: '600', marginTop: 4 }}>{q.question}</Text>
              <View style={{ gap: 8, marginTop: 10 }}>
                {q.options.map((opt, oi) => {
                  const sel = answers[q.id] === oi;
                  return (
                    <TouchableOpacity
                      key={opt}
                      onPress={() => {
                        triggerHaptic('light', hapticsOn);
                        setAnswers((prev) => ({ ...prev, [q.id]: oi }));
                      }}
                      style={[
                        styles.optBtn,
                        sel && { borderColor: '#A78BFA', backgroundColor: 'rgba(139,92,246,0.2)' },
                      ]}
                    >
                      <Text style={{ color: sel ? '#FFF' : '#CBD5E1', fontSize: 12.5 }}>{opt}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}
          <TouchableOpacity
            onPress={submitQuiz}
            disabled={Object.keys(answers).length < questions.length}
            style={{ marginTop: 14, opacity: Object.keys(answers).length < questions.length ? 0.5 : 1 }}
          >
            <LinearGradient colors={[theme.primary, theme.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.submitBtn}>
              <Text style={{ color: '#FFF', fontSize: 13, fontWeight: '700' }}>
                Submit Quiz ({Object.keys(answers).length}/{questions.length})
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

export function CompareCareersScreen({ onBack }) {
  const { dashboard } = useApp();
  const tracks = dashboard?.enrolledTracks || [];
  const [leftId, setLeftId] = useState('software-developer');
  const [rightId, setRightId] = useState('data-analyst');
  const [data, setData] = useState(null);

  useEffect(() => {
    apiRequest(`/careers/compare?left=${leftId}&right=${rightId}`).then(setData);
  }, [leftId, rightId]);

  const cycle = (current, setter) => {
    if (!tracks.length) return;
    const idx = tracks.findIndex((t) => t.id === current);
    setter(tracks[(idx + 1) % tracks.length].id);
  };

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <ToolHeader tag="QUICK TOOL // COMPARE" title="Compare Career Paths" color="#F59E0B" onBack={onBack} />

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <TouchableOpacity onPress={() => cycle(leftId, setLeftId)} style={styles.selectBox}>
          <Text style={styles.selectTxt} numberOfLines={1}>
            {data?.left?.track?.title || leftId} ▾
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => cycle(rightId, setRightId)} style={styles.selectBox}>
          <Text style={styles.selectTxt} numberOfLines={1}>
            {data?.right?.track?.title || rightId} ▾
          </Text>
        </TouchableOpacity>
      </View>

      {data &&
        [
          ['Your Readiness', `${data.left.analytics.readiness_pct}%`, `${data.right.analytics.readiness_pct}%`],
          ['Average Salary', data.left.track.avg_salary, data.right.track.avg_salary],
          ['Market Demand', data.left.track.demand_level, data.right.track.demand_level],
          ['Learning Curve', data.left.track.learning_curve, data.right.track.learning_curve],
          ['Est. Time to Ready', `${data.left.analytics.estimated_weeks}w`, `${data.right.analytics.estimated_weeks}w`],
        ].map(([lbl, l, r]) => (
          <View key={lbl} style={styles.card}>
            <Text style={[styles.mono, { color: '#F59E0B' }]}>{lbl}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <View style={styles.cmpBox}>
                <Text style={{ color: '#FFF', fontSize: 12.5, fontWeight: '700' }}>{l}</Text>
              </View>
              <View style={styles.cmpBox}>
                <Text style={{ color: '#FFF', fontSize: 12.5, fontWeight: '700' }}>{r}</Text>
              </View>
            </View>
          </View>
        ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#141D2E',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mono: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2 },
  title: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  insightCard: {
    marginTop: 14,
    backgroundColor: '#0E1E2E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.28)',
    padding: 14,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pillBtn: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99 },
  card: {
    marginTop: 10,
    backgroundColor: '#111927',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 14,
  },
  barBg: { marginTop: 8, height: 8, borderRadius: 99, backgroundColor: '#1C273B', overflow: 'hidden' },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    backgroundColor: '#111927',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  filterTxt: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  optBtn: {
    backgroundColor: '#0B111C',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 12,
  },
  submitBtn: { borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  selectBox: {
    flex: 1,
    backgroundColor: '#111927',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 12,
  },
  selectTxt: { color: '#FFF', fontSize: 12, fontWeight: '700' },
  cmpBox: { flex: 1, backgroundColor: '#0B111C', borderRadius: 12, padding: 10 },
});
